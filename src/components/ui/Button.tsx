import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Variant = 'gold' | 'brown' | 'outline-light' | 'outline-dark' | 'ivory'

const base =
  'group/btn inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-[2px] px-6 text-[0.8rem] font-bold uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-200 ease-[var(--ease-out)] active:translate-y-px disabled:pointer-events-none disabled:opacity-60'

const variants: Record<Variant, string> = {
  gold: 'bg-gold text-charcoal hover:bg-soft-gold',
  brown: 'bg-brown text-ivory hover:bg-charcoal',
  ivory: 'bg-ivory text-brown hover:bg-white',
  'outline-light': 'border border-ivory/55 text-ivory hover:border-soft-gold hover:text-soft-gold',
  'outline-dark': 'border border-brown/40 text-brown hover:border-brown hover:bg-brown hover:text-ivory',
}

export const buttonClass = (variant: Variant = 'gold', className?: string) =>
  cn(base, variants[variant], className)

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, 'className'> & {
  variant?: Variant
  className?: string
  icon?: ReactNode
}

export function ButtonLink({ variant = 'gold', className, icon, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
      {icon}
    </Link>
  )
}

type ExternalButtonProps = ComponentProps<'a'> & { variant?: Variant; icon?: ReactNode }

export function ExternalButton({ variant = 'gold', className, icon, children, ...props }: ExternalButtonProps) {
  return (
    <a className={buttonClass(variant, className)} target="_blank" rel="noopener noreferrer" {...props}>
      {icon}
      {children}
    </a>
  )
}

/** Quiet text link with an arrow that nudges on hover. */
export function ArrowLink({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, 'className'> & { className?: string }) {
  return (
    <Link
      className={cn(
        'group/arrow inline-flex items-center gap-2 whitespace-nowrap text-[0.8rem] font-bold uppercase tracking-[0.16em] text-brown underline decoration-gold decoration-2 underline-offset-[6px] transition-colors hover:text-gold-deep',
        className,
      )}
      {...props}
    >
      {children}
      <span aria-hidden className="transition-transform duration-200 ease-[var(--ease-out)] group-hover/arrow:translate-x-1">
        →
      </span>
    </Link>
  )
}
