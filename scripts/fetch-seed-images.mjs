// Re-fetches any missing seed photographs from Wikimedia Commons (see src/seed/image-credits.json).
// Usage: node scripts/fetch-seed-images.mjs <candidates.json>
import fs from 'fs'
import sharp from 'sharp'

const all = JSON.parse(fs.readFileSync(process.argv[2]))
const credits = JSON.parse(fs.readFileSync('src/seed/image-credits.json'))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const UA = { 'User-Agent': 'GoldenFarmsSiteSeed/1.0 (one-off image fetch)' }

for (const c of credits) {
  const dest = `src/seed/images/${c.file}`
  if (fs.existsSync(dest)) continue
  const entry = all.find((a) => a.title === `File:${c.title}`)
  if (!entry) { console.error('no entry', c.slug); continue }
  const url = entry.thumb.replace(/\/\d+px-/, '/1920px-')
  let buf
  for (let t = 0; t < 5 && !buf; t++) {
    const r = await fetch(url, { headers: UA })
    if (r.ok) buf = Buffer.from(await r.arrayBuffer())
    else { console.error(c.slug, r.status); await sleep(r.status === 429 ? 60000 : 5000) }
  }
  if (!buf) { console.error('SKIP', c.slug); continue }
  await sharp(buf).rotate().resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(dest)
  console.log('ok', c.slug)
  await sleep(12000)
}
console.log('done', fs.readdirSync('src/seed/images').length)
