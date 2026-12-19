import { useMotionValue } from 'framer-motion'
import { useLenis } from 'lenis/react'

/** Scroll velocity as a motion value, so nothing re-renders while scrolling. */
export default function useLenisVelocity() {
  const velocity = useMotionValue(0)
  useLenis((lenis) => velocity.set(lenis.velocity))
  return velocity
}
