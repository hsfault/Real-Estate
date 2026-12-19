import { ReactLenis } from 'lenis/react'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'

const options = { lerp: 0.1, smoothWheel: true, syncTouch: false }

export default function SmoothScroll({ children }) {
  const reduced = useReducedMotionSafe()
  if (reduced) return children
  return (
    <ReactLenis root options={options}>
      {children}
    </ReactLenis>
  )
}
