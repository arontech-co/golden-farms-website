export const GALLERY_CATEGORIES = [
  { label: 'Corn Cultivation', value: 'corn-cultivation' },
  { label: 'Corn Silage', value: 'corn-silage' },
  { label: 'Wheat Straw', value: 'wheat-straw' },
  { label: 'Paddy Straw', value: 'paddy-straw' },
  { label: 'Harvesting', value: 'harvesting' },
  { label: 'Farm Activities', value: 'farm-activities' },
  { label: 'Storage', value: 'storage' },
  { label: 'Transportation', value: 'transportation' },
] as const

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]['value']

export const galleryCategoryLabel = (value: string) =>
  GALLERY_CATEGORIES.find((c) => c.value === value)?.label ?? value
