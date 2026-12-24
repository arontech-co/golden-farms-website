/* eslint-disable @next/next/no-img-element */
import { brandAsset } from '@/lib/brand-assets'

export function AdminIcon() {
  return <img src={brandAsset('/brand/icon-64.png')} alt="Golden Farms" width={28} height={28} />
}
