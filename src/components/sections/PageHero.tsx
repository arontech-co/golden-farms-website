import Image from 'next/image'
import type { ReactNode } from 'react'

import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs'
import type { ImageData } from '@/lib/media'
import { cn } from '@/lib/cn'

type Props = {
  eyebrow?: string
  title: string
  intro?: ReactNode
  crumbs: Crumb[]
  image?: ImageData | null
  children?: ReactNode
  compact?: boolean
}

/** Dark photographic page header. The site header floats transparently over it. */
export function PageHero({ eyebrow, title, intro, crumbs, image, children, compact }: Props) {
  return (
    <section
      className={cn(
        'on-dark relative isolate flex items-end overflow-hidden bg-charcoal',
        compact ? 'min-h-[22rem] pb-12 pt-36' : 'min-h-[30rem] pb-16 pt-40 md:min-h-[36rem] md:pb-20',
      )}
    >
      {image && (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority
          sizes="100vw"
          quality={70}
          className="-z-20 object-cover"
          style={{ objectPosition: image.focal }}
        />
      )}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(48,36,25,0.55)_0%,rgba(48,36,25,0.35)_40%,rgba(48,36,25,0.92)_100%)]"
      />
      <div className="container-gf">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 max-w-4xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-3 text-display-s text-ivory">{title}</h1>
          {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-ivory/85">{intro}</div>}
          {children}
        </div>
      </div>
    </section>
  )
}
