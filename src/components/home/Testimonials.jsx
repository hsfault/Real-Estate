import { animate, AnimatePresence, motion, useInView, useMotionValue } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import testimonials from '../../data/testimonials'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { easeInOut, easeOut } from '../../lib/easing'
import { cn } from '../../lib/utils'
import { ArrowLeft, ArrowRight } from '../ui/Icons'
import SmartImage from '../ui/SmartImage'

const SECONDS = 7
const count = testimonials.length

const quote = {
  initial: {},
  animate: { transition: { staggerChildren: 0.02, delayChildren: 0.05 } },
  exit: { transition: { staggerChildren: 0.008 } },
}
const quoteWord = {
  initial: { y: '115%' },
  animate: { y: '0%', transition: { duration: 0.8, ease: easeOut } },
  exit: { y: '-115%', transition: { duration: 0.35, ease: easeInOut } },
}

export default function Testimonials() {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const section = useRef(null)
  const inView = useInView(section)
  const reduced = useReducedMotionSafe()
  const ring = useMotionValue(0)
  const current = testimonials[index]

  const go = useCallback((step) => setIndex((i) => (i + step + count) % count), [])

  useEffect(() => {
    ring.set(0)
  }, [index, ring])

  // The ring is the timer: it resumes from where it was when the pointer leaves.
  useEffect(() => {
    if (reduced || held || !inView) return undefined
    const controls = animate(ring, 1, {
      duration: SECONDS * (1 - ring.get()),
      ease: 'linear',
      onComplete: () => go(1),
    })
    return () => controls.stop()
  }, [index, held, inView, reduced, ring, go])

  const hold = { onPointerEnter: () => setHeld(true), onPointerLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) }

  return (
    <section ref={section} data-theme="light" className="sheet section-y relative z-10 overflow-clip bg-ivory text-ink" aria-label="What clients say">
      <div className="shell grid items-center gap-12 lg:grid-cols-[22rem_1fr] lg:gap-24" {...hold}>
        <div className="relative mx-auto grid h-80 w-80 place-items-center lg:h-[22rem] lg:w-[22rem]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" fill="none" aria-hidden="true">
            <circle cx="50" cy="50" r="49" stroke="#D3C9B4" strokeWidth="0.5" />
            <motion.circle cx="50" cy="50" r="49" stroke="#A98745" strokeWidth="0.9" style={{ pathLength: reduced ? 1 : ring }} />
          </svg>
          <div className="shape-arch relative h-[68%] w-[46%] overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.div
                key={index}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: easeOut }}
              >
                <SmartImage src={current.image} alt={current.name} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div>
          <motion.div
            className="min-h-[17rem] cursor-grab touch-pan-y active:cursor-grabbing sm:min-h-[15rem] lg:min-h-[19rem]"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragStart={() => setHeld(true)}
            onDragEnd={(_, info) => {
              setHeld(false)
              if (Math.abs(info.offset.x) > 60 || Math.abs(info.velocity.x) > 400) go(info.offset.x < 0 ? 1 : -1)
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure key={index} variants={quote} initial="initial" animate="animate" exit="exit">
                <blockquote className="font-display text-[clamp(1.75rem,3.6vw,3.5rem)] leading-[1.1] select-none">
                  <p>
                    {current.quote.split(' ').map((word, i) => (
                      <span key={i}>
                        <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
                          <motion.span className="inline-block" variants={quoteWord}>
                            {word}
                          </motion.span>
                        </span>{' '}
                      </span>
                    ))}
                  </p>
                </blockquote>
                <motion.figcaption
                  className="mt-8 text-bark"
                  variants={{ initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.5, delay: 0.3 } }, exit: { opacity: 0, transition: { duration: 0.2 } } }}
                >
                  <span className="font-semibold text-ink">{current.name}</span>
                  <br />
                  {current.role}, {current.city}
                </motion.figcaption>
              </motion.figure>
            </AnimatePresence>
          </motion.div>

          <div className="mt-8 flex items-center gap-3">
            <button type="button" onClick={() => go(-1)} aria-label="Previous quote" className="fill-btn shape-oval grid h-11 w-11 place-items-center border border-bronze">
              <ArrowLeft />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next quote" className="fill-btn shape-oval grid h-11 w-11 place-items-center border border-bronze">
              <ArrowRight />
            </button>
            <div className="ml-3 flex">
              {testimonials.map((t, i) => (
                <button key={t.name} type="button" onClick={() => setIndex(i)} aria-label={`Quote ${i + 1}`} aria-current={i === index} className="grid h-11 w-12 place-items-center">
                  <span className={cn('h-0.5 w-10 origin-center transition-transform duration-500', i === index ? 'bg-[#A98745]' : 'scale-x-50 bg-umber')} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
