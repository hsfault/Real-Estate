import { animate, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { springSoft } from '../lib/easing'
import { clamp } from '../lib/utils'

/** A horizontal strip moved by dragging, by a sideways wheel or trackpad, and by arrow keys. */
export default function useDragStrip() {
  const viewRef = useRef(null)
  const trackRef = useRef(null)
  const x = useMotionValue(0)
  const [size, setSize] = useState({ limit: 0, view: 0 })
  const progress = useTransform(x, (v) => (size.limit ? clamp(-v / size.limit, 0, 1) : 0))

  useEffect(() => {
    const view = viewRef.current
    const track = trackRef.current
    const measure = () => {
      const limit = Math.max(0, track.scrollWidth - view.clientWidth)
      setSize({ limit, view: view.clientWidth })
      x.set(clamp(x.get(), -limit, 0))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(view)
    observer.observe(track)
    return () => observer.disconnect()
  }, [x])

  useEffect(() => {
    const view = viewRef.current
    const onWheel = (event) => {
      const delta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX
      if (Math.abs(delta) <= Math.abs(event.deltaY) && !event.shiftKey) return
      event.preventDefault()
      x.stop()
      x.set(clamp(x.get() - delta, -size.limit, 0))
    }
    view.addEventListener('wheel', onWheel, { passive: false })
    return () => view.removeEventListener('wheel', onWheel)
  }, [x, size.limit])

  const moveTo = (value) => animate(x, clamp(value, -size.limit, 0), springSoft)
  const onKeyDown = (event) => {
    const step = { ArrowRight: -1, ArrowLeft: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    moveTo(x.get() + step * size.view * 0.4)
  }
  const dragProps = {
    drag: 'x',
    dragConstraints: { left: -size.limit, right: 0 },
    dragElastic: 0.08,
    style: { x },
  }
  return { viewRef, trackRef, x, progress, view: size.view, limit: size.limit, dragProps, onKeyDown, moveTo }
}
