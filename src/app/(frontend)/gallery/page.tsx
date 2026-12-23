import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'

import { GalleryGrid } from '@/components/gallery/GalleryGrid'
import { CtaBand } from '@/components/sections/CtaBand'
import { PageHero } from '@/components/sections/PageHero'
import { toGalleryEntries } from '@/lib/gallery'
import { GALLERY_CATEGORIES } from '@/lib/gallery-categories'
import { toImage } from '@/lib/media'
import { getGallery, getPageImages, getSiteSettings } from '@/lib/payload'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Gallery',
  description:
    'Photographs of corn cultivation, corn silage, wheat straw, paddy straw, harvesting, storage and transportation.',
  path: '/gallery',
})

export default async function GalleryPage() {
  const [gallery, images, settings] = await Promise.all([
    getGallery(),
    getPageImages(),
    getSiteSettings(),
  ])
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="From the field to the bale."
        intro="Cultivation, harvesting, storage and transport of the materials we supply."
        crumbs={[{ name: 'Gallery', href: '/gallery' }]}
        image={toImage(images.galleryHero)}
        compact
      />
      <section className="bg-ivory py-16 md:py-24">
        <div className="container-gf">
          {gallery.length > 0 ? (
            <GalleryGrid items={toGalleryEntries(gallery)} categories={[...GALLERY_CATEGORIES]} />
          ) : (
            <p className="text-lg">New photographs are being added. Please check back soon.</p>
          )}
        </div>
      </section>
      <CtaBand whatsapp={settings.whatsapp} />
    </>
  )
}
