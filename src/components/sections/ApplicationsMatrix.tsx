import Image from 'next/image'
import Link from 'next/link'

import { Reveal } from '@/components/ui/Reveal'
import { APPLICATIONS } from '@/lib/applications'
import type { ImageData } from '@/lib/media'

type Props = {
  products: { slug: string; title: string }[]
  image: ImageData | null
}

export function ApplicationsMatrix({ products, image }: Props) {
  return (
    <section className="bg-ivory py-24 md:py-32">
      <div className="container-gf">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow">Product Applications</p>
            <h2 className="mt-3 text-heading">Where our products are put to work.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-charcoal/80">
              Each material has its own typical uses. The guide below shows common applications — we confirm
              suitability for your specific requirement during the enquiry.
            </p>
          </Reveal>
          {image && (
            <Reveal className="relative hidden aspect-[16/10] overflow-hidden lg:col-span-5 lg:block" delay={0.1}>
              <Image src={image.src} alt={image.alt} fill sizes="38vw" className="object-cover" style={{ objectPosition: image.focal }} />
            </Reveal>
          )}
        </div>

        {/* Mobile: one row per application with product chips */}
        <ul className="mt-12 border-t border-brown md:hidden">
          {APPLICATIONS.map((a) => (
            <li key={a.name} className="border-b border-line py-5">
              <p className="font-semibold text-charcoal">{a.name}</p>
              <p className="text-sm text-charcoal/75">{a.note}</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Products used for ${a.name}`}>
                {products
                  .filter((p) => (a.products as readonly string[]).includes(p.slug))
                  .map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/products/${p.slug}`}
                        className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white px-3 text-sm font-semibold text-brown ring-1 ring-line"
                      >
                        <span className="size-2 rounded-full bg-gold" aria-hidden />
                        {p.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ul>

        <Reveal className="mt-14 hidden md:block" delay={0.05}>
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Typical applications by product</caption>
            <thead>
              <tr className="border-b-2 border-brown">
                <th scope="col" className="py-4 pr-6 text-[0.72rem] font-bold uppercase tracking-[0.2em] text-brown-soft">
                  Application
                </th>
                {products.map((p) => (
                  <th key={p.slug} scope="col" className="w-[18%] px-3 py-4 text-center">
                    <Link
                      href={`/products/${p.slug}`}
                      className="whitespace-nowrap font-display text-xl font-semibold text-brown underline-offset-4 hover:text-gold-deep hover:underline"
                    >
                      {p.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {APPLICATIONS.map((a) => (
                <tr key={a.name} className="border-b border-line transition-colors hover:bg-white/70">
                  <th scope="row" className="py-5 pr-6 font-normal">
                    <span className="block font-semibold text-charcoal">{a.name}</span>
                    <span className="block text-sm text-charcoal/75">{a.note}</span>
                  </th>
                  {products.map((p) => {
                    const yes = (a.products as readonly string[]).includes(p.slug)
                    return (
                      <td key={p.slug} className="px-3 py-5 text-center">
                        {yes ? (
                          <span className="inline-flex size-6 items-center justify-center rounded-full bg-gold" title="Typical application">
                            <span className="size-2 rounded-full bg-brown" aria-hidden />
                            <span className="sr-only">Typical application</span>
                          </span>
                        ) : (
                          <span className="text-charcoal/30">
                            <span aria-hidden>—</span>
                            <span className="sr-only">Not a typical application</span>
                          </span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        <p className="mt-6 text-sm text-charcoal/75">
          Applications are indicative. We do not make nutritional or performance claims; please discuss your
          specifications with us before ordering.
        </p>
      </div>
    </section>
  )
}
