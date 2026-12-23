import { Handshake, PackageCheck, SlidersHorizontal, Wheat } from 'lucide-react'

import { Reveal } from '@/components/ui/Reveal'

const POINTS = [
  {
    icon: Wheat,
    title: 'Agricultural Product Focus',
    text: 'We concentrate on three crop-based materials — corn silage, wheat straw and paddy straw — so every conversation stays specific to what you are buying.',
  },
  {
    icon: PackageCheck,
    title: 'Bulk Supply Enquiries',
    text: 'Our enquiry process is built for business buyers. Share your quantity and location, and we will discuss what a supply arrangement could look like.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Flexible Supply Requirements',
    text: 'Quantities, packaging preferences and delivery locations differ from buyer to buyer. We talk through your requirement before quoting.',
  },
  {
    icon: Handshake,
    title: 'Customer-Focused Service',
    text: 'Direct communication by phone, WhatsApp or email, with clear answers on specifications, pricing and supply details.',
  },
]

export function WhyChoose() {
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="container-gf grid gap-14 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow">Why Golden Farms</p>
            <h2 className="mt-3 text-heading">A focused supplier for practical buyers.</h2>
            <p className="mt-5 text-lg leading-relaxed text-charcoal/80">
              We keep our range tight and our communication direct, so buyers know exactly what they are discussing.
            </p>
          </div>
        </Reveal>
        <ul className="grid border-t border-line sm:grid-cols-2 lg:col-span-8">
          {POINTS.map((p, i) => (
            <Reveal
              as="li"
              key={p.title}
              delay={i * 0.06}
              className="border-b border-line py-10 sm:px-8 sm:odd:border-r sm:odd:pl-0 sm:even:pr-0"
            >
              <p.icon className="size-8 text-gold-deep" strokeWidth={1.4} aria-hidden />
              <h3 className="mt-6 text-[1.75rem] leading-tight">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-charcoal/80">{p.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
