import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import properties from '../../data/properties'
import useDialog from '../../hooks/useDialog'
import useMediaQuery from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import useScrollLock from '../../hooks/useScrollLock'
import { easeInOut, springSoft } from '../../lib/easing'
import { Close } from '../ui/Icons'
import SmartImage, { hasMedia } from '../ui/SmartImage'

const VIDEO = '/video/tour.mp4'
const STILL = '/images/lifestyle-living.webp'
const rooms = [STILL, ...properties.map((p) => p.image), '/images/about-staircase.webp']

function TourFilm() {
  const ref = useRef(null)
  const [failed, setFailed] = useState(!hasMedia(VIDEO))
  useEffect(() => {
    const video = ref.current
    if (!video) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(video)
    return () => observer.disconnect()
  }, [failed])

  if (failed) {
    return (
      <div className="anim-kenburns absolute inset-0">
        <SmartImage src={STILL} alt="A living room at sunset, low light falling across a curved sofa" />
      </div>
    )
  }
  return (
    <video ref={ref} src={VIDEO} poster={STILL} muted loop playsInline preload="metadata" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" tabIndex={-1} />
  )
}

/** Stands in for the film until public/video/tour.mp4 exists: a slow walk through the collection. */
function StillsTour() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % rooms.length), 4200)
    return () => clearInterval(id)
  }, [])
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={index}
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.12 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ opacity: { duration: 1.2 }, scale: { duration: 5.4, ease: 'linear' } }}
      >
        <SmartImage src={rooms[index]} alt="" eager />
      </motion.div>
    </AnimatePresence>
  )
}

function TourModal({ open, onClose, origin }) {
  const ref = useDialog(open, onClose)
  const reduced = useReducedMotionSafe()
  useScrollLock(open)
  const shut = reduced ? { opacity: 0 } : { clipPath: `circle(0% at ${origin})` }
  const full = reduced ? { opacity: 1 } : { clipPath: `circle(150% at ${origin})` }
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="Film tour"
          className="fixed inset-0 z-[80] bg-ink"
          initial={shut}
          animate={full}
          exit={shut}
          transition={{ duration: reduced ? 0.3 : 0.7, ease: easeInOut }}
        >
          {hasMedia(VIDEO) ? (
            <video src={VIDEO} controls autoPlay playsInline className="h-full w-full object-contain" />
          ) : (
            <StillsTour />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className="shape-oval absolute top-5 right-5 z-10 grid h-12 w-12 place-items-center bg-ink text-ivory lg:top-8 lg:right-10"
          >
            <Close />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function PlayButton({ onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Play the tour"
      className="shape-oval absolute top-1/2 left-1/2 -mt-20 -ml-20 grid h-40 w-40 place-items-center bg-brass text-ink"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileTap={{ scale: 0.96 }}
      transition={springSoft}
    >
      <svg viewBox="0 0 160 160" className="anim-spin absolute inset-0" aria-hidden="true">
        <defs>
          <path id="tour-ring" d="M80 80m-60 0a60 60 0 1 1 120 0a60 60 0 1 1-120 0" />
        </defs>
        <text className="fill-ink font-body text-[12px] font-semibold tracking-[0.2em]">
          <textPath href="#tour-ring" textLength="368">
            WATCH THE TOUR • WATCH THE TOUR •{' '}
          </textPath>
        </text>
      </svg>
      <span className="font-display text-2xl leading-none">
        Play the
        <br />
        tour
      </span>
    </motion.button>
  )
}

export default function TourExpand() {
  const section = useRef(null)
  const reduced = useReducedMotionSafe()
  const wide = useMediaQuery('(min-width: 768px)')
  const [full, setFull] = useState(false)
  const [open, setOpen] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })

  const sideInset = wide ? 32 : 15
  const endInset = wide ? 21 : 25
  const clipPath = useTransform(scrollYProgress, (v) => {
    const p = reduced ? 1 : Math.min(1, v / 0.75)
    const t = p * p * (3 - 2 * p)
    const radius = (50 - sideInset) * (1 - t)
    return `inset(${endInset * (1 - t)}% ${sideInset * (1 - t)}% round ${radius}vw ${radius}vw 0vw 0vw)`
  })
  const scale = useTransform(scrollYProgress, [0, 0.75], reduced ? [1, 1] : [1.1, 1])
  const left = useTransform(scrollYProgress, [0.05, 0.75], ['0vw', '-40vw'])
  const right = useTransform(scrollYProgress, [0.05, 0.75], ['0vw', '40vw'])
  const fade = useTransform(scrollYProgress, [0.3, 0.8], [1, 0])

  useMotionValueEvent(scrollYProgress, 'change', (p) => setFull(p > 0.74))
  const close = useCallback(() => setOpen(false), [])
  const play = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    setOrigin(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`)
    setOpen(true)
  }

  return (
    <section ref={section} data-theme="light" className={reduced ? 'relative z-10 bg-ivory' : 'relative z-10 h-[250vh] bg-ivory'} aria-labelledby="tour-title">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        <h2 id="tour-title" className="sr-only">
          Walk through before you arrive.
        </h2>
        {/* The words sit beneath the film, so the film covers them instead of running behind them. */}
        {!reduced && (
          <div className="absolute inset-0 font-display text-[clamp(2.6rem,5.6vw,6rem)] leading-[0.95] text-ink" aria-hidden="true">
            <motion.p style={{ x: left, opacity: fade }} className="absolute inset-x-5 top-[11%] text-center md:inset-x-auto md:top-1/2 md:right-[70%] md:-mt-[1.4em] md:text-right">
              Walk <br className="hidden md:block" />
              through <br className="hidden md:block" />
              before
            </motion.p>
            <motion.p style={{ x: right, opacity: fade }} className="absolute inset-x-5 bottom-[11%] text-center md:inset-x-auto md:bottom-auto md:top-1/2 md:left-[70%] md:-mt-[0.95em] md:text-left">
              you <br className="hidden md:block" />
              <em className="text-bronze">arrive.</em>
            </motion.p>
          </div>
        )}
        <motion.div className="absolute inset-0 overflow-hidden" style={{ clipPath }}>
          <motion.div className="absolute inset-0" style={{ scale }}>
            <TourFilm />
          </motion.div>
          <div className="absolute inset-0 bg-ink/15" />
        </motion.div>
        <AnimatePresence>{(full || reduced) && <PlayButton onClick={play} />}</AnimatePresence>
      </div>
      <TourModal open={open} onClose={close} origin={origin} />
    </section>
  )
}
