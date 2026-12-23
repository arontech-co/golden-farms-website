import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Props = {
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  className?: string
  as?: 'h2' | 'h1'
}

export function SectionHeading({ eyebrow, title, intro, align = 'left', tone = 'dark', className, as = 'h2' }: Props) {
  const Tag = as
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag className={cn('mt-3 text-heading', tone === 'light' && 'text-ivory')}>{title}</Tag>
      {intro && (
        <p className={cn('mt-5 text-lg leading-relaxed', tone === 'light' ? 'text-ivory/80' : 'text-charcoal/80')}>
          {intro}
        </p>
      )}
    </div>
  )
}
