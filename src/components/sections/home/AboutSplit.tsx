import Image from 'next/image'

import { ArrowLink } from '@/components/ui/Button'
import { WheatMark } from '@/components/ui/Icons'
import { Reveal } from '@/components/ui/Reveal'
import type { ImageData } from '@/lib/media'

export function AboutSplit({ image, tagline }: { image: ImageData | null; tagline: string }) {
  return (
    <section className="bg-ivory py-24 md:py-32">
      <div className="container-gf grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="relative lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden bg-ivory-deep sm:aspect-[5/4] lg:aspect-[4/5]">
            {image && (
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width:1024px) 46vw, 100vw"
                className="object-cover"
                style={{ objectPosition: image.focal }}
              />
            )}
          </div>
          {/* Offset gold frame */}
          <div aria-hidden className="absolute -bottom-4 -right-4 -z-10 hidden h-full w-full border border-gold sm:block" />
        </Reveal>

        <Reveal className="lg:col-span-6" delay={0.1}>
          <p className="eyebrow">About Golden Farms</p>
          <h2 className="mt-3 text-heading">Growing Stronger Connections Through Agriculture.</h2>
          <div className="prose-gf mt-7 space-y-0 text-[1.05rem] leading-relaxed text-charcoal/85">
            <p>
              Golden Farms is an agricultural products supply company established in 2024. We source and supply
              natural agricultural materials — corn silage, wheat straw and paddy straw — to business customers
              including dairy farms, livestock operations and agricultural buyers.
            </p>
            <p>
              Our focus is straightforward: understand what each buyer needs, discuss specifications and quantities
              openly, and coordinate a supply arrangement that works for their operation.
            </p>
          </div>
          <figure className="mt-10 border-l-2 border-gold pl-6">
            <WheatMark className="size-7 text-gold" />
            <blockquote className="mt-3 font-display text-[1.9rem] font-semibold leading-tight text-brown">
              {tagline}.
            </blockquote>
          </figure>
          <div className="mt-10">
            <ArrowLink href="/about">Discover Golden Farms</ArrowLink>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
