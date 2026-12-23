import type { GalleryEntry } from '@/components/gallery/GalleryGrid'
import type { Gallery } from '@/payload-types'

import { galleryCategoryLabel } from './gallery-categories'
import { toImage } from './media'

export function toGalleryEntries(docs: Gallery[]): GalleryEntry[] {
  return docs.flatMap((d) => {
    const image = toImage(d.image, d.title)
    if (!image) return []
    const credit = typeof d.image === 'object' ? d.image?.credit : null
    return [
      {
        id: d.id,
        title: d.title,
        description: d.description,
        category: d.category,
        categoryLabel: galleryCategoryLabel(d.category),
        image,
        credit,
      },
    ]
  })
}
