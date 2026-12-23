import { ArrowLink } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { SUPPLY_STEPS } from '@/lib/process'
import { cn } from '@/lib/cn'

export function ProcessTimeline({ detailed = false, showLink = true }: { detailed?: boolean; showLink?: boolean }) {
  return (
    <section className="on-dark relative overflow-hidden bg-charcoal py-24 text-ivory md:py-32">
      <div className="container-gf">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Our Supply Process</p>
            <h2 className="mt-3 text-heading text-ivory">From first enquiry to agreed delivery.</h2>
          </Reveal>
          {showLink && (
            <Reveal delay={0.1}>
              <ArrowLink href="/supply-process" className="text-soft-gold decoration-gold hover:text-ivory">
                How supply works
              </ArrowLink>
            </Reveal>
          )}
        </div>

        <ol className="relative mt-16 grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Connecting rule on large screens */}
          <div aria-hidden className="absolute left-0 right-0 top-[2.1rem] hidden h-px bg-gradient-to-r from-gold via-gold/60 to-gold/10 lg:block" />
          {SUPPLY_STEPS.map((s, i) => (
            <Reveal as="li" key={s.number} delay={i * 0.1} className="relative">
              <div className="flex items-center gap-4">
                <span className="relative z-10 flex size-[4.25rem] shrink-0 items-center justify-center rounded-full border border-gold bg-charcoal font-display text-[1.75rem] font-semibold text-gold">
                  {s.number}
                </span>
                <span aria-hidden className="h-px flex-1 bg-gold/40 lg:hidden" />
              </div>
              <h3 className={cn('mt-7 font-sans text-[0.8rem] font-bold uppercase tracking-[0.22em] text-soft-gold')}>
                {s.title}
              </h3>
              <p className="mt-3 font-display text-[1.6rem] font-semibold leading-snug text-ivory">{s.text}</p>
              {detailed && <p className="mt-4 leading-relaxed text-ivory/70">{s.detail}</p>}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
