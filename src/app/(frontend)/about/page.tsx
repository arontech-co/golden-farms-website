import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'
import Image from 'next/image'

import { CtaBand } from '@/components/sections/CtaBand'
import { PageHero } from '@/components/sections/PageHero'
import { ProcessTimeline } from '@/components/sections/ProcessTimeline'
import { WhyChoose } from '@/components/sections/WhyChoose'
import { ArrowLink } from '@/components/ui/Button'
import { WheatMark } from '@/components/ui/Icons'
import { Reveal } from '@/components/ui/Reveal'
import { toImage } from '@/lib/media'
import { getPageImages, getProducts, getSiteSettings } from '@/lib/payload'
import { BRAND } from '@/lib/site'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'About Us',
  description:
    'Golden Farms is an agricultural products supplier established in 2024, serving farms, livestock businesses and agricultural buyers in India.',
  path: '/about',
})

export default async function AboutPage() {
  const [settings, images, products] = await Promise.all([
    getSiteSettings(),
    getPageImages(),
    getProducts(),
  ])
  const story = toImage(images.aboutStory)
  const tagline = settings.tagline || BRAND.tagline
  const year = settings.establishedYear ?? BRAND.established

  return (
    <>
      <PageHero
        eyebrow="About Golden Farms"
        title="Growing stronger connections through agriculture."
        intro={`An agricultural products supply company, established in ${year}.`}
        crumbs={[{ name: 'About Us', href: '/about' }]}
        image={toImage(images.aboutHero)}
      />

      <section className="bg-ivory py-20 md:py-28">
        <div className="container-gf grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow">Who we are</p>
            <h2 className="mt-3 text-heading">A supplier built around agricultural products.</h2>
            <div className="prose-gf mt-7 text-[1.08rem] leading-relaxed text-charcoal/85">
              <p>
                Golden Farms was established in {year} to source and supply agricultural products to
                business customers. Our range is deliberately focused on{' '}
                {products.length > 0
                  ? products
                      .map((p) => p.title.toLowerCase())
                      .join(', ')
                      .replace(/, ([^,]*)$/, ' and $1')
                  : 'corn silage, wheat straw and paddy straw'}{' '}
                — materials that dairy farms, livestock operations and agricultural buyers rely on.
              </p>
              <p>
                We work with buyers on what they actually need: the product, the quantity, the
                delivery location and any specifications that matter to them. Those conversations
                shape every quotation we send.
              </p>
              <p>
                Our name and emblem — a farmer at work under a rising sun, framed by wheat — reflect
                where our products come from and the long view we take: {tagline.toLowerCase()}.
              </p>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <div className="flex flex-col items-center border border-line bg-white p-10 text-center">
              <Image
                src={BRAND.emblem}
                alt="Golden Farms emblem"
                width={220}
                height={220}
                className="rounded-full"
              />
              <WheatMark className="mt-8 size-7 text-gold" />
              <p className="mt-3 font-display text-[1.9rem] font-semibold leading-tight text-brown">
                {tagline}
              </p>
              <p className="mt-3 text-sm font-semibold uppercase tracking-[0.22em] text-gold-deep">
                Est. {year}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {story && (
        <section
          className="relative h-[55vh] min-h-80 bg-charcoal"
          aria-label="Agricultural landscape"
        >
          <Image
            src={story.src}
            alt={story.alt}
            fill
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: story.focal }}
          />
        </section>
      )}

      <section className="bg-ivory py-20 md:py-28">
        <div className="container-gf grid gap-10 md:grid-cols-3">
          {[
            {
              title: 'What we supply',
              text: 'Corn silage for livestock feeding, and wheat straw and paddy straw for roughage, bedding, composting and other agricultural uses.',
              href: '/products',
              link: 'View products',
            },
            {
              title: 'Who we work with',
              text: 'Dairy farms, cattle and livestock businesses, and agricultural buyers looking for bulk supply.',
              href: '/request-a-quote',
              link: 'Request a quote',
            },
            {
              title: 'How we work',
              text: 'A clear four-step process: enquiry, requirement assessment, quotation, and coordinated order and delivery.',
              href: '/supply-process',
              link: 'See the process',
            },
          ].map((b, i) => (
            <Reveal key={b.title} delay={i * 0.06} className="border-t-2 border-gold pt-6">
              <h3 className="text-[1.8rem] leading-tight">{b.title}</h3>
              <p className="mt-3 leading-relaxed text-charcoal/80">{b.text}</p>
              <ArrowLink href={b.href} className="mt-6">
                {b.link}
              </ArrowLink>
            </Reveal>
          ))}
        </div>
      </section>

      <WhyChoose />
      <ProcessTimeline />
      <CtaBand whatsapp={settings.whatsapp} />
    </>
  )
}
