'use client'

import { usePathname } from 'next/navigation'

import { WhatsAppIcon } from '@/components/ui/Icons'
import { DEFAULT_WHATSAPP_MESSAGE, productWhatsAppMessage, whatsappLink } from '@/lib/whatsapp'

type Props = {
  number: string
  products: { slug: string; title: string }[]
}

/** Floating WhatsApp button. On product pages the pre-filled message names that product. */
export function WhatsAppFloat({ number, products }: Props) {
  const pathname = usePathname()
  const product = products.find((p) => pathname === `/products/${p.slug}`)
  const href = whatsappLink(
    number,
    product ? productWhatsAppMessage(product.title) : DEFAULT_WHATSAPP_MESSAGE,
  )
  if (!href) return null

  return (
    <aside aria-label="Quick contact">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          product ? `Chat on WhatsApp about ${product.title}` : 'Chat with Golden Farms on WhatsApp'
        }
        className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 flex items-center gap-3 rounded-full bg-whatsapp p-3.5 text-white shadow-[0_10px_30px_-8px_rgba(31,122,77,0.6)] transition-transform duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 sm:right-6"
      >
        <WhatsAppIcon className="size-7" />
        <span className="hidden pr-2 text-sm font-bold sm:inline">WhatsApp</span>
      </a>
    </aside>
  )
}
