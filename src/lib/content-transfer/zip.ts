import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib'

/**
 * Minimal ZIP writer/reader (no ZIP64, no encryption) — enough for Content Transfer packages,
 * without adding a dependency. Archives up to 4 GB / 65 535 entries.
 */
export type ZipEntry = { name: string; data: Buffer }

const DOS_TIME = 0 // 00:00:00
const DOS_DATE = (1 << 5) | 1 // 1980-01-01: stable, reproducible archives

export function writeZip(entries: ZipEntry[]): Buffer {
  const parts: Buffer[] = []
  const central: Buffer[] = []
  let offset = 0
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8')
    // Images are already compressed: store them. Deflate everything else (JSON).
    const store = /\.(jpe?g|png|webp|avif)$/i.test(name)
    const body = store ? data : deflateRawSync(data)
    const crc = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6) // UTF-8 names
    local.writeUInt16LE(store ? 0 : 8, 8)
    local.writeUInt16LE(DOS_TIME, 10)
    local.writeUInt16LE(DOS_DATE, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(body.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    local.writeUInt16LE(0, 28)
    const cd = Buffer.alloc(46)
    cd.writeUInt32LE(0x02014b50, 0)
    cd.writeUInt16LE(20, 4)
    cd.writeUInt16LE(20, 6)
    cd.writeUInt16LE(0x0800, 8)
    cd.writeUInt16LE(store ? 0 : 8, 10)
    cd.writeUInt16LE(DOS_TIME, 12)
    cd.writeUInt16LE(DOS_DATE, 14)
    cd.writeUInt32LE(crc, 16)
    cd.writeUInt32LE(body.length, 20)
    cd.writeUInt32LE(data.length, 24)
    cd.writeUInt16LE(nameBuf.length, 28)
    cd.writeUInt32LE(offset, 42)
    parts.push(local, nameBuf, body)
    central.push(cd, nameBuf)
    offset += 30 + nameBuf.length + body.length
    if (offset > 0xffffffff) throw new Error('The export is larger than 4 GB.')
  }
  if (entries.length > 0xffff) throw new Error('Too many files for one export.')
  const cdBuf = Buffer.concat(central)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(cdBuf.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...parts, cdBuf, end])
}

/** Reads every entry; throws on anything malformed, encrypted, unsupported or corrupted (CRC). */
export function readZip(buf: Buffer, maxTotalBytes: number): Map<string, Buffer> {
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('Not a ZIP file.')
  const count = buf.readUInt16LE(eocd + 10)
  let p = buf.readUInt32LE(eocd + 16)
  const out = new Map<string, Buffer>()
  let total = 0
  for (let n = 0; n < count; n++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Damaged ZIP file (directory).')
    const flags = buf.readUInt16LE(p + 8)
    const method = buf.readUInt16LE(p + 10)
    const crc = buf.readUInt32LE(p + 16)
    const csize = buf.readUInt32LE(p + 20)
    const usize = buf.readUInt32LE(p + 24)
    const nameLen = buf.readUInt16LE(p + 28)
    const extraLen = buf.readUInt16LE(p + 30)
    const commentLen = buf.readUInt16LE(p + 32)
    const local = buf.readUInt32LE(p + 42)
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString('utf8')
    p += 46 + nameLen + extraLen + commentLen
    if (name.endsWith('/')) continue // directory entry
    if (flags & 1) throw new Error('Encrypted ZIP files are not supported.')
    if (method !== 0 && method !== 8) throw new Error(`Unsupported compression in ${name}.`)
    if (out.has(name)) throw new Error(`Duplicate file in ZIP: ${name}`)
    total += usize
    if (total > maxTotalBytes) throw new Error('The ZIP content is too large.')
    if (local + 30 > buf.length || buf.readUInt32LE(local) !== 0x04034b50) throw new Error('Damaged ZIP file (entry).')
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
    const raw = buf.subarray(start, start + csize)
    if (raw.length !== csize) throw new Error('Damaged ZIP file (truncated).')
    const data = method === 0 ? Buffer.from(raw) : inflateRawSync(raw, { maxOutputLength: Math.max(usize, 1) })
    if (data.length !== usize || crc32(data) !== crc) throw new Error(`Damaged ZIP file: ${name} failed its checksum.`)
    out.set(name, data)
  }
  return out
}
