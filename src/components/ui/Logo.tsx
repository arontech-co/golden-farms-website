import Image from 'next/image'
import Link from 'next/link'

import { BRAND } from '@/lib/site'
import { cn } from '@/lib/cn'

type Props = {
  tone?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  priority?: boolean
  src?: string
}

const sizes = { sm: 44, md: 56, lg: 96 }

/** Official circular emblem + wordmark lockup. The emblem asset is never redrawn or distorted. */
export function Logo({
  tone = 'dark',
  size = 'md',
  className,
  priority,
  src = BRAND.emblemSmall,
}: Props) {
  const px = sizes[size]
  return (
    <Link href="/" className={cn('group inline-flex shrink-0 items-center gap-3', className)}>
      <Image
        src={src}
        alt=""
        width={px}
        height={px}
        priority={priority}
        // The small emblem is already sized and sharpened; re-encoding it blurs the fine linework.
        unoptimized={src === BRAND.emblemSmall}
        className="aspect-square shrink-0 rounded-full drop-shadow-[0_2px_6px_rgba(48,36,25,0.25)] transition-transform duration-500 ease-[var(--ease-out)] group-hover:rotate-[8deg]"
        style={{ width: px, height: px }}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-[1.3rem] font-bold tracking-[0.06em] sm:text-[1.45rem]',
            tone === 'light' ? 'text-ivory' : 'text-brown',
          )}
        >
          GOLDEN FARMS
        </span>
        <span
          className={cn(
            'mt-1 hidden text-[0.6rem] font-semibold uppercase tracking-[0.28em] xs:block',
            tone === 'light' ? 'text-soft-gold' : 'text-gold-deep',
          )}
        >
          Est. {BRAND.established}
        </span>
        <span className="sr-only"> (home)</span>
      </span>
    </Link>
  )
}
