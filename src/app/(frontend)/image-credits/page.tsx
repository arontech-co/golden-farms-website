import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'

import { LegalPage } from '@/components/sections/LegalPage'
import { toImage } from '@/lib/media'
import { getCreditedMedia, getPageImages } from '@/lib/payload'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Image Credits',
  description: 'Credits and licences for the photographs used on the Golden Farms website.',
  path: '/image-credits',
})

export default async function ImageCreditsPage() {
  const [media, images] = await Promise.all([getCreditedMedia(), getPageImages()])
  return (
    <LegalPage
      title="Image Credits"
      href="/image-credits"
      updated="22 December 2026"
      image={toImage(images.legalHero)}
    >
      <p>
        Some photographs on this website are used under open licences from Wikimedia Commons. We are
        grateful to the photographers listed below. Photographs not listed here belong to Golden
        Farms.
      </p>
      {media.length > 0 ? (
        <ul>
          {media.map((m) => (
            <li key={m.id}>
              <span className="font-semibold text-brown">{m.alt}</span> — {m.credit}
              {m.license ? `, ${m.license}` : ''}
              {m.sourceUrl ? (
                <>
                  {' '}
                  (
                  <a href={m.sourceUrl} target="_blank" rel="noopener noreferrer">
                    source
                  </a>
                  )
                </>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p>All photographs on this website belong to Golden Farms.</p>
      )}
    </LegalPage>
  )
}
