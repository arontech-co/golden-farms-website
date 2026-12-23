import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <section className="on-dark flex min-h-[80vh] items-center bg-charcoal pb-20 pt-40 text-ivory">
      <div className="container-gf max-w-3xl">
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-3 text-display-s text-ivory">This field hasn’t been planted yet.</h1>
        <p className="mt-6 max-w-xl text-lg text-ivory/80">
          The page you are looking for may have moved. Try our products or get in touch.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/products" variant="gold">
            View Products
          </ButtonLink>
          <ButtonLink href="/" variant="outline-light">
            Back to Home
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
