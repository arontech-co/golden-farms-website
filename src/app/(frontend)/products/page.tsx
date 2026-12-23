import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'

import { ApplicationsMatrix } from '@/components/sections/ApplicationsMatrix'
import { CtaBand } from '@/components/sections/CtaBand'
import { PageHero } from '@/components/sections/PageHero'
import { ProductMosaic } from '@/components/sections/ProductMosaic'
import { toImage } from '@/lib/media'
import { getPageImages, getProducts, getSiteSettings } from '@/lib/payload'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Corn Silage, Wheat Straw & Paddy Straw',
  description:
    'Golden Farms supplies corn silage for livestock feeding, and wheat straw and paddy straw for roughage, bedding, composting and other agricultural uses.',
  path: '/products',
})

export default async function ProductsPage() {
  const [products, images, settings] = await Promise.all([
    getProducts(),
    getPageImages(),
    getSiteSettings(),
  ])
  return (
    <>
      <PageHero
        eyebrow="Our Products"
        title="Natural agricultural materials, supplied for business buyers."
        intro="Corn silage, wheat straw and paddy straw for dairy farms, livestock operations and agricultural buyers. Each product page covers typical applications and how to enquire."
        crumbs={[{ name: 'Products', href: '/products' }]}
        image={toImage(images.productsHero)}
      />
      <section className="bg-ivory py-20 md:py-28">
        <div className="container-gf">
          {products.length > 0 ? (
            <ProductMosaic
              headingLevel="h2"
              products={products.map((p) => ({
                slug: p.slug,
                title: p.title,
                categoryLabel: p.categoryLabel,
                shortDescription: p.shortDescription,
                image: toImage(p.featuredImage, p.title),
              }))}
            />
          ) : (
            <p className="text-lg">
              Product information is being updated. Please contact us for details.
            </p>
          )}
        </div>
      </section>
      {products.length > 0 && (
        <ApplicationsMatrix
          products={products.map((p) => ({ slug: p.slug, title: p.title }))}
          image={null}
        />
      )}
      <CtaBand whatsapp={settings.whatsapp} />
    </>
  )
}
