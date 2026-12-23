import { Check } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { pageMetadata } from '@/lib/metadata'

import { QuoteForm } from '@/components/forms/QuoteForm'
import { CtaBand } from '@/components/sections/CtaBand'
import { PageHero } from '@/components/sections/PageHero'
import { ButtonLink, ExternalButton } from '@/components/ui/Button'
import { WhatsAppIcon, WheatMark } from '@/components/ui/Icons'
import { JsonLd } from '@/components/ui/JsonLd'
import { Reveal } from '@/components/ui/Reveal'
import { toImage } from '@/lib/media'
import { getProductBySlug, getProducts, getSiteSettings } from '@/lib/payload'
import { faqSchema, productSchema } from '@/lib/schema'
import { productWhatsAppMessage, whatsappLink } from '@/lib/whatsapp'

export const revalidate = 3600
export const dynamicParams = true

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  try {
    const products = await getProducts()
    return products.map((p) => ({ slug: p.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Product not found' }
  const img = toImage(product.featuredImage)
  return pageMetadata({
    title: product.seoTitle || `${product.title} Supplier`,
    description: product.seoDescription || product.shortDescription,
    path: `/products/${product.slug}`,
    image: img ? { url: img.src, width: img.width, height: img.height, alt: img.alt } : undefined,
  })
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params
  const [product, allProducts, settings] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
    getSiteSettings(),
  ])
  if (!product) notFound()

  const hero =
    toImage(product.heroImage, product.title) ?? toImage(product.featuredImage, product.title)
  const featured = toImage(product.featuredImage, product.title)
  const gallery = (product.galleryImages ?? [])
    .map((m) => toImage(m))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))
  const specs = (product.specifications ?? []).filter((s) => s.verified)
  const packaging = (product.packagingOptions ?? []).filter((p) => p.verified)
  const storage = (product.storageNotes ?? []).filter((n) => n.verified)
  const faqs = product.faqs ?? []
  const related = allProducts.filter((p) => p.slug !== product.slug)
  const waMessage = productWhatsAppMessage(product.title)
  const wa = whatsappLink(settings.whatsapp, waMessage)
  const quoteHref = `/request-a-quote?product=${product.slug}`

  return (
    <>
      <PageHero
        eyebrow={product.categoryLabel ?? 'Agricultural Product'}
        title={product.title}
        intro={product.shortDescription}
        crumbs={[
          { name: 'Products', href: '/products' },
          { name: product.title, href: `/products/${product.slug}` },
        ]}
        image={hero}
      >
        <div className="mt-9 flex flex-col gap-3 xs:flex-row">
          <ButtonLink href={quoteHref} variant="gold">
            Request a Quote
          </ButtonLink>
          {wa && (
            <ExternalButton
              href={wa}
              variant="outline-light"
              icon={<WhatsAppIcon className="size-5" />}
            >
              WhatsApp
            </ExternalButton>
          )}
        </div>
      </PageHero>

      {/* Overview + main photograph */}
      <section className="bg-ivory py-20 md:py-28">
        <div className="container-gf grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6 lg:pt-6">
            <p className="eyebrow">Overview</p>
            <h2 className="mt-3 text-heading">About our {product.title.toLowerCase()}</h2>
            <div className="prose-gf mt-7 text-[1.05rem] leading-relaxed text-charcoal/85">
              {(product.fullDescription ?? []).map((p) => (
                <p key={p.id}>{p.paragraph}</p>
              ))}
            </div>
          </Reveal>
          {featured && (
            <Reveal className="lg:col-span-6" delay={0.1}>
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden bg-ivory-deep sm:aspect-[4/3] lg:aspect-[4/5]">
                  <Image
                    src={featured.src}
                    alt={featured.alt}
                    fill
                    sizes="(min-width:1024px) 46vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: featured.focal }}
                  />
                </div>
                <figcaption className="mt-3 text-sm text-charcoal/75">{featured.alt}</figcaption>
              </figure>
            </Reveal>
          )}
        </div>
      </section>

      {/* Key characteristics */}
      {(product.features?.length ?? 0) > 0 && (
        <section className="bg-white py-20 md:py-28">
          <div className="container-gf">
            <Reveal>
              <p className="eyebrow">Key Characteristics</p>
              <h2 className="mt-3 max-w-2xl text-heading">
                What defines {product.title.toLowerCase()}.
              </h2>
            </Reveal>
            <ol className="mt-14 grid gap-x-10 border-t border-line md:grid-cols-2">
              {product.features!.map((f, i) => (
                <Reveal
                  as="li"
                  key={f.id}
                  delay={i * 0.05}
                  className="flex gap-6 border-b border-line py-8"
                >
                  <span className="font-display text-2xl font-semibold text-gold-deep">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-[1.6rem] leading-tight">{f.title}</h3>
                    {f.description && (
                      <p className="mt-2 leading-relaxed text-charcoal/80">{f.description}</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Applications */}
      {(product.applications?.length ?? 0) > 0 && (
        <section className="on-dark bg-charcoal py-20 text-ivory md:py-28">
          <div className="container-gf grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow">Applications</p>
              <h2 className="mt-3 text-heading text-ivory">Typical uses</h2>
              <p className="mt-5 leading-relaxed text-ivory/70">
                Indicative applications only. We confirm suitability for your requirement during the
                enquiry and do not make nutritional or performance claims.
              </p>
            </Reveal>
            <ul className="grid gap-px bg-ivory/10 sm:grid-cols-2 lg:col-span-8">
              {product.applications!.map((a, i) => (
                <Reveal
                  as="li"
                  key={a.id}
                  delay={i * 0.05}
                  className="bg-charcoal p-7 sm:[&:last-child:nth-child(odd)]:col-span-2"
                >
                  <WheatMark className="size-6 text-gold" />
                  <h3 className="mt-4 text-[1.55rem] leading-tight text-ivory">{a.title}</h3>
                  {a.description && (
                    <p className="mt-2 leading-relaxed text-ivory/70">{a.description}</p>
                  )}
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Specifications, packaging, storage */}
      <section className="bg-ivory py-20 md:py-28">
        <div className="container-gf grid gap-12 lg:grid-cols-3">
          <InfoPanel title="Specifications">
            {specs.length > 0 ? (
              <dl className="divide-y divide-line">
                {specs.map((s) => (
                  <div key={s.id} className="flex justify-between gap-4 py-3">
                    <dt className="text-charcoal/70">{s.label}</dt>
                    <dd className="text-right font-semibold text-brown">{s.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>
                Specifications are shared per enquiry, based on the consignment being quoted. Tell
                us the parameters that matter to you and we will discuss them.
              </p>
            )}
          </InfoPanel>
          <InfoPanel title="Available forms & packaging">
            {packaging.length > 0 ? (
              <ul className="space-y-4">
                {packaging.map((p) => (
                  <li key={p.id} className="flex gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-gold-deep" aria-hidden />
                    <span>
                      <span className="font-semibold text-brown">{p.option}</span>
                      {p.details && (
                        <span className="block text-sm text-charcoal/70">{p.details}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                Form and packaging are confirmed at quotation, based on your quantity, transport and
                storage needs. Mention your preferred packaging in the enquiry form.
              </p>
            )}
          </InfoPanel>
          <InfoPanel title="Storage & handling">
            {storage.length > 0 ? (
              <ul className="space-y-4">
                {storage.map((n) => (
                  <li key={n.id} className="flex gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-gold-deep" aria-hidden />
                    <span>{n.note}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                Storage and handling guidance for your order is discussed with you before dispatch.
              </p>
            )}
          </InfoPanel>
        </div>
      </section>

      {gallery.length > 0 && (
        <section
          className="bg-white pb-4 pt-20 md:pt-28"
          aria-label={`${product.title} photographs`}
        >
          <div className="container-gf grid gap-5 sm:grid-cols-2">
            {gallery.slice(0, 2).map((g) => (
              <Reveal key={g.src} className="relative aspect-[3/2] overflow-hidden bg-ivory-deep">
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  sizes="(min-width:640px) 46vw, 100vw"
                  className="object-cover"
                  style={{ objectPosition: g.focal }}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Supply enquiry */}
      <section id="enquire" className="bg-white py-20 md:py-28">
        <div className="container-gf grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <p className="eyebrow">Supply Enquiry</p>
              <h2 className="mt-3 text-heading">Enquire about {product.title.toLowerCase()}.</h2>
              <p className="mt-5 leading-relaxed text-charcoal/80">
                Share your quantity, location and any specifications. We will discuss availability
                and send a quotation with the applicable supply details.
              </p>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-3 font-semibold text-brown underline decoration-gold decoration-2 underline-offset-[6px] hover:text-gold-deep"
                >
                  <WhatsAppIcon className="size-5 text-whatsapp" /> Prefer WhatsApp? Message us
                  directly
                </a>
              )}
            </div>
          </Reveal>
          <div className="lg:col-span-8">
            <QuoteForm defaultProduct={product.slug} whatsapp={settings.whatsapp} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="bg-ivory py-20 md:py-28">
          <div className="container-gf grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">FAQ</p>
              <h2 className="mt-3 text-heading">Common questions</h2>
            </div>
            <div className="border-t border-line lg:col-span-8">
              {faqs.map((f) => (
                <details key={f.id} className="group border-b border-line">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-[1.45rem] font-semibold leading-snug text-brown marker:hidden [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <span
                      aria-hidden
                      className="text-2xl text-gold-deep transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pb-6 pr-10 leading-relaxed text-charcoal/80">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
          <JsonLd data={faqSchema(faqs)} />
        </section>
      )}

      {/* Related products */}
      {related.length > 0 && (
        <section className="bg-white py-20 md:py-28">
          <div className="container-gf">
            <p className="eyebrow">Related Products</p>
            <h2 className="mt-3 text-heading">Also from Golden Farms</h2>
            <ul className="mt-12 grid gap-6 md:grid-cols-2">
              {related.map((r) => {
                const img = toImage(r.featuredImage, r.title)
                return (
                  <li key={r.slug}>
                    <Link
                      href={`/products/${r.slug}`}
                      className="group grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-6"
                    >
                      <div className="relative aspect-square overflow-hidden bg-ivory-deep">
                        {img && (
                          <Image
                            src={img.src}
                            alt={img.alt}
                            fill
                            sizes="(min-width:768px) 20vw, 40vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            style={{ objectPosition: img.focal }}
                          />
                        )}
                      </div>
                      <div>
                        {r.categoryLabel && (
                          <p className="eyebrow text-[0.65rem]">{r.categoryLabel}</p>
                        )}
                        <h3 className="mt-2 text-[1.9rem] leading-tight group-hover:text-gold-deep">
                          {r.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-charcoal/75">{r.shortDescription}</p>
                        <span className="mt-4 inline-block whitespace-nowrap text-[0.75rem] font-bold uppercase tracking-[0.16em] text-brown underline decoration-gold decoration-2 underline-offset-[6px]">
                          Explore {r.title} →
                        </span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}

      <CtaBand
        whatsapp={settings.whatsapp}
        whatsappMessage={waMessage}
        quoteHref={quoteHref}
        title={`Ready to discuss your ${product.title.toLowerCase()} requirement?`}
      />
      <JsonLd data={productSchema(product)} />
    </>
  )
}

function InfoPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal className="border-t-2 border-gold pt-6">
      <h2 className="text-[1.8rem] leading-tight">{title}</h2>
      <div className="mt-4 leading-relaxed text-charcoal/80">{children}</div>
    </Reveal>
  )
}
