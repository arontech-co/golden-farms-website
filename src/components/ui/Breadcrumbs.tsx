import Link from 'next/link'

import { JsonLd } from '@/components/ui/JsonLd'
import { breadcrumbSchema } from '@/lib/schema'
import { cn } from '@/lib/cn'

export type Crumb = { name: string; href: string }

export function Breadcrumbs({ items, tone = 'light' }: { items: Crumb[]; tone?: 'light' | 'dark' }) {
  const all = [{ name: 'Home', href: '/' }, ...items]
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol
          className={cn(
            'flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] font-semibold uppercase tracking-[0.18em]',
            tone === 'light' ? 'text-ivory/75' : 'text-brown-soft',
          )}
        >
          {all.map((c, i) => {
            const last = i === all.length - 1
            return (
              <li key={c.href} className="flex items-center gap-2 whitespace-nowrap">
                {last ? (
                  <span aria-current="page" className={tone === 'light' ? 'text-soft-gold' : 'text-gold-deep'}>
                    {c.name}
                  </span>
                ) : (
                  <>
                    <Link href={c.href} className="underline-offset-4 hover:underline">
                      {c.name}
                    </Link>
                    <span aria-hidden>/</span>
                  </>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(all)} />
    </>
  )
}
