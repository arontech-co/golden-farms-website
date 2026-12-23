import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'

import { GalleryGrid } from '@/components/gallery/GalleryGrid'
import { AboutSplit } from '@/components/sections/home/AboutSplit'
import { Hero } from '@/components/sections/home/Hero'
import { ApplicationsMatrix } from '@/components/sections/ApplicationsMatrix'
import { CtaBand } from '@/components/sections/CtaBand'
import { ProcessTimeline } from '@/components/sections/ProcessTimeline'
import { ProductMosaic } from '@/components/sections/ProductMosaic'
import { Testimonials } from '@/components/sections/Testimonials'
import { WhyChoose } from '@/components/sections/WhyChoose'
import { ArrowLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { toGalleryEntries } from '@/lib/gallery'
import { toImage } from '@/lib/media'
import {
  getGallery,
  getPageImages,
  getProducts,
  getSiteSettings,
  getTestimonials,
} from '@/lib/payload'
import { BRAND } from '@/lib/site'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Golden Farms — Corn Silage, Wheat Straw & Paddy Straw Supplier',
  description:
    'Corn silage, wheat straw and paddy straw for dairy farms, livestock businesses and agricultural buyers. Golden Farms, Punjab — request bulk pricing.',
  path: '/',
  absoluteTitle: true,
})

export default async function HomePage() {
  const [settings, products, images, gallery, testimonials] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    getPageImages(),
    getGallery(7),
    getTestimonials(),
  ])

  const tiles = products.map((p) => ({
    slug: p.slug,
    title: p.title,
    categoryLabel: p.categoryLabel,
    shortDescription: p.shortDescription,
    image: toImage(p.featuredImage, p.title),
  }))
  const tagline = settings.tagline || BRAND.tagline

  return (
    <>
      <Hero
        image={toImage(images.homeHero, 'Golden wheat field ready for harvest')}
        productNames={products.map((p) => p.title)}
        tagline={tagline}
        established={settings.establishedYear ?? BRAND.established}
      />

      {tiles.length > 0 && (
        <section className="bg-ivory py-24 md:py-32" aria-labelledby="products-heading">
          <div className="container-gf">
            <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <Reveal className="max-w-2xl">
                <p className="eyebrow">What We Supply</p>
                <h2 id="products-heading" className="mt-3 text-heading">
                  Our Agricultural Products
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-charcoal/80">
                  Natural agricultural materials for livestock feeding, farming and commercial
                  applications.
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <ArrowLink href="/products">All products</ArrowLink>
              </Reveal>
            </div>
            <ProductMosaic products={tiles} />
          </div>
        </section>
      )}

      <AboutSplit image={toImage(images.homeAbout)} tagline={tagline} />
      <WhyChoose />
      <ProcessTimeline />
      {products.length > 0 && (
        <ApplicationsMatrix
          products={products.map((p) => ({ slug: p.slug, title: p.title }))}
          image={toImage(images.homeApplications)}
        />
      )}

      {gallery.length > 0 && (
        <section className="bg-white py-24 md:py-32" aria-labelledby="gallery-heading">
          <div className="container-gf">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <Reveal className="max-w-2xl">
                <p className="eyebrow">Gallery</p>
                <h2 id="gallery-heading" className="mt-3 text-heading">
                  Fields, harvests and the materials we supply.
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <ArrowLink href="/gallery">View full gallery</ArrowLink>
              </Reveal>
            </div>
            <GalleryGrid items={toGalleryEntries(gallery).slice(0, 6)} showFilters={false} />
          </div>
        </section>
      )}

      <Testimonials items={testimonials} />
      <CtaBand whatsapp={settings.whatsapp} />
    </>
  )
}
