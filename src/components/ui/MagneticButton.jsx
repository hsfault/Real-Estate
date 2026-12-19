import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import useIsFinePointer from '../../hooks/useIsFinePointer'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { springMagnetic } from '../../lib/easing'
import { clamp, cn } from '../../lib/utils'

const MotionLink = motion.create(Link)
const RADIUS = 80
const MAX = 12

const looks = {
  solid: 'bg-brass text-ink px-8 min-h-14 shape-pill font-semibold',
  outline: 'fill-btn border border-brass text-ivory px-6 min-h-11 shape-pill font-medium',
  circle: 'bg-brass text-ink h-16 w-16 shape-oval',
  bare: '',
}

/** Leans toward a nearby pointer. The label leans a little further, which gives the button depth. */
export default function MagneticButton({ to, href, look = 'solid', className, children, ...rest }) {
  const ref = useRef(null)
  const fine = useIsFinePointer()
  const reduced = useReducedMotionSafe()
  const active = fine && !reduced
  const x = useSpring(0, springMagnetic)
  const y = useSpring(0, springMagnetic)
  const labelX = useTransform(x, (v) => v * 0.4)
  const labelY = useTransform(y, (v) => v * 0.4)

  useEffect(() => {
    if (!active) return undefined
    let near = false
    const onMove = (event) => {
      const box = ref.current?.getBoundingClientRect()
      if (!box) return
      const dx = event.clientX - (box.left + box.width / 2 - x.get())
      const dy = event.clientY - (box.top + box.height / 2 - y.get())
      if (Math.abs(dx) < box.width / 2 + RADIUS && Math.abs(dy) < box.height / 2 + RADIUS) {
        near = true
        x.set(clamp(dx * 0.2, -MAX, MAX))
        y.set(clamp(dy * 0.2, -MAX, MAX))
      } else if (near) {
        near = false
        x.set(0)
        y.set(0)
      }
    }
    // Listen only while the button is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      window.removeEventListener('pointermove', onMove)
      if (entry.isIntersecting) window.addEventListener('pointermove', onMove, { passive: true })
    })
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [active, x, y])

  const props = {
    ref,
    className: cn('inline-flex shrink-0 items-center justify-center text-center whitespace-nowrap', looks[look], className),
    style: active ? { x, y } : undefined,
    whileTap: { scale: 0.96 },
    ...rest,
  }
  const label = (
    <motion.span className="inline-flex items-center gap-3" style={active ? { x: labelX, y: labelY } : undefined}>
      {children}
    </motion.span>
  )

  if (to) return <MotionLink to={to} {...props}>{label}</MotionLink>
  if (href) return <motion.a href={href} {...props}>{label}</motion.a>
  return <motion.button type="button" {...props}>{label}</motion.button>
}
