import type { MetadataRoute } from 'next'

import { getProducts } from '@/lib/payload'
import { absoluteUrl } from '@/lib/site'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const staticRoutes: { path: string; priority: number }[] = [
    { path: '/', priority: 1 },
    { path: '/products', priority: 0.9 },
    { path: '/request-a-quote', priority: 0.9 },
    { path: '/about', priority: 0.7 },
    { path: '/supply-process', priority: 0.6 },
    { path: '/gallery', priority: 0.6 },
    { path: '/contact', priority: 0.7 },
    { path: '/privacy-policy', priority: 0.2 },
    { path: '/terms-and-conditions', priority: 0.2 },
    { path: '/image-credits', priority: 0.1 },
  ]
  let products: Awaited<ReturnType<typeof getProducts>> = []
  try {
    products = await getProducts()
  } catch {
    products = []
  }
  return [
    ...staticRoutes.map((r) => ({ url: absoluteUrl(r.path), lastModified: now, priority: r.priority })),
    ...products.map((p) => ({ url: absoluteUrl(`/products/${p.slug}`), lastModified: new Date(p.updatedAt), priority: 0.9 })),
  ]
}
