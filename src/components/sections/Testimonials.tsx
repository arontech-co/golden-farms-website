import { Reveal } from '@/components/ui/Reveal'
import type { Testimonial } from '@/payload-types'

/** Renders only when genuine, published testimonials exist in the CMS. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="container-gf">
        <p className="eyebrow">Customer Feedback</p>
        <h2 className="mt-3 text-heading">What our customers say.</h2>
        <ul className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <Reveal as="li" key={t.id} delay={i * 0.06} className="border-t-2 border-gold pt-8">
              <blockquote className="font-display text-[1.5rem] font-medium leading-snug text-brown">“{t.feedback}”</blockquote>
              <p className="mt-6 font-semibold text-charcoal">{t.customerName}</p>
              {t.company && <p className="text-sm text-charcoal/70">{t.company}</p>}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
