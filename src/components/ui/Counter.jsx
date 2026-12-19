import { animate, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import useReveal from '../../hooks/useReveal'
import { easeOut } from '../../lib/easing'
import { cn, pad as padNumber } from '../../lib/utils'

/** Counts from its previous value to `to`. Writes text directly, so React never re-renders mid-count. */
export default function Counter({ to, prefix = '', suffix = '', decimals = 0, pad = 0, duration = 2, className }) {
  const [ref, seen] = useReveal({ margin: '0px' })
  const reduced = useReducedMotionSafe()
  const current = useRef(0)
  const text = useRef(null)

  useEffect(() => {
    if (!seen) return undefined
    const write = (v) => {
      current.current = v
      if (text.current) text.current.textContent = `${prefix}${padNumber(v.toFixed(decimals), pad)}${suffix}`
    }
    if (reduced) {
      write(to)
      return undefined
    }
    const controls = animate(current.current, to, { duration, ease: easeOut, onUpdate: write })
    return () => controls.stop()
  }, [seen, to, reduced, prefix, suffix, decimals, pad, duration])

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      <span className="sr-only">{`${prefix}${to.toFixed(decimals)}${suffix}`}</span>
      <span ref={text} aria-hidden="true" />
    </span>
  )
}

const DIGITS = Array.from({ length: 10 }, (_, i) => i)

function Digit({ value, size, delay, duration }) {
  const reduced = useReducedMotionSafe()
  return (
    <span className="relative inline-block h-[1.1em] overflow-hidden align-top">
      {/* The digit it lands on sets the width, so a 1 never sits in a gap made for a 0. */}
      <span className="invisible">{size}</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col items-center"
        initial={false}
        animate={{ y: `${value * -10}%` }}
        transition={reduced ? { duration: 0 } : { duration, ease: easeOut, delay }}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.1em] leading-[1.1em]">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

/** Each digit is a strip of 0-9 sliding to its place. Feed it a new string and it rolls on. */
export function DigitRoller({ value, active = true, stagger = 0, duration = 0.6, className }) {
  const chars = [...String(value)]
  return (
    <span className={cn('inline-block leading-[1.1em] whitespace-nowrap proportional-nums', className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {chars.map((char, i) => {
          const key = chars.length - i // keyed from the right, so units stay units as the number grows
          return /\d/.test(char) ? (
            <Digit key={key} value={active ? Number(char) : 0} size={char} delay={i * stagger} duration={duration} />
          ) : (
            <span key={`${key}-${char}`} className="inline-block align-top whitespace-pre">
              {char}
            </span>
          )
        })}
      </span>
    </span>
  )
}
