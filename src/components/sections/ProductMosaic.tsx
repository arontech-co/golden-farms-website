import Image from 'next/image'
import Link from 'next/link'

import { Reveal } from '@/components/ui/Reveal'
import type { ImageData } from '@/lib/media'
import { cn } from '@/lib/cn'

export type ProductTile = {
  slug: string
  title: string
  categoryLabel?: string | null
  shortDescription: string
  image: ImageData | null
}

/**
 * Asymmetric editorial mosaic: the first product is a tall feature, the rest stack beside it.
 * Each tile is one large link so the whole image is clickable.
 */
export function ProductMosaic({ products, headingLevel = 'h3' }: { products: ProductTile[]; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel
  return (
    <ul className="grid gap-5 lg:grid-cols-12 lg:grid-rows-2 lg:gap-6">
      {products.map((p, i) => {
        const feature = i === 0
        return (
          <Reveal
            as="li"
            key={p.slug}
            delay={i * 0.08}
            className={cn(
              feature ? 'lg:col-span-7 lg:row-span-2' : 'lg:col-span-5',
              products.length === 1 && 'lg:col-span-12',
            )}
          >
            <Link
              href={`/products/${p.slug}`}
              className={cn(
                'on-dark group relative isolate flex h-full flex-col justify-end overflow-hidden bg-charcoal',
                feature ? 'min-h-[30rem] lg:min-h-[44rem]' : 'min-h-[24rem] lg:min-h-0',
              )}
            >
              {p.image && (
                <Image
                  src={p.image.src}
                  alt={p.image.alt}
                  fill
                  sizes={feature ? '(min-width:1024px) 58vw, 100vw' : '(min-width:1024px) 42vw, 100vw'}
                  className="-z-20 object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.05]"
                  style={{ objectPosition: p.image.focal }}
                />
              )}
              <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal via-charcoal/55 to-charcoal/0 transition-opacity duration-500 group-hover:opacity-95"
              />
              <div className="flex items-start justify-between gap-6 p-6 sm:p-8 lg:p-10">
                <div className="max-w-xl">
                  <p className="flex items-center gap-3 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-soft-gold">
                    <span className="font-display text-base tracking-normal text-gold">{String(i + 1).padStart(2, '0')}</span>
                    <span className="h-px w-8 bg-gold/70" aria-hidden />
                    {p.categoryLabel}
                  </p>
                  <Heading className={cn('mt-4 text-ivory', feature ? 'text-display-s' : 'text-heading')}>{p.title}</Heading>
                  <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-ivory/80">{p.shortDescription}</p>
                  <span className="mt-6 inline-flex items-center gap-2 whitespace-nowrap border-b-2 border-gold pb-1 text-[0.78rem] font-bold uppercase tracking-[0.16em] text-ivory transition-colors group-hover:text-soft-gold">
                    Explore {p.title}
                    <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        )
      })}
    </ul>
  )
}
