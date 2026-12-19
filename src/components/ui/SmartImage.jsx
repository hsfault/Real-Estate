import { memo, useState } from 'react'
import media from 'virtual:media'
import { cn } from '../../lib/utils'

const available = new Set(media)
export const hasMedia = (src) => available.has(src)

/** Image that fills its parent. Falls back to a soft brass glow when the file is missing. */
function SmartImage({ src, alt = '', position = '50% 50%', zoom = 1, eager = false, className }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed || !hasMedia(src)) {
    return (
      <div
        className={cn('placeholder-glow absolute inset-0', className)}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
      />
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      width="1200"
      height="1500"
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      draggable="false"
      onError={() => setFailed(true)}
      className={cn('absolute inset-0 h-full w-full object-cover select-none', className)}
      style={{
        objectPosition: position,
        transform: zoom === 1 ? undefined : `scale(${zoom})`,
        transformOrigin: position,
      }}
    />
  )
}
export default memo(SmartImage)
