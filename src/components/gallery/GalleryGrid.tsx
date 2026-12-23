'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/cn'
import type { ImageData } from '@/lib/media'

export type GalleryEntry = {
  id: number
  title: string
  description?: string | null
  category: string
  categoryLabel: string
  image: ImageData
  credit?: string | null
}

type Props = {
  items: GalleryEntry[]
  categories?: { value: string; label: string }[]
  showFilters?: boolean
}

export function GalleryGrid({ items, categories = [], showFilters = true }: Props) {
  const [filter, setFilter] = useState<string>('all')
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const lastTrigger = useRef<HTMLButtonElement | null>(null)

  const visible = useMemo(
    () => (filter === 'all' ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  )
  const usedCategories = categories.filter((c) => items.some((i) => i.category === c.value))

  const open = (index: number, trigger: HTMLButtonElement) => {
    lastTrigger.current = trigger
    setOpenIndex(index)
  }
  const close = useCallback(() => setOpenIndex(null), [])
  const step = useCallback(
    (dir: 1 | -1) =>
      setOpenIndex((i) => (i === null ? i : (i + dir + visible.length) % visible.length)),
    [visible.length],
  )

  // Sync React state with the native <dialog> (gives us focus trapping, Esc and inert background for free).
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (openIndex !== null && !dialog.open) dialog.showModal()
    if (openIndex === null && dialog.open) dialog.close()
    if (openIndex === null) lastTrigger.current?.focus()
  }, [openIndex])

  useEffect(() => {
    if (openIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openIndex, step])

  const current = openIndex !== null ? visible[openIndex] : null

  return (
    <div>
      {showFilters && usedCategories.length > 1 && (
        <div
          role="group"
          aria-label="Filter gallery by category"
          className="mb-10 flex flex-wrap gap-2"
        >
          {[{ value: 'all', label: 'All' }, ...usedCategories].map((c) => (
            <button
              key={c.value}
              type="button"
              aria-pressed={filter === c.value}
              onClick={() => setFilter(c.value)}
              className={cn(
                'min-h-10 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors',
                filter === c.value
                  ? 'border-brown bg-brown text-ivory'
                  : 'border-line bg-white text-brown hover:border-brown',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} photographs
      </p>

      <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {visible.map((item, index) => (
          <li key={item.id} className="mb-5 break-inside-avoid">
            <button
              type="button"
              onClick={(e) => open(index, e.currentTarget)}
              className="group relative block w-full overflow-hidden bg-ivory-deep text-left"
            >
              <Image
                src={item.image.src}
                alt={item.image.alt}
                width={item.image.width}
                height={item.image.height}
                sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw"
                className="h-auto w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]"
              />
              <span className="absolute inset-x-0 bottom-0 flex flex-col bg-gradient-to-t from-charcoal/90 to-transparent p-5 pt-12 transition-opacity duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100">
                <span className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-soft-gold">
                  {item.categoryLabel}
                </span>
                <span className="mt-1 font-display text-xl font-semibold text-ivory">
                  {item.title}
                </span>
                <span className="sr-only"> (open larger view)</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={close}
        onClick={(e) => {
          if (e.target === dialogRef.current) close()
        }}
        aria-label={current ? current.title : 'Photograph'}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-charcoal p-0 text-ivory backdrop:bg-charcoal/80"
      >
        {current && (
          <div className="on-dark flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <p className="text-sm text-ivory/70">
                {(openIndex ?? 0) + 1} / {visible.length}
              </p>
              <button
                type="button"
                onClick={close}
                className="flex size-11 items-center justify-center rounded-full hover:bg-white/10"
                aria-label="Close"
                autoFocus
              >
                <X className="size-6" />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={current.image.src}
                    alt={current.image.alt}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </motion.div>
              </AnimatePresence>
              {visible.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="absolute left-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/70 hover:bg-charcoal sm:left-4"
                    aria-label="Previous photograph"
                  >
                    <ChevronLeft className="size-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="absolute right-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/70 hover:bg-charcoal sm:right-4"
                    aria-label="Next photograph"
                  >
                    <ChevronRight className="size-6" />
                  </button>
                </>
              )}
            </div>
            <div className="px-4 py-5 text-center sm:px-6">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-soft-gold">
                {current.categoryLabel}
              </p>
              <p className="mt-1 font-display text-2xl font-semibold">{current.title}</p>
              {current.description && (
                <p className="mx-auto mt-1 max-w-2xl text-sm text-ivory/75">
                  {current.description}
                </p>
              )}
              {current.credit && (
                <p className="mt-2 text-xs text-ivory/55">Photo: {current.credit}</p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
