import { ButtonLink, ExternalButton } from '@/components/ui/Button'
import { WhatsAppIcon } from '@/components/ui/Icons'
import { Reveal } from '@/components/ui/Reveal'
import { whatsappLink } from '@/lib/whatsapp'

type Props = {
  whatsapp?: string | null
  whatsappMessage?: string
  title?: string
  text?: string
  quoteHref?: string
}

export function CtaBand({
  whatsapp,
  whatsappMessage,
  title = 'Looking for Reliable Agricultural Product Supply?',
  text = 'Tell us your requirements. Our team will help you discuss product specifications, quantities and supply arrangements.',
  quoteHref = '/request-a-quote',
}: Props) {
  const wa = whatsappLink(whatsapp, whatsappMessage)
  return (
    <section className="on-dark relative isolate overflow-hidden bg-brown">
      {/* Concentric rings echo the circular emblem */}
      <div aria-hidden className="pointer-events-none absolute -right-40 top-1/2 -z-10 size-[44rem] -translate-y-1/2 rounded-full border border-gold/20" />
      <div aria-hidden className="pointer-events-none absolute -right-24 top-1/2 -z-10 size-[32rem] -translate-y-1/2 rounded-full border border-gold/25" />
      <div aria-hidden className="pointer-events-none absolute -right-8 top-1/2 -z-10 size-[20rem] -translate-y-1/2 rounded-full bg-gold/10" />
      <div className="container-gf py-20 md:py-28">
        <Reveal className="max-w-3xl">
          <h2 className="text-display-s text-ivory">{title}</h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/80">{text}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={quoteHref} variant="gold">
              Request a Quote
            </ButtonLink>
            {wa && (
              <ExternalButton href={wa} variant="outline-light" icon={<WhatsAppIcon className="size-5" />}>
                WhatsApp Us
              </ExternalButton>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
