import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import useIsFinePointer from '../../hooks/useIsFinePointer'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { useReady } from '../../hooks/useReveal'
import { easeOut, springDepth } from '../../lib/easing'
import Dust from '../ui/Dust'
import LightLeak from '../ui/LightLeak'
import Reveal from '../ui/Reveal'
import SmartImage, { hasMedia } from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'
import SearchSentence from './SearchSentence'

const VIDEO = '/video/hero-loop.mp4'
const POSTER = '/images/hero-poster.webp'
const stats = [
  ['480+', 'homes placed'],
  ['32', 'cities'],
  ['$2.1B', 'portfolio'],
]

function Backdrop({ still }) {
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
  }, [failed, still])

  if (failed || still) {
    return (
      <div className="anim-kenburns absolute inset-0">
        <SmartImage src={POSTER} position="50% 70%" eager />
      </div>
    )
  }
  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      src={VIDEO}
      poster={POSTER}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      onError={() => setFailed(true)}
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}

/** Pointer position from the middle of the screen, -1 to 1, smoothed by springs. */
function usePointerDepth(enabled) {
  const x = useSpring(0, springDepth)
  const y = useSpring(0, springDepth)
  useEffect(() => {
    if (!enabled) return undefined
    const onMove = (event) => {
      x.set((event.clientX / document.documentElement.clientWidth) * 2 - 1)
      y.set((event.clientY / document.documentElement.clientHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [enabled, x, y])
  return [x, y]
}

const useShift = (value, amount) => useTransform(value, (v) => v * amount)

export default function Hero() {
  const wrap = useRef(null)
  const height = useRef(1)
  const ready = useReady()
  const reduced = useReducedMotionSafe()
  const fine = useIsFinePointer()
  const [mx, my] = usePointerDepth(fine && !reduced)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      height.current = entry.contentRect.height || 1
    })
    observer.observe(wrap.current)
    return () => observer.disconnect()
  }, [])

  // The hero is sticky, so progress comes from the page scroll rather than its own position.
  const { scrollY } = useScroll()
  const progress = useTransform(scrollY, (y) => (reduced ? 0 : Math.min(1, Math.max(0, y / height.current))))
  const videoY = useTransform(progress, [0, 1], ['0%', '18%'])
  const videoScale = useTransform(progress, [0, 1], [1, 1.12])
  const shade = useTransform(progress, [0, 1], [0.25, 0.7])
  const titleY = useTransform(progress, [0, 1], ['0%', '-12%'])
  const titleFade = useTransform(progress, [0, 0.7], [1, 0])
  const frameScale = useTransform(progress, [0, 1], [1, 0.94])

  const videoMx = useShift(mx, 12)
  const videoMy = useShift(my, 12)
  const titleMx = useShift(mx, 6)
  const titleMy = useShift(my, 6)
  const dustMx = useShift(mx, -22)
  const dustMy = useShift(my, -22)

  return (
    <section
      ref={wrap}
      data-theme="dark"
      className="relative top-0 h-[100svh] min-h-[560px] [@media(min-height:560px)]:sticky"
    >
      <motion.div className="relative h-full w-full overflow-hidden" style={{ scale: frameScale }}>
        <motion.div className="absolute -inset-4 will-change-transform" style={{ y: videoY, scale: videoScale }}>
          <motion.div className="absolute inset-0" style={{ x: videoMx, y: videoMy }}>
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.15 }}
              animate={{ scale: ready ? 1 : 1.15 }}
              transition={{ duration: 2.4, ease: easeOut }}
            >
              <Backdrop still={reduced} />
            </motion.div>
          </motion.div>
        </motion.div>
        <motion.div className="absolute inset-0 bg-ink" style={{ opacity: shade }} />
        <LightLeak />
        <motion.div className="absolute -inset-6" style={{ x: dustMx, y: dustMy }}>
          <Dust />
        </motion.div>
        <div className="scrim pointer-events-none absolute inset-x-0 bottom-0 h-4/5" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent" />

        <motion.div
          className="shell relative flex h-full flex-col justify-end pt-24 pb-12 md:pb-20 lg:pb-24"
          style={{ opacity: titleFade }}
        >
          <motion.div style={{ y: titleY }}>
            <motion.div style={{ x: titleMx, y: titleMy }}>
              <Reveal show={ready} y={16} delay={0.1}>
                <p className="t-eyebrow text-brass">
                  Lumen Estates — <span className="max-sm:block">Private residences, worldwide</span>
                </p>
              </Reveal>
              <SplitWords
                as="h1"
                text="Homes that hold the *light.*"
                className="t-hero mt-4 max-w-[9em] lg:mt-6"
                stagger={0.06}
                delay={0.2}
                duration={1.2}
                show={ready}
              />
              <Reveal show={ready} y={16} delay={0.7}>
                <p className="mt-4 text-lg text-ivory lg:mt-6">Private residences, curated across 32 cities.</p>
              </Reveal>
            </motion.div>
          </motion.div>

          <div className="mt-6 flex flex-col gap-6 lg:mt-12 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <Reveal show={ready} y={40} delay={1.1} className="relative z-20">
              <SearchSentence />
            </Reveal>
            <dl className="hide-short flex gap-6 sm:gap-10">
              {stats.map(([value, label], i) => (
                <Reveal key={label} show={ready} y={16} delay={0.85 + i * 0.15} className="flex flex-col-reverse">
                  <dt className="text-xs text-mist sm:text-sm">{label}</dt>
                  <dd className="font-display text-2xl leading-tight sm:text-3xl">{value}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </motion.div>

        <Reveal
          show={ready}
          delay={1.6}
          y={0}
          className="hide-tiny pointer-events-none absolute top-1/2 right-12 hidden flex-col items-center gap-4 lg:flex"
        >
          <span className="t-eyebrow text-ivory [writing-mode:vertical-rl]">Scroll</span>
          <span className="relative h-14 w-px overflow-hidden bg-brass/50">
            <span className="anim-cue absolute top-0 -left-px h-2.5 w-[3px] rounded-full bg-ivory" />
          </span>
        </Reveal>
      </motion.div>
    </section>
  )
}
