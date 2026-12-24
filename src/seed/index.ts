/**
 * Seeds Golden Farms content into Payload. Safe to run repeatedly (upserts by slug / filename).
 *   npm run seed
 *
 * Never seeds testimonials, certifications, nutritional values or packaging sizes.
 * Specification / packaging / storage rows are created UNVERIFIED so they stay hidden until confirmed.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import type { Product } from '@/payload-types'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const IMAGES_DIR = path.join(dirname, 'images')

type Credit = {
  slug: string
  file: string
  title: string
  author: string
  license: string
  source: string
}
const credits: Credit[] = JSON.parse(
  fs.readFileSync(path.join(dirname, 'image-credits.json'), 'utf8'),
)

const ALT: Record<string, string> = {
  'hero-golden-wheat-field': 'Golden wheat field ripening under an evening sky',
  'corn-silage-in-hand': 'A handful of freshly chopped corn silage',
  'wheat-straw-round-bale': 'Round bale of golden wheat straw in a harvested field',
  'paddy-straw-harvest-punjab': 'Harvested paddy laid out in bundles across a field in Punjab',
  'wheat-straw-bales-sunset': 'Rectangular wheat straw bales stacked in a harvested field at sunset',
  'straw-bale-stack-field': 'Large stack of rectangular straw bales in a harvested field under a clear sky',
  'wheat-straw-large-bales': 'Stack of large compressed straw bales in a harvested field',
  'paddy-straw-stack-eluru': 'Stack of dried paddy straw in a field in Andhra Pradesh, India',
  'corn-silage-closeup': 'Close-up of fermented corn silage',
  'green-fodder-trolley-punjab': 'Tractor trolley loaded with freshly cut green fodder in Punjab',
  'straw-stacks-punjab-landscape': 'Traditional straw stacks beside harvested fields in Punjab',
  'farmer-cultivating-punjab': 'Farmer preparing a field with a tractor in Punjab',
  'wheat-straw-bales-field': 'Round wheat straw bales across a harvested field',
  'wheat-straw-traditional-stack-punjab': 'Traditional conical wheat straw store in Punjab',
  'paddy-straw-rolls': 'Rolled bales of paddy straw beside a field in India',
  'paddy-straw-collecting': 'Collecting paddy straw in a harvested rice field',
  'rice-fields-punjab-village': 'Green rice fields around a village in Punjab',
  'rice-fields-punjab': 'Rice fields stretching to the horizon in Punjab',
  'corn-silage-clamp': 'Corn silage piled in a storage clamp',
  'corn-silage-covered-storage': 'Corn silage stored under protective sheeting',
  'wheat-straw-windrows': 'Wheat straw lying in windrows awaiting the baler',
  'paddy-straw-tamil-nadu': 'Dome-shaped stack of paddy straw in Tamil Nadu',
  'combine-wheat-harvest': 'Combine harvester cutting a ripe wheat field',
  'maize-chopping-harvest': 'Maize being chopped and loaded during harvest',
  'wheat-harvest-field-work': 'Farm workers bundling harvested wheat in the field',
  'paddy-straw-preparation': 'Paddy straw being prepared and loaded at a farm',
  'cattle-feeding-silage': 'Dairy cattle feeding on corn silage',
  'tractor-trolley-punjab': 'Tractor and trolley loaded at a farm in Jalandhar, Punjab',
  'straw-bale-trailer': 'Trailer loaded with straw bales ready for transport',
  'chopped-maize-transport': 'Tractor transporting chopped maize for silage',
  'wheat-fields-punjab': 'Wide wheat fields in Punjab under a clear sky',
  'combine-wheat-cutting': 'Combine harvester cutting wheat in the field',
}

/**
 * By default the seed only ADDS missing content, so it is safe to run against a live database:
 * anything already edited in the CMS (products, verified specifications, gallery, settings) is kept.
 * Set SEED_OVERWRITE=true to reset seeded documents to these defaults (development only).
 */
const OVERWRITE = process.env.SEED_OVERWRITE === 'true'

async function upsertMedia(payload: Payload, c: Credit): Promise<number | null> {
  const filePath = path.join(IMAGES_DIR, c.file)
  if (!fs.existsSync(filePath)) {
    payload.logger.warn(`Image missing, skipped: ${c.file} (run scripts/fetch-seed-images.mjs)`)
    return null
  }
  const data = {
    alt: ALT[c.slug] ?? c.title,
    // Photos supplied by Golden Farms carry no third-party credit, so they stay off /image-credits.
    credit: c.author || undefined,
    license: c.license || undefined,
    sourceUrl: c.source || undefined,
  }
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: c.file } },
    limit: 1,
  })
  if (existing.docs[0]) {
    if (OVERWRITE) await payload.update({ collection: 'media', id: existing.docs[0].id, data })
    return existing.docs[0].id
  }
  const doc = await payload.create({ collection: 'media', data, filePath })
  return doc.id
}

const faq = (product: string) => [
  {
    question: `How do I get a price for ${product.toLowerCase()}?`,
    answer:
      'Submit a quote request or message us on WhatsApp with the quantity you need and your delivery location. We will discuss your requirement and send a quotation with the applicable supply details.',
  },
  {
    question: `Do you supply ${product.toLowerCase()} in bulk?`,
    answer:
      'Yes — we handle bulk supply enquiries from business buyers. Share your quantity and we will discuss availability and supply arrangements.',
  },
  {
    question: 'Can you share specifications for the product?',
    answer:
      'Specifications are discussed per enquiry. Tell us which parameters matter for your operation and we will discuss what can be provided for your consignment.',
  },
  {
    question: 'Do you deliver to my location?',
    answer:
      'Delivery arrangements depend on your location, quantity and timing. Include your delivery location in the enquiry and we will confirm what is possible.',
  },
]

const unverified = <T extends object>(rows: T[]) => rows.map((r) => ({ ...r, verified: false }))

type ProductSeed = Omit<
  Product,
  'id' | 'updatedAt' | 'createdAt' | 'featuredImage' | 'heroImage' | 'galleryImages'
> & {
  images: { featured: string; hero: string; gallery: string[] }
}

const PRODUCTS: ProductSeed[] = [
  {
    title: 'Corn Silage',
    slug: 'corn-silage',
    published: true,
    displayOrder: 1,
    categoryLabel: 'Livestock Forage',
    shortDescription:
      'Fermented whole-corn forage suitable for dairy cattle and livestock feeding.',
    fullDescription: [
      {
        paragraph:
          'Corn silage is made from the whole corn (maize) plant — stalk, leaves and cob — harvested while still green, finely chopped and stored in sealed, low-oxygen conditions. There it ferments, which preserves the material as moist, succulent forage that can be fed long after harvest.',
      },
      {
        paragraph:
          'Dairy farms and livestock operations use corn silage as part of their feeding programmes. Golden Farms supplies corn silage against bulk supply enquiries; specifications, availability and supply details are discussed and confirmed for each requirement.',
      },
    ],
    features: [
      {
        title: 'Whole-plant corn forage',
        description: 'Made from the entire corn plant, chopped while green.',
      },
      {
        title: 'Fermented and preserved',
        description: 'Fermentation in sealed storage preserves the forage for later feeding.',
      },
      {
        title: 'Moist, chopped texture',
        description: 'Succulent material typical of well-made silage, fed out from storage.',
      },
      {
        title: 'Bulk supply enquiries',
        description: 'Quantities, delivery location and timing are discussed per requirement.',
      },
    ],
    applications: [
      {
        title: 'Dairy cattle feeding',
        description: 'Commonly included in feeding programmes for dairy herds.',
      },
      { title: 'Livestock forage', description: 'Used as forage for cattle and other livestock.' },
      {
        title: 'Cattle feeding operations',
        description: 'Suited to farms that feed large numbers of animals regularly.',
      },
    ],
    specifications: unverified([
      { label: 'Dry matter', value: 'To be confirmed' },
      { label: 'Moisture', value: 'To be confirmed' },
    ]),
    packagingOptions: unverified([
      { option: 'Loose bulk', details: 'Confirm before publishing.' },
      { option: 'Wrapped bales', details: 'Confirm before publishing.' },
      { option: 'Bags', details: 'Confirm before publishing.' },
    ]),
    storageNotes: unverified([
      { note: 'Keep silage sealed and limit air exposure once storage is opened.' },
      { note: 'Feed out steadily from the open face to reduce spoilage.' },
    ]),
    faqs: faq('Corn Silage'),
    seoTitle: 'Corn Silage Supplier in Punjab',
    seoDescription:
      'Corn silage from Golden Farms: fermented whole-plant corn forage for dairy cattle and livestock. Send a bulk supply enquiry for pricing and availability.',
    images: {
      featured: 'corn-silage-in-hand',
      hero: 'corn-silage-closeup',
      gallery: ['green-fodder-trolley-punjab', 'corn-silage-clamp'],
    },
  },
  {
    title: 'Wheat Straw',
    slug: 'wheat-straw',
    published: true,
    displayOrder: 2,
    categoryLabel: 'Crop Residue · Wheat',
    shortDescription:
      'Natural wheat crop residue suitable for agricultural, livestock bedding and other applicable uses.',
    fullDescription: [
      {
        paragraph:
          'Wheat straw is the dry stalk left in the field after wheat grain is harvested. It is a natural, fibrous crop residue with a long history of use on farms — as dry roughage for cattle, as bedding for animals, and in composting and other agricultural applications.',
      },
      {
        paragraph:
          'Golden Farms supplies wheat straw against bulk enquiries from farms, livestock businesses and agricultural buyers. Tell us your intended use, quantity and delivery location and we will discuss a suitable supply arrangement.',
      },
    ],
    features: [
      {
        title: 'Natural crop residue',
        description: 'The dry stalk of the wheat plant, collected after grain harvest.',
      },
      {
        title: 'Dry and fibrous',
        description: 'A light, fibrous material suited to roughage and bedding uses.',
      },
      {
        title: 'Versatile',
        description: 'Used across livestock, agricultural, composting and other applications.',
      },
      {
        title: 'Bulk supply enquiries',
        description: 'Quantities and supply arrangements discussed per requirement.',
      },
    ],
    applications: [
      { title: 'Livestock roughage', description: 'Widely used as dry roughage for cattle.' },
      {
        title: 'Animal bedding',
        description: 'Bedding material for cattle sheds and animal housing.',
      },
      { title: 'Composting', description: 'A carbon-rich input for composting.' },
      {
        title: 'Agricultural applications',
        description: 'Including mulching and mushroom cultivation.',
      },
      { title: 'Biomass & industrial uses', description: 'For buyers who process crop residue.' },
    ],
    specifications: unverified([{ label: 'Moisture', value: 'To be confirmed' }]),
    packagingOptions: unverified([
      { option: 'Loose', details: 'Confirm before publishing.' },
      { option: 'Bales', details: 'Confirm before publishing.' },
    ]),
    storageNotes: unverified([{ note: 'Store dry, under cover and off the ground.' }]),
    faqs: faq('Wheat Straw'),
    seoTitle: 'Wheat Straw Supplier in India — Bulk Wheat Straw',
    seoDescription:
      'Bulk wheat straw from Golden Farms for livestock roughage, animal bedding, composting and agricultural uses. Request a quote with your quantity and location.',
    images: {
      featured: 'wheat-straw-bales-sunset',
      hero: 'wheat-straw-large-bales',
      gallery: ['wheat-straw-traditional-stack-punjab', 'wheat-straw-windrows'],
    },
  },
  {
    title: 'Paddy Straw',
    slug: 'paddy-straw',
    published: true,
    displayOrder: 3,
    categoryLabel: 'Crop Residue · Rice',
    shortDescription:
      'Natural rice crop residue suitable for livestock roughage, bedding and agricultural applications.',
    fullDescription: [
      {
        paragraph:
          'Paddy straw is the stalk of the rice plant that remains after the grain has been harvested. Once properly dried, it is used as roughage for livestock, as bedding, and in agricultural applications such as mushroom cultivation and composting.',
      },
      {
        paragraph:
          'Golden Farms supplies paddy straw against bulk supply enquiries. Share your intended use, quantity and delivery location, and we will discuss availability and a supply arrangement that fits your requirement.',
      },
    ],
    features: [
      {
        title: 'Natural rice crop residue',
        description: 'The stalk of the rice plant, collected after harvest.',
      },
      {
        title: 'Dried for use',
        description: 'Dried straw suited to roughage, bedding and agricultural uses.',
      },
      {
        title: 'Practical crop residue use',
        description: 'Puts the straw from each rice harvest to productive use.',
      },
      {
        title: 'Bulk supply enquiries',
        description: 'Quantities and supply arrangements discussed per requirement.',
      },
    ],
    applications: [
      { title: 'Livestock roughage', description: 'Used as dry roughage for cattle.' },
      { title: 'Animal bedding', description: 'Bedding material for animal housing.' },
      { title: 'Mushroom cultivation', description: 'A traditional growing substrate.' },
      { title: 'Composting & agricultural uses', description: 'Including compost and mulching.' },
      { title: 'Biomass & industrial uses', description: 'For buyers who process crop residue.' },
    ],
    specifications: unverified([{ label: 'Moisture', value: 'To be confirmed' }]),
    packagingOptions: unverified([
      { option: 'Loose', details: 'Confirm before publishing.' },
      { option: 'Bales', details: 'Confirm before publishing.' },
    ]),
    storageNotes: unverified([{ note: 'Store dry, under cover and off the ground.' }]),
    faqs: faq('Paddy Straw'),
    seoTitle: 'Paddy Straw Supplier — Bulk Rice Straw',
    seoDescription:
      'Golden Farms supplies paddy straw for livestock roughage, animal bedding, mushroom cultivation and agricultural uses. Request bulk pricing today.',
    images: {
      featured: 'straw-bale-stack-field',
      hero: 'paddy-straw-harvest-punjab',
      gallery: ['paddy-straw-collecting', 'paddy-straw-tamil-nadu'],
    },
  },
]

const GALLERY: { image: string; title: string; category: string }[] = [
  {
    image: 'green-fodder-trolley-punjab',
    title: 'Green fodder harvest, Punjab',
    category: 'harvesting',
  },
  {
    image: 'farmer-cultivating-punjab',
    title: 'Preparing a field, Punjab',
    category: 'farm-activities',
  },
  { image: 'corn-silage-closeup', title: 'Fermented corn silage', category: 'corn-silage' },
  { image: 'corn-silage-clamp', title: 'Corn silage in a storage clamp', category: 'corn-silage' },
  {
    image: 'wheat-straw-windrows',
    title: 'Wheat straw awaiting the baler',
    category: 'wheat-straw',
  },
  { image: 'wheat-straw-bales-field', title: 'Baled wheat straw', category: 'wheat-straw' },
  { image: 'paddy-straw-tamil-nadu', title: 'Stacked paddy straw', category: 'paddy-straw' },
  { image: 'paddy-straw-rolls', title: 'Rolled paddy straw', category: 'paddy-straw' },
  { image: 'combine-wheat-harvest', title: 'Wheat harvest', category: 'harvesting' },
  { image: 'maize-chopping-harvest', title: 'Chopping maize for silage', category: 'harvesting' },
  { image: 'combine-wheat-cutting', title: 'Cutting wheat', category: 'harvesting' },
  {
    image: 'wheat-harvest-field-work',
    title: 'Bundling harvested wheat',
    category: 'farm-activities',
  },
  { image: 'paddy-straw-collecting', title: 'Collecting paddy straw', category: 'farm-activities' },
  { image: 'paddy-straw-preparation', title: 'Preparing paddy straw', category: 'farm-activities' },
  { image: 'corn-silage-covered-storage', title: 'Covered silage storage', category: 'storage' },
  {
    image: 'wheat-straw-traditional-stack-punjab',
    title: 'Traditional straw store, Punjab',
    category: 'storage',
  },
  { image: 'tractor-trolley-punjab', title: 'Tractor trolley, Punjab', category: 'transportation' },
  { image: 'straw-bale-trailer', title: 'Straw bales on a trailer', category: 'transportation' },
  {
    image: 'chopped-maize-transport',
    title: 'Transporting chopped maize',
    category: 'transportation',
  },
]

const PAGE_IMAGES: Record<string, string> = {
  homeHero: 'hero-golden-wheat-field',
  homeAbout: 'wheat-harvest-field-work',
  homeApplications: 'cattle-feeding-silage',
  productsHero: 'straw-stacks-punjab-landscape',
  aboutHero: 'tractor-trolley-punjab',
  aboutStory: 'combine-wheat-cutting',
  processHero: 'straw-bale-trailer',
  galleryHero: 'wheat-fields-punjab',
  contactHero: 'rice-fields-punjab-village',
  quoteHero: 'wheat-straw-windrows',
  legalHero: 'rice-fields-punjab',
}

async function seed() {
  const payload = await getPayload({ config })
  payload.logger.info('Seeding Golden Farms content…')

  const media = new Map<string, number>()
  for (const c of credits) {
    const id = await upsertMedia(payload, c)
    if (id) media.set(c.slug, id)
  }
  payload.logger.info(`Media ready: ${media.size}/${credits.length}`)

  for (const p of PRODUCTS) {
    const { images, ...rest } = p
    const featured = media.get(images.featured)
    if (!featured) {
      payload.logger.warn(`Skipping ${p.title}: featured image missing`)
      continue
    }
    const data = {
      ...rest,
      featuredImage: featured,
      heroImage: media.get(images.hero) ?? null,
      galleryImages: images.gallery.map((g) => media.get(g)).filter((x): x is number => Boolean(x)),
    }
    const existing = await payload.find({
      collection: 'products',
      where: { slug: { equals: p.slug } },
      limit: 1,
    })
    if (!existing.docs[0]) {
      await payload.create({ collection: 'products', data })
      payload.logger.info(`Product created: ${p.title}`)
    } else if (OVERWRITE) {
      await payload.update({ collection: 'products', id: existing.docs[0].id, data })
      payload.logger.info(`Product reset to defaults: ${p.title}`)
    } else {
      payload.logger.info(`Product kept (already exists): ${p.title}`)
    }
  }

  for (const [i, g] of GALLERY.entries()) {
    const image = media.get(g.image)
    if (!image) continue
    const data = {
      title: g.title,
      image,
      category: g.category as never,
      displayOrder: i + 1,
      published: true,
    }
    const existing = await payload.find({
      collection: 'gallery',
      where: { title: { equals: g.title } },
      limit: 1,
    })
    if (!existing.docs[0]) await payload.create({ collection: 'gallery', data })
    else if (OVERWRITE)
      await payload.update({ collection: 'gallery', id: existing.docs[0].id, data })
  }
  payload.logger.info('Gallery ready')

  // Page images: fill only the slots that are empty (or all of them when overwriting).
  const currentImages = (await payload.findGlobal({
    slug: 'page-images',
    depth: 0,
  })) as unknown as Record<string, unknown>
  const pageImages: Record<string, number | null> = {}
  for (const [key, slug] of Object.entries(PAGE_IMAGES)) {
    if (OVERWRITE || !currentImages[key]) pageImages[key] = media.get(slug) ?? null
  }
  if (Object.keys(pageImages).length)
    await payload.updateGlobal({ slug: 'page-images', data: pageImages })

  // Contact people, address and map location below were confirmed by Golden Farms (December 2026).
  // WhatsApp stays on the number already assigned; neither contact is assumed to be WhatsApp-enabled.
  // Email and social links were not supplied, so they are left empty (and hidden on the site).
  // Existing values are kept, so a re-seed never overwrites edits made in the CMS.
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      companyName: settings.companyName || 'Golden Farms',
      tagline: settings.tagline || 'Cultivating Tomorrow’s Harvest Today',
      establishedYear: settings.establishedYear || 2025,
      contacts: settings.contacts?.length
        ? settings.contacts
        : [
            { name: 'Ashwani', phone: '+91 78377 26220' },
            { name: 'Armandeep Singh', phone: '+91 85910 60749' },
          ],
      whatsapp: settings.whatsapp || '918591060749',
      address: settings.address || 'Ghudda, District Bathinda, Punjab, India.',
      mapUrl: settings.mapUrl || 'https://www.google.com/maps?q=30.107359,74.808434',
      latitude: settings.latitude ?? 30.107359,
      longitude: settings.longitude ?? 74.808434,
      footerDescription:
        settings.footerDescription ||
        'Golden Farms supplies corn silage, wheat straw and paddy straw to dairy farms, livestock businesses and agricultural buyers.',
    },
  })
  payload.logger.info('Site settings ready')
  payload.logger.info('Seed complete.')
  process.exit(0)
}

// `payload run` exits once the module's import resolves, so the seed must be awaited at top level.
try {
  await seed()
} catch (err) {
  console.error(err)
  process.exit(1)
}
