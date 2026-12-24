'use client'

import './(frontend)/globals.css'
import { brandAsset } from '@/lib/brand-assets'

/** Last-resort error page, used when the site layout itself cannot render. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-IN">
      <body className="bg-ivory font-sans text-charcoal">
        <title>Temporarily unavailable | Golden Farms</title>
        <main className="container-gf flex min-h-screen max-w-2xl flex-col justify-center py-24">
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image is unavailable outside the app shell */}
          <img src={brandAsset('/brand/icon-192.png')} alt="Golden Farms" width={96} height={96} className="rounded-full" />
          <h1 className="mt-10 text-display-s">We will be right back.</h1>
          <p className="mt-6 text-lg leading-relaxed text-charcoal/80">
            The Golden Farms website is temporarily unavailable. Please try again in a few minutes.
          </p>
          <div className="mt-10">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex min-h-12 items-center justify-center rounded-[2px] bg-gold px-6 text-[0.8rem] font-bold uppercase tracking-[0.16em] text-charcoal hover:bg-soft-gold"
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
