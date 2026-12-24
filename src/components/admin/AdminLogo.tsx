/* eslint-disable @next/next/no-img-element */
import { brandAsset } from '@/lib/brand-assets'

export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <img src={brandAsset('/brand/icon-192.png')} alt="" width={72} height={72} />
      <div style={{ lineHeight: 1.15 }}>
        <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '0.04em' }}>GOLDEN FARMS</div>
        <div style={{ fontSize: 13, opacity: 0.75 }}>Website administration</div>
      </div>
    </div>
  )
}
