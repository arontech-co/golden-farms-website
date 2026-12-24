import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { sql } from '@payloadcms/db-postgres'
import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type CollectionBeforeOperationHook,
  type CollectionConfig,
  type FlattenedField,
  type Payload,
  type TypedUser,
} from 'payload'

import { readZip, writeZip, type ZipEntry } from './zip'

/**
 * Content Transfer: export site content (products, gallery, testimonials, the two content globals
 * and every image they use) as one ZIP, and import such a ZIP into another Golden Farms site.
 * Enquiries and user accounts are never exported or touched.
 */
export const FORMAT = 'golden-farms-content'
export const FORMAT_VERSION = 1

const COLLECTIONS = ['products', 'gallery', 'testimonials'] as const
const GLOBALS = ['site-settings', 'page-images'] as const
type ContentSlug = (typeof COLLECTIONS)[number]
type GlobalSlug = (typeof GLOBALS)[number]

/** How an imported record is recognised on the destination site: by its slug where it has one, else by ID. */
const MATCH_BY: Record<ContentSlug, 'slug' | 'id'> = { products: 'slug', gallery: 'id', testimonials: 'id' }

/** Images are stored uncompressed and JSON is small, so the unpacked size stays close to the upload size. */
export const MAX_UPLOAD_BYTES = 512 * 1024 * 1024
const MAX_UNPACKED_BYTES = MAX_UPLOAD_BYTES + 256 * 1024 * 1024

/**
 * `allowIDOnCreate` is enabled on the database adapter so imports can keep original IDs. This hook
 * drops a client-supplied `id` on every other create, so REST/admin users cannot choose IDs.
 * Only the import's own server-side request carries this context flag (clients cannot set req.context).
 */
const IMPORT_CONTEXT = 'contentTransferImport'
const dropClientIds: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation === 'create' && req.context?.[IMPORT_CONTEXT] !== true && args.data && typeof args.data === 'object') {
    delete (args.data as Doc).id
  }
  return args
}
export const withImportOnlyIds = (c: CollectionConfig): CollectionConfig => ({
  ...c,
  hooks: { ...c.hooks, beforeOperation: [...(c.hooks?.beforeOperation ?? []), dropClientIds] },
})
const SYSTEM_KEYS = ['createdAt', 'updatedAt']
/** Media fields Payload derives from the file itself; they are regenerated on import. */
const MEDIA_DERIVED_KEYS = ['url', 'thumbnailURL', 'filesize', 'width', 'height', 'sizes', ...SYSTEM_KEYS]

type Doc = Record<string, unknown>
type MediaDoc = Doc & { id: number; filename: string; mimeType: string; sha256: string }
type Counts = { created: number; updated: number; skipped: number; failed: number }
export type ImportResult = {
  ok: boolean
  applied: boolean
  summary: Record<string, Counts>
  /** Existing records that the import changes (shown in the confirmation). */
  overwrites: number
  error?: string
  failedRecord?: string
  source?: { site: unknown; exportedAt: unknown }
}

const without = (doc: Doc, keys: string[]) => {
  const out = { ...doc }
  for (const k of keys) delete out[k]
  return out
}
const json = (name: string, value: unknown): ZipEntry => ({ name, data: Buffer.from(JSON.stringify(value, null, 2)) })
const sha256 = (b: Buffer) => crypto.createHash('sha256').update(b).digest('hex')
const canonical = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(canonical).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v)
          .sort()
          .map((k) => `${JSON.stringify(k)}:${canonical((v as Doc)[k])}`)
          .join(',')}}`
      : JSON.stringify(v ?? null)
/** True when `existing` already holds every value in `data`. */
const sameContent = (data: Doc, existing: Doc) => canonical(data) === canonical(Object.fromEntries(Object.keys(data).map((k) => [k, existing[k]])))
const safeFilename = (n: unknown): n is string =>
  typeof n === 'string' && n.length > 0 && n.length <= 255 && n === path.posix.basename(n) && !n.includes('\\') && !n.startsWith('.') && !/[\x00-\x1f]/.test(n)

/** Calls `fn` on every image reference (upload/relationship to `media`) in `data`, replacing it with the result. */
function mapMediaRefs(fields: FlattenedField[], data: Doc | null | undefined, fn: (id: unknown) => unknown) {
  if (!data || typeof data !== 'object') return
  for (const f of fields) {
    const v = data[f.name]
    if (v === undefined || v === null) continue
    if ((f.type === 'upload' || f.type === 'relationship') && f.relationTo === 'media') {
      data[f.name] = Array.isArray(v) ? v.map(fn) : fn(v)
    } else if (f.type === 'array' && Array.isArray(v)) {
      for (const row of v) mapMediaRefs(f.flattenedFields, row as Doc, fn)
    } else if (f.type === 'group' || f.type === 'tab') {
      mapMediaRefs(f.flattenedFields, v as Doc, fn)
    } else if (f.type === 'blocks' && Array.isArray(v)) {
      for (const row of v as Doc[]) {
        const block = f.blocks.find((b) => b.slug === row.blockType)
        if (block) mapMediaRefs(block.flattenedFields, row, fn)
      }
    }
  }
}

const collectionFields = (payload: Payload, slug: ContentSlug | 'media') => payload.collections[slug].config.flattenedFields
const globalFields = (payload: Payload, slug: GlobalSlug) => payload.globals.config.find((g) => g.slug === slug)!.flattenedFields
const mediaDir = (payload: Payload) => path.resolve(payload.collections.media.config.upload.staticDir || 'media')

// ─── Export ────────────────────────────────────────────────────────────────

export async function exportContent(payload: Payload): Promise<{ filename: string; zip: Buffer }> {
  const entries: ZipEntry[] = []
  const counts: Record<string, number> = {}
  const mediaIds = new Set<number>()
  const collect = (v: unknown) => {
    const id = v && typeof v === 'object' ? (v as Doc).id : v
    if (typeof id === 'number') mediaIds.add(id)
    return id
  }

  for (const slug of COLLECTIONS) {
    const { docs } = await payload.find({ collection: slug, depth: 0, pagination: false, overrideAccess: true })
    const out = docs.map((d) => {
      const doc = without(d as unknown as Doc, SYSTEM_KEYS)
      mapMediaRefs(collectionFields(payload, slug), doc, collect)
      return doc
    })
    entries.push(json(`collections/${slug}.json`, out))
    counts[slug] = out.length
  }
  for (const slug of GLOBALS) {
    const doc = without((await payload.findGlobal({ slug, depth: 0, overrideAccess: true })) as unknown as Doc, [...SYSTEM_KEYS, 'globalType'])
    mapMediaRefs(globalFields(payload, slug), doc, collect)
    entries.push(json(`globals/${slug}.json`, doc))
  }

  const { docs: media } = await payload.find({
    collection: 'media',
    where: { id: { in: [...mediaIds] } },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const dir = mediaDir(payload)
  const mediaOut: Doc[] = []
  const missing: string[] = []
  for (const m of media) {
    const filename = m.filename ?? ''
    const data = await fs.readFile(path.join(dir, path.basename(filename))).catch(() => null)
    if (!safeFilename(filename) || !data) {
      missing.push(filename || `#${m.id}`)
      continue
    }
    entries.push({ name: `media/${filename}`, data })
    mediaOut.push({ ...without(m as unknown as Doc, MEDIA_DERIVED_KEYS), sha256: sha256(data) })
  }
  if (missing.length) throw new Error(`These image files are missing on this server, so the export would be incomplete: ${missing.join(', ')}`)
  entries.push(json('collections/media.json', mediaOut))
  counts.media = mediaOut.length

  const exportedAt = new Date().toISOString()
  const manifest = {
    format: FORMAT,
    formatVersion: FORMAT_VERSION,
    exportedAt,
    site: process.env.NEXT_PUBLIC_SITE_URL || 'golden-farms',
    collections: [...COLLECTIONS, 'media'],
    globals: [...GLOBALS],
    counts,
  }
  return {
    filename: `golden-farms-content-${exportedAt.slice(0, 19).replace(/[:T]/g, '-')}.zip`,
    zip: writeZip([json('manifest.json', manifest), ...entries]),
  }
}

// ─── Import ────────────────────────────────────────────────────────────────

type Package = {
  manifest: Doc
  collections: Record<ContentSlug, Doc[]>
  globals: Record<GlobalSlug, Doc>
  media: MediaDoc[]
  files: Map<string, Buffer>
}

/** Validates the whole package before anything is written. Throws a readable message if it is unusable. */
function readPackage(payload: Payload, zip: Buffer): Package {
  const files = readZip(zip, MAX_UNPACKED_BYTES)
  const parse = (name: string): unknown => {
    const b = files.get(name)
    if (!b) throw new Error(`The ZIP has no ${name}. Is it a Golden Farms content export?`)
    try {
      return JSON.parse(b.toString('utf8'))
    } catch {
      throw new Error(`${name} in the ZIP is not valid JSON.`)
    }
  }
  const manifest = parse('manifest.json') as Doc
  if (manifest?.format !== FORMAT) throw new Error('This ZIP is not a Golden Farms content export.')
  if (manifest.formatVersion !== FORMAT_VERSION)
    throw new Error(`Unsupported export format version ${String(manifest.formatVersion)} (this site imports version ${FORMAT_VERSION}).`)

  const isDocList = (v: unknown): v is Doc[] => Array.isArray(v) && v.every((d) => d && typeof d === 'object' && typeof (d as Doc).id === 'number')
  const collections = {} as Record<ContentSlug, Doc[]>
  for (const slug of COLLECTIONS) {
    const list = parse(`collections/${slug}.json`)
    if (!isDocList(list)) throw new Error(`collections/${slug}.json is not a list of records.`)
    if (MATCH_BY[slug] === 'slug' && list.some((d) => typeof d.slug !== 'string' || !d.slug)) throw new Error(`Every record in ${slug} needs a slug.`)
    collections[slug] = list
  }
  const globals = {} as Record<GlobalSlug, Doc>
  for (const slug of GLOBALS) {
    const g = parse(`globals/${slug}.json`)
    if (!g || typeof g !== 'object' || Array.isArray(g)) throw new Error(`globals/${slug}.json is not valid.`)
    globals[slug] = g as Doc
  }

  const media = parse('collections/media.json')
  if (!isDocList(media)) throw new Error('collections/media.json is not a list of records.')
  const allowedTypes = payload.collections.media.config.upload.mimeTypes ?? []
  for (const m of media as MediaDoc[]) {
    if (!safeFilename(m.filename)) throw new Error(`Invalid image filename in the ZIP: ${String(m.filename)}`)
    if (!allowedTypes.includes(m.mimeType)) throw new Error(`${m.filename}: file type ${String(m.mimeType)} is not allowed.`)
    const file = files.get(`media/${m.filename}`)
    if (!file) throw new Error(`The ZIP is missing the image file ${m.filename}.`)
    if (sha256(file) !== m.sha256) throw new Error(`The image file ${m.filename} does not match its checksum.`)
  }
  return { manifest, collections, globals, media: media as MediaDoc[], files }
}

/**
 * Preview (`apply` false: nothing is written) or apply an import. Applying runs in ONE database
 * transaction: if any record fails, every database change is rolled back and new image files are removed.
 * Records are created or updated, never deleted. Unchanged records are skipped, so importing the same
 * ZIP twice changes nothing the second time.
 */
export async function importContent(payload: Payload, zip: Buffer, user: TypedUser, apply: boolean): Promise<ImportResult> {
  const summary: Record<string, Counts> = {}
  const count = (slug: string, k: keyof Counts) => {
    summary[slug] ??= { created: 0, updated: 0, skipped: 0, failed: 0 }
    summary[slug][k]++
  }
  let pkg: Package
  try {
    pkg = readPackage(payload, zip)
  } catch (e) {
    return { ok: false, applied: false, summary, overwrites: 0, error: (e as Error).message }
  }
  const source = { site: pkg.manifest.site, exportedAt: pkg.manifest.exportedAt }

  const req = await createLocalReq({ user, context: { [IMPORT_CONTEXT]: true } }, payload)
  if (apply) await initTransaction(req)
  const opts = { req, overrideAccess: true, depth: 0 } as const
  const newFiles: string[] = [] // written by this import: removed again on failure
  const replaced: Array<{ file: string; backup: string }> = [] // overwritten: put back on failure
  const dir = mediaDir(payload)
  let overwrites = 0
  let current = ''
  let committed = false

  try {
    const idTaken = async (collection: ContentSlug | 'media', id: number) =>
      Boolean(await payload.findByID({ collection, id, ...opts, disableErrors: true }))

    // 1. Images, matched by filename.
    const mediaIds = new Map<number, number>()
    for (const m of pkg.media) {
      current = `image ${m.filename}`
      const data = without(m, ['id', 'filename', 'mimeType', 'sha256'])
      const file = { data: pkg.files.get(`media/${m.filename}`)!, mimetype: m.mimeType, name: m.filename, size: pkg.files.get(`media/${m.filename}`)!.length }
      const existing = (await payload.find({ collection: 'media', where: { filename: { equals: m.filename } }, limit: 1, ...opts })).docs[0] as unknown as Doc | undefined
      if (existing) {
        mediaIds.set(m.id, existing.id as number)
        const onDisk = await fs.readFile(path.join(dir, m.filename)).catch(() => null)
        const sameFile = Boolean(onDisk && sha256(onDisk) === m.sha256)
        if (sameFile && sameContent(data, existing)) {
          count('media', 'skipped')
          continue
        }
        count('media', 'updated')
        overwrites++
        if (!apply) continue
        if (!sameFile) {
          const sizes = Object.values((existing.sizes ?? {}) as Record<string, { filename?: string | null }>).map((s) => s?.filename)
          for (const f of [m.filename, ...sizes].filter(safeFilename)) {
            const backup = path.join(os.tmpdir(), `gf-transfer-${crypto.randomUUID()}`)
            if (await fs.copyFile(path.join(dir, f), backup).then(() => true, () => false)) replaced.push({ file: path.join(dir, f), backup })
          }
        }
        await payload.update({ collection: 'media', id: existing.id as number, data, ...(sameFile ? {} : { file, overwriteExistingFiles: true }), ...opts })
      } else {
        count('media', 'created')
        const keepId = !(await idTaken('media', m.id))
        if (!apply) {
          mediaIds.set(m.id, keepId ? m.id : -1)
          continue
        }
        const doc = (await payload.create({ collection: 'media', data: { ...data, ...(keepId ? { id: m.id } : {}) } as never, file, ...opts })) as unknown as Doc
        newFiles.push(String(doc.filename), ...Object.values((doc.sizes ?? {}) as Record<string, { filename?: string | null }>).flatMap((s) => (s?.filename ? [s.filename] : [])))
        mediaIds.set(m.id, doc.id as number)
      }
    }
    const remap = (v: unknown) => {
      const id = v && typeof v === 'object' ? (v as Doc).id : v
      const to = mediaIds.get(id as number)
      if (to === undefined) throw new Error(`it uses image #${String(id)}, which is not in the ZIP`)
      return to
    }

    // 2. Products, gallery, testimonials.
    for (const slug of COLLECTIONS) {
      for (const d of pkg.collections[slug]) {
        current = `${slug} #${String(d.id)}${d.slug ? ` (${String(d.slug)})` : ''}`
        const data = without(d, ['id', ...SYSTEM_KEYS])
        mapMediaRefs(collectionFields(payload, slug), data, remap)
        const existing =
          MATCH_BY[slug] === 'slug'
            ? ((await payload.find({ collection: slug, where: { slug: { equals: d.slug } }, limit: 1, ...opts })).docs[0] as unknown as Doc | undefined)
            : ((await payload.findByID({ collection: slug, id: d.id as number, ...opts, disableErrors: true })) as unknown as Doc | null) ?? undefined
        if (existing) {
          if (sameContent(data, existing)) {
            count(slug, 'skipped')
            continue
          }
          count(slug, 'updated')
          overwrites++
          if (apply) await payload.update({ collection: slug, id: existing.id as number, data: data as never, ...opts })
        } else {
          count(slug, 'created')
          const keepId = !(await idTaken(slug, d.id as number))
          if (apply) await payload.create({ collection: slug, data: { ...data, ...(keepId ? { id: d.id } : {}) } as never, ...opts })
        }
      }
    }

    // 3. Site settings and page images.
    for (const slug of GLOBALS) {
      current = `global ${slug}`
      const data = without(pkg.globals[slug], ['id', 'globalType', ...SYSTEM_KEYS])
      mapMediaRefs(globalFields(payload, slug), data, remap)
      const existing = (await payload.findGlobal({ slug, ...opts })) as unknown as Doc
      if (sameContent(data, existing)) {
        count(slug, 'skipped')
        continue
      }
      count(slug, 'updated')
      overwrites++
      if (apply) await payload.updateGlobal({ slug, data: data as never, ...opts })
    }

    if (apply) {
      await commitTransaction(req)
      committed = true
      // Records created with their original IDs do not advance the ID sequences.
      const db = payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } }
      for (const table of ['media', ...COLLECTIONS]) {
        await db.drizzle.execute(
          sql.raw(`SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 0) + 1, false)`),
        )
      }
      for (const r of replaced) await fs.rm(r.backup, { force: true })
    }
    return { ok: true, applied: apply, summary, overwrites, source }
  } catch (e) {
    if (committed) {
      // The data is saved; only the follow-up housekeeping failed. Never remove the imported files now.
      payload.logger.error({ err: e, msg: 'content import: post-commit step failed' })
      return { ok: true, applied: true, summary, overwrites, source }
    }
    if (apply) {
      await killTransaction(req)
      for (const f of newFiles) if (safeFilename(f)) await fs.rm(path.join(dir, f), { force: true })
      for (const r of replaced) await fs.rename(r.backup, r.file).catch(() => fs.copyFile(r.backup, r.file))
    }
    const slug = current.split(' ')[0] === 'image' ? 'media' : current.split(' ')[current.startsWith('global') ? 1 : 0]
    count(slug, 'failed')
    return {
      ok: false,
      applied: false,
      summary,
      overwrites,
      source,
      failedRecord: current,
      error: `${current}: ${(e as Error).message}${apply ? ' — the import was rolled back; nothing was changed.' : ''}`,
    }
  }
}
