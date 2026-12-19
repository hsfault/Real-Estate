import { useEffect, useRef } from 'react'
import useMediaQuery from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'

const COLORS = ['200,169,106', '243,238,228']

/** Motes in a sunbeam. One small 2D canvas that sleeps whenever nobody can see it. */
export default function Dust() {
  const ref = useRef(null)
  const reduced = useReducedMotionSafe()
  const desktop = useMediaQuery('(min-width: 768px)')

  useEffect(() => {
    const canvas = ref.current
    if (reduced || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let width = 0
    let height = 1
    let frame = 0
    let onScreen = false
    let last = 0

    const motes = Array.from({ length: desktop ? 60 : 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.5 + Math.random() * 1.3,
      a: 0.12 + Math.random() * 0.28,
      speed: 6 + Math.random() * 12,
      sway: 6 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      color: COLORS[Math.random() > 0.45 ? 0 : 1],
    }))

    const resize = () => {
      width = canvas.offsetWidth
      height = canvas.offsetHeight || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const draw = (time) => {
      const dt = Math.max(0, Math.min((time - last) / 1000, 0.05))
      last = time
      ctx.clearRect(0, 0, width, height)
      motes.forEach((m) => {
        m.y -= (m.speed * dt) / height
        if (m.y < -0.02) m.y = 1.02
        ctx.beginPath()
        ctx.arc(m.x * width + Math.sin(time / 2600 + m.phase) * m.sway, m.y * height, m.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${m.color},${m.a})`
        ctx.fill()
      })
      frame = requestAnimationFrame(draw)
    }
    const update = () => {
      cancelAnimationFrame(frame)
      if (!onScreen || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }

    resize()
    const sizes = new ResizeObserver(resize)
    sizes.observe(canvas)
    const views = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    views.observe(canvas)
    document.addEventListener('visibilitychange', update)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      views.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [reduced, desktop])

  if (reduced) return null
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}
