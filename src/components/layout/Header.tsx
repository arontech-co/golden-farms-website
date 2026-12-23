'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown, Menu, Phone, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { buttonClass } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { cn } from '@/lib/cn'
import type { ContactPerson } from '@/lib/contact'
import type { ImageData } from '@/lib/media'
import { NAV_LINKS } from '@/lib/site'

export type NavProduct = {
  slug: string
  title: string
  categoryLabel?: string | null
  shortDescription: string
  image: ImageData | null
}

type Props = {
  products: NavProduct[]
  /** Contact people from Site Settings; the first is shown in the desktop bar. */
  contacts: ContactPerson[]
}

export function Header({ products, contacts }: Props) {
  const primary = contacts[0]
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const megaId = useId()
  const megaRef = useRef<HTMLDivElement>(null)
  const megaButtonRef = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hoverOpenedAt = useRef(0)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on navigation (adjusting state during render when the route changes).
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMobileOpen(false)
    setMegaOpen(false)
  }

  // Lock page scroll behind the mobile menu.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (megaOpen) {
        setMegaOpen(false)
        megaButtonRef.current?.focus()
      }
      setMobileOpen(false)
    },
    [megaOpen],
  )

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onKeyDown])

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setMegaOpen((open) => {
      if (!open) hoverOpenedAt.current = Date.now()
      return true
    })
  }
  // A mouse click that lands right after hover opened the menu should not immediately close it.
  const toggleMega = () => {
    if (Date.now() - hoverOpenedAt.current < 600) return setMegaOpen(true)
    setMegaOpen((v) => !v)
  }
  const scheduleCloseMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setMegaOpen(false), 140)
  }

  const solid = scrolled || megaOpen
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded bg-brown px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-300 ease-[var(--ease-out)]',
          solid
            ? 'bg-ivory/95 py-2 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md'
            : 'bg-gradient-to-b from-charcoal/55 to-transparent py-4',
        )}
      >
        <div className="container-gf flex items-center justify-between gap-6">
          <Logo tone={solid ? 'dark' : 'light'} size={solid ? 'sm' : 'md'} priority />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((link) =>
                link.href === '/products' && products.length > 0 ? (
                  <li key={link.href} onMouseEnter={openMega} onMouseLeave={scheduleCloseMega} className="relative">
                    <div className="flex items-center">
                      <Link
                        href={link.href}
                        aria-current={isActive(link.href) ? 'page' : undefined}
                        className={navLinkClass(solid, isActive(link.href))}
                      >
                        {link.label}
                      </Link>
                      <button
                        ref={megaButtonRef}
                        type="button"
                        aria-expanded={megaOpen}
                        aria-controls={megaId}
                        aria-label="Show products menu"
                        onClick={toggleMega}
                        className={cn(
                          '-ml-2 flex size-8 items-center justify-center rounded-full transition-colors',
                          solid ? 'text-brown hover:bg-ivory-deep' : 'text-ivory hover:bg-white/10',
                        )}
                      >
                        <ChevronDown
                          className={cn('size-4 transition-transform duration-200', megaOpen && 'rotate-180')}
                        />
                      </button>
                    </div>
                  </li>
                ) : (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? 'page' : undefined}
                      className={navLinkClass(solid, isActive(link.href))}
                    >
                      {link.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            {primary ? (
              <a
                href={primary.href}
                aria-label={`Call ${primary.name} on ${primary.phone}`}
                className={cn(
                  'hidden items-center gap-2 text-sm font-semibold xl:flex',
                  solid ? 'text-brown' : 'text-ivory',
                )}
              >
                <Phone className="size-4" aria-hidden />
                {primary.phone}
              </a>
            ) : null}
            <Link href="/request-a-quote" className={buttonClass('gold', 'hidden min-h-11 px-5 sm:inline-flex')}>
              Get a Quote
            </Link>
            <button
              type="button"
              className={cn(
                'flex size-11 items-center justify-center rounded-full lg:hidden',
                solid ? 'text-brown' : 'text-ivory',
              )}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>

        {/* Products mega menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              id={megaId}
              ref={megaRef}
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full hidden border-t border-line bg-ivory shadow-[0_24px_48px_-24px_rgba(48,36,25,0.35)] lg:block"
            >
              <div className="container-gf grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-10 py-8">
                <div className="flex flex-col justify-between border-r border-line pr-8">
                  <div>
                    <p className="eyebrow">Our products</p>
                    <p className="mt-3 font-display text-2xl font-semibold leading-tight text-brown">
                      Natural agricultural materials for livestock, farming and commercial use.
                    </p>
                  </div>
                  <Link
                    href="/products"
                    className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-brown underline decoration-gold decoration-2 underline-offset-[6px]"
                  >
                    View all products →
                  </Link>
                </div>
                <ul className="grid grid-cols-3 gap-6">
                  {products.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/products/${p.slug}`} className="group block">
                        <div className="relative aspect-[4/3] overflow-hidden bg-ivory-deep">
                          {p.image && (
                            <Image
                              src={p.image.src}
                              alt=""
                              fill
                              sizes="22vw"
                              className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]"
                              style={{ objectPosition: p.image.focal }}
                            />
                          )}
                        </div>
                        {p.categoryLabel && <p className="eyebrow mt-4 text-[0.65rem]">{p.categoryLabel}</p>}
                        <p className="mt-1 font-display text-2xl font-semibold text-brown group-hover:text-gold-deep">
                          {p.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-sm text-charcoal/75">{p.shortDescription}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: '6%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: '6%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-ivory lg:hidden"
          >
            <div className="container-gf flex items-center justify-between py-3">
              <Logo tone="dark" size="sm" />
              <button
                type="button"
                className="flex size-11 items-center justify-center rounded-full text-brown"
                aria-label="Close menu"
                autoFocus
                onClick={() => setMobileOpen(false)}
              >
                <X className="size-6" />
              </button>
            </div>
            <nav aria-label="Mobile" className="container-gf flex-1 pb-10 pt-4">
              <ul className="border-t border-line">
                {NAV_LINKS.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.04, duration: 0.35 }}
                    className="border-b border-line"
                  >
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? 'page' : undefined}
                      className="flex items-center justify-between py-4 font-display text-[1.9rem] font-semibold text-brown"
                    >
                      {link.label}
                      <span aria-hidden className="text-base text-gold-deep">
                        →
                      </span>
                    </Link>
                    {link.href === '/products' && products.length > 0 && (
                      <ul className="-mt-1 grid gap-2 pb-4">
                        {products.map((p) => (
                          <li key={p.slug}>
                            <Link
                              href={`/products/${p.slug}`}
                              className="flex items-center gap-3 py-1 text-[0.95rem] font-semibold text-charcoal"
                            >
                              {p.image && (
                                <span className="relative size-11 shrink-0 overflow-hidden rounded-full">
                                  <Image src={p.image.src} alt="" fill sizes="44px" className="object-cover" />
                                </span>
                              )}
                              {p.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 grid gap-3">
                <Link href="/request-a-quote" className={buttonClass('gold', 'w-full')}>
                  Get a Quote
                </Link>
                {contacts.map((c) => (
                  <a
                    key={c.href}
                    href={c.href}
                    aria-label={`Call ${c.name} on ${c.phone}`}
                    className={buttonClass('outline-dark', 'w-full')}
                  >
                    <Phone className="size-4" aria-hidden /> Call {c.name}
                  </a>
                ))}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function navLinkClass(solid: boolean, active: boolean) {
  return cn(
    'relative inline-flex min-h-11 items-center whitespace-nowrap px-3 text-[0.82rem] font-semibold tracking-[0.04em] transition-colors',
    "after:absolute after:inset-x-3 after:bottom-2 after:h-[2px] after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100",
    active && 'after:scale-x-100',
    solid ? 'text-brown hover:text-gold-deep' : 'text-ivory hover:text-soft-gold',
  )
}
