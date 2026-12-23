import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Media, PageImage, Product, SiteSetting } from '@/payload-types'

export const getPayloadClient = cache(() => getPayload({ config }))

export const getSiteSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})

export const getProducts = cache(async (): Promise<Product[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { published: { equals: true } },
    sort: 'displayOrder',
    depth: 1,
    limit: 50,
    overrideAccess: false,
  })
  return res.docs
})

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { and: [{ slug: { equals: slug } }, { published: { equals: true } }] },
    depth: 1,
    limit: 1,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
})

export const getGallery = cache(async (limit = 100) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'gallery',
    where: { published: { equals: true } },
    sort: 'displayOrder',
    depth: 1,
    limit,
    overrideAccess: false,
  })
  return res.docs
})

export const getTestimonials = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'testimonials',
    where: { published: { equals: true } },
    limit: 12,
    overrideAccess: false,
  })
  return res.docs
})

export const getCreditedMedia = cache(async (): Promise<Media[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'media',
    where: { credit: { exists: true } },
    limit: 200,
    sort: 'filename',
  })
  return res.docs.filter((m) => m.credit)
})

export const getPageImages = cache(async (): Promise<PageImage> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'page-images', depth: 1 })
})
