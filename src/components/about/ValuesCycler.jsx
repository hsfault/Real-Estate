import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useRef, useState } from 'react'
import { values } from '../../data/team'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { maskSwap, softSwap } from '../../lib/motion'
import { clamp, pad } from '../../lib/utils'
import LightLeak from '../ui/LightLeak'

function Cycler() {
  const ref = useRef(null)
  const [index, setIndex] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (p) => setIndex(clamp(Math.floor(p * values.length), 0, values.length - 1)))
  const value = values[index]
  return (
    <div ref={ref} className="relative h-[280vh] lg:h-[400vh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-clip">
        <LightLeak />
        <div className="shell relative grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-end">
          <div aria-live="polite">
            <p className="t-eyebrow text-brass">
              What we hold to — {pad(index + 1)} / {pad(values.length)}
            </p>
            <div className="mt-4 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.h2 key={value.word} className="font-display text-[clamp(5.5rem,21vw,21rem)] leading-[0.95] tracking-[-0.03em] pb-[0.2em]" {...maskSwap}>
                  {value.word}
                </motion.h2>
              </AnimatePresence>
            </div>
          </div>
          <div className="min-h-32 lg:pb-12">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={value.word} className="max-w-xs text-lg text-mist" {...softSwap}>
                {value.text}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ValuesCycler() {
  const reduced = useReducedMotionSafe()
  return (
    <section data-theme="dark" className="sheet relative z-10 bg-ink text-ivory" aria-label="Our values">
      {reduced ? (
        <dl className="shell section-y grid gap-14">
          {values.map((v) => (
            <div key={v.word}>
              <dt className="t-h2">{v.word}</dt>
              <dd className="mt-3 max-w-md text-mist">{v.text}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <Cycler />
      )}
    </section>
  )
}
