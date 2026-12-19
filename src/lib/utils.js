export const cn = (...parts) => parts.filter(Boolean).join(' ')
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export const pad = (n, size = 2) => String(n).padStart(size, '0')
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
export const nextFrames = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
export const millions = (value) => (value / 1e6).toFixed(1).replace(/\.0$/, '')

export const shapeClass = {
  arch: 'shape-arch',
  pill: 'shape-pill',
  oval: 'shape-oval',
  corner: 'shape-corner',
  'corner-alt': 'shape-corner-alt',
  none: '',
}
