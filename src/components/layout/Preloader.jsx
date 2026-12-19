import { animate, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import site from '../../config/site'
import { easeInOut, easeOut } from '../../lib/easing'
import { pad } from '../../lib/utils'

const KEY = 'lumen-entered'

/** First visit of the session only, and never under reduced motion. */
export function shouldPreload() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return !window.sessionStorage.getItem(KEY)
  } catch {
    return false
  }
}

const strokes = [
  'M0 150H400',
  'M30 150V92L84 54L138 92V150M72 150V112H96V150',
  'M160 150V18L182 6L204 18V150M171 40H193M171 62H193M171 84H193M171 106H193',
  'M226 150V96H372V150M214 96H386L372 80H240ZM256 150V116H292V150M314 112H352V134H314Z',
]

export default function Preloader({ onExit, onDone }) {
  const [leaving, setLeaving] = useState(false)
  const counter = useRef(null)
  const callbacks = useRef({ onExit, onDone })

  useEffect(() => {
    const count = animate(0, 100, {
      duration: 2.1,
      ease: easeInOut,
      onUpdate: (v) => {
        if (counter.current) counter.current.textContent = pad(Math.round(v), 3)
      },
    })
    const exit = setTimeout(() => {
      setLeaving(true)
      callbacks.current.onExit()
      try {
        window.sessionStorage.setItem(KEY, '1')
      } catch {
        // Private mode without storage: the intro simply plays again next time.
      }
    }, 2400)
    const done = setTimeout(() => callbacks.current.onDone(), 3350)
    return () => {
      count.stop()
      clearTimeout(exit)
      clearTimeout(done)
    }
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-ivory"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={{ clipPath: leaving ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)' }}
      transition={{ duration: 0.9, ease: easeInOut }}
      role="status"
      aria-label={`${site.fullName} is loading`}
    >
      <svg viewBox="0 0 400 156" className="w-[min(78vw,400px)]" fill="none" stroke="#C8A96A" strokeWidth="1.4" aria-hidden="true">
        {strokes.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ pathLength: { duration: 1.6 - i * 0.12, ease: easeInOut, delay: i * 0.12 }, opacity: { duration: 0.01, delay: i * 0.12 } }}
          />
        ))}
      </svg>
      <p ref={counter} className="mt-10 font-display text-6xl leading-none tabular-nums" aria-hidden="true">
        000
      </p>
      <p className="mt-6 flex font-display text-2xl tracking-[0.3em]" aria-hidden="true">
        {[...site.name].map((letter, i) => (
          <span key={i} className="inline-block overflow-hidden pb-1">
            <motion.span
              className="inline-block"
              initial={{ y: '110%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.9, ease: easeOut, delay: 0.5 + i * 0.06 }}
            >
              {letter}
            </motion.span>
          </span>
        ))}
      </p>
    </motion.div>
  )
}
