/**
 * Versioned URLs for the brand images in /public (emblem, icons, social image).
 * The files keep their names, so browsers, proxies and the next/image optimizer (which has no
 * invalidation and caches by URL) would keep serving old artwork. Bump this when the artwork changes.
 */
export const BRAND_ASSET_VERSION = '2025'

export const brandAsset = (path: string) => `${path}?v=${BRAND_ASSET_VERSION}`
