import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { clamp } from '../../lib/utils'

const spring = { stiffness: 320, damping: 32, mass: 0.6 }

function Handle({ position, value, min, max, step, label, format, onStep }) {
  const x = useTransform(position, (v) => `${v * 100}%`)
  const onKeyDown = (event) => {
    const delta = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[event.key]
    if (!delta) return
    event.preventDefault()
    onStep(value + delta * step)
  }
  // The wrapper is as wide as the track, so moving the handle is a pure transform.
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ x }}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        onKeyDown={onKeyDown}
        className="pointer-events-auto absolute top-1/2 left-0 -mt-[22px] -ml-[22px] grid h-11 w-11 place-items-center rounded-full"
      >
        <span className="h-4 w-4 rounded-full bg-brass ring-4 ring-ink" />
      </div>
    </motion.div>
  )
}

/** A thin line with one or two brass dots. `value` is an array of one or two numbers. */
export default function LineSlider({ value, min, max, step, labels, format, onChange, onCommit }) {
  const track = useRef(null)
  const dragging = useRef(-1)
  const latest = useRef(value)
  const dual = value.length === 2
  const lastIndex = value.length - 1
  const ratio = (v) => (v - min) / (max - min)
  const a = useSpring(dual ? ratio(value[0]) : 0, spring)
  const b = useSpring(ratio(value[lastIndex]), spring)
  const scaleX = useTransform([a, b], ([from, to]) => Math.max(0, to - from))
  const x = useTransform(a, (v) => `${v * 100}%`)

  useEffect(() => {
    latest.current = value
    if (value.length === 2) a.set((value[0] - min) / (max - min))
    b.set((value[value.length - 1] - min) / (max - min))
  }, [value, min, max, a, b])

  const apply = (index, raw) => {
    const next = [...latest.current]
    let v = clamp(Math.round(raw / step) * step, min, max)
    if (dual) v = index === 0 ? Math.min(v, next[1] - step) : Math.max(v, next[0] + step)
    if (next[index] === v) return
    next[index] = v
    latest.current = next
    onChange(next)
  }
  const valueAt = (clientX) => {
    const box = track.current.getBoundingClientRect()
    return min + clamp((clientX - box.left) / box.width, 0, 1) * (max - min)
  }
  const onPointerDown = (event) => {
    const v = valueAt(event.clientX)
    const [from, to] = latest.current
    dragging.current = !dual || Math.abs(v - from) < Math.abs(v - to) ? 0 : 1
    event.currentTarget.setPointerCapture(event.pointerId)
    apply(dragging.current, v)
  }
  const onPointerMove = (event) => {
    if (dragging.current >= 0) apply(dragging.current, valueAt(event.clientX))
  }
  const release = () => {
    if (dragging.current < 0) return
    dragging.current = -1
    onCommit?.(latest.current)
  }
  const stepTo = (index) => (raw) => {
    apply(index, raw)
    onCommit?.(latest.current)
  }
  const shared = { min, max, step, format }

  return (
    <div
      className="relative h-11 cursor-pointer touch-pan-y select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div ref={track} className="absolute inset-x-2 inset-y-0">
        <div className="absolute top-1/2 h-px w-full bg-stone/60" />
        <motion.div className="absolute top-1/2 -mt-px h-0.5 w-full" style={{ x }}>
          <motion.div className="h-full w-full origin-left bg-brass" style={{ scaleX }} />
        </motion.div>
        {dual && <Handle {...shared} position={a} value={value[0]} label={labels[0]} onStep={stepTo(0)} />}
        <Handle {...shared} position={b} value={value[lastIndex]} label={labels[lastIndex]} onStep={stepTo(lastIndex)} />
      </div>
    </div>
  )
}
