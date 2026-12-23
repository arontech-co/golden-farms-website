import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'

import { CtaBand } from '@/components/sections/CtaBand'
import { PageHero } from '@/components/sections/PageHero'
import { Reveal } from '@/components/ui/Reveal'
import { toImage } from '@/lib/media'
import { getPageImages, getSiteSettings } from '@/lib/payload'
import { SUPPLY_STEPS } from '@/lib/process'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Our Supply Process',
  description:
    'How bulk supply works at Golden Farms: share your requirement, discuss specifications and delivery, receive a quotation, then coordinate delivery.',
  path: '/supply-process',
})

const SHARE = [
  'The product — corn silage, wheat straw or paddy straw',
  'Approximate quantity and unit (tonnes, KG or other)',
  'Delivery location (village, town or site)',
  'Preferred packaging or form, if any',
  'Timing and whether supply is one-off or recurring',
  'Any specifications that matter to your operation',
]

export default async function SupplyProcessPage() {
  const [settings, images] = await Promise.all([getSiteSettings(), getPageImages()])
  return (
    <>
      <PageHero
        eyebrow="Our Supply Process"
        title="A clear path from enquiry to delivery."
        intro="Four straightforward steps, so you always know where your requirement stands."
        crumbs={[{ name: 'Supply Process', href: '/supply-process' }]}
        image={toImage(images.processHero)}
      />

      <section className="bg-ivory py-20 md:py-28">
        <div className="container-gf">
          <ol className="relative border-l border-gold/60 pl-8 sm:pl-14 lg:ml-[16.666%]">
            {SUPPLY_STEPS.map((s, i) => (
              <Reveal as="li" key={s.number} delay={i * 0.05} className="relative pb-16 last:pb-0">
                <span className="absolute -left-8 top-0 flex size-14 -translate-x-1/2 items-center justify-center rounded-full border border-gold bg-ivory font-display text-2xl font-semibold text-gold-deep sm:-left-14">
                  {s.number}
                </span>
                <p className="pt-3 text-[0.78rem] font-bold uppercase tracking-[0.22em] text-gold-deep">
                  Step {s.number}
                </p>
                <h2 className="mt-2 text-heading">{s.title}</h2>
                <p className="mt-4 max-w-2xl font-display text-[1.5rem] font-medium leading-snug text-brown">
                  {s.text}
                </p>
                <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-charcoal/80">
                  {s.detail}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="container-gf grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Before you enquire</p>
            <h2 className="mt-3 text-heading">What helps us quote accurately.</h2>
            <p className="mt-5 text-lg leading-relaxed text-charcoal/80">
              You do not need every detail to start. The more you can share, the faster we can
              respond with a useful quotation.
            </p>
          </Reveal>
          <ul className="grid border-t border-line lg:col-span-7">
            {SHARE.map((item, i) => (
              <Reveal
                as="li"
                key={item}
                delay={i * 0.04}
                className="flex items-baseline gap-5 border-b border-line py-5"
              >
                <span className="font-display text-xl font-semibold text-gold-deep">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[1.05rem] text-charcoal">{item}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        whatsapp={settings.whatsapp}
        title="Start with step one."
        text="Send us your requirement — product, quantity and location — and we will take it from there."
      />
    </>
  )
}
