// Builds public/og-image.jpg (1200×630) from the hero photograph and the official emblem.
import sharp from 'sharp'

const W = 1200, H = 630
const bg = await sharp('src/seed/images/hero-golden-wheat-field.jpg').resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer()
const shade = Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#302419" stop-opacity="0.92"/><stop offset="0.65" stop-color="#302419" stop-opacity="0.55"/><stop offset="1" stop-color="#302419" stop-opacity="0.2"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)
const emblem = await sharp('public/brand/golden-farms-emblem.png').resize(210).toBuffer()
const text = Buffer.from(`<svg width="${W}" height="${H}">
  <text x="80" y="300" font-family="Georgia, serif" font-size="78" font-weight="700" fill="#F8F4E9" letter-spacing="3">GOLDEN FARMS</text>
  <text x="82" y="362" font-family="Georgia, serif" font-size="36" fill="#EACB78">Cultivating Tomorrow’s Harvest Today</text>
  <rect x="82" y="404" width="80" height="3" fill="#D9AD35"/>
  <text x="82" y="455" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="#F8F4E9" letter-spacing="2">CORN SILAGE · WHEAT STRAW · PADDY STRAW</text>
  <text x="82" y="495" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="#EACB78" letter-spacing="2">BULK SUPPLY ENQUIRIES · EST. 2024</text>
</svg>`)
await sharp(bg).composite([{ input: shade }, { input: emblem, left: 920, top: 210 }, { input: text }]).jpeg({ quality: 85, mozjpeg: true }).toFile('public/og-image.jpg')
console.log('public/og-image.jpg written')
