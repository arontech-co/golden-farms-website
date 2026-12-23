import type { ReactNode } from 'react'

import { PageHero } from '@/components/sections/PageHero'
import type { ImageData } from '@/lib/media'

export function LegalPage({
  title,
  href,
  updated,
  image,
  children,
}: {
  title: string
  href: string
  updated: string
  image: ImageData | null
  children: ReactNode
}) {
  return (
    <>
      <PageHero title={title} crumbs={[{ name: title, href }]} image={image} compact intro={`Last updated: ${updated}`} />
      <section className="bg-ivory py-16 md:py-24">
        <div className="container-gf">
          <article className="legal mx-auto max-w-3xl text-[1.05rem] leading-relaxed text-charcoal/85 [&_h2]:mt-12 [&_h2]:text-[2rem] [&_h2]:leading-tight [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:text-brown [&_a]:underline [&_a]:decoration-gold [&_a]:underline-offset-4">
            {children}
          </article>
        </div>
      </section>
    </>
  )
}
