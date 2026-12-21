import { useState } from 'react'
import { FaGlobe } from 'react-icons/fa6'
import { PlatformLogo } from '@/components/common/PlatformLogo'
import { ICONS, shortcutIconKind } from './shortcutIconData'

function Img({ src, className }: { src: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <FaGlobe className={className} />
  return <img src={src} alt="" className={className} onError={() => setFailed(true)} draggable={false} />
}

/**
 * `icon` is '' (automatic: the site's official logo, see utils/getFavicon), a key of ICONS, or an image URL.
 * Anything that can't be shown falls back to a symbol, never a broken image.
 */
export function ShortcutIcon({ icon, url, className }: { icon: string; url: string; className?: string }) {
  const kind = shortcutIconKind(icon, url)
  if (kind === 'image') return <Img key={icon} src={icon} className={className} />
  if (kind === 'preset') {
    const Icon = ICONS[icon]
    return <Icon className={className} />
  }
  if (kind === 'logo') return <PlatformLogo url={url} className={className} backing size={64} />
  return <FaGlobe className={className} />
}
