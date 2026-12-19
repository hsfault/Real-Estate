import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import properties from '../../data/properties'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { springSoft } from '../../lib/easing'
import { clamp, cn, pad, shapeClass } from '../../lib/utils'
import ArchImage from '../ui/ArchImage'
import { ArrowRight } from '../ui/Icons'
import MaskReveal from '../ui/MaskReveal'
import Reveal from '../ui/Reveal'
import SmartImage from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'

const items = properties.filter((p) => p.featured)

// One silhouette per residence, so the corridor rises and falls like a skyline.
const forms = [
  { shape: 'arch', size: 'w-[27vw] h-[66vh]', lift: '-translate-y-[3vh]' },
  { shape: 'pill', size: 'w-[21vw] h-[72vh]', lift: 'translate-y-[2vh]' },
  { shape: 'oval', size: 'w-[30vw] h-[58vh]', lift: '-translate-y-[6vh]' },
  { shape: 'corner', size: 'w-[34vw] h-[62vh]', lift: 'translate-y-[4vh]' },
  { shape: 'arch', size: 'w-[25vw] h-[70vh]', lift: '-translate-y-[1vh]' },
  { shape: 'pill', size: 'w-[22vw] h-[60vh]', lift: 'translate-y-[5vh]' },
]

const details = (p) => `${p.location} · ${p.priceLabel} · ${p.beds} bd, ${p.baths} ba`

function CorridorItem({ property, form, index, x, center, view }) {
  // -1 at the left edge of the screen, 0 in the middle, 1 at the right edge.
  const offset = useTransform(x, (v) => (view ? clamp((center + v - view / 2) / (view / 2), -1.4, 1.4) : 1))
  const scale = useTransform(offset, [-1.2, 0, 1.2], [0.92, 1, 0.92])
  const dim = useTransform(offset, [-1.2, -0.15, 0.15, 1.2], [0.3, 0, 0, 0.3])
  const drift = useTransform(offset, [-1.4, 1.4], ['12%', '-12%'])
  return (
    <li className={cn('relative shrink-0', index > 0 && '-ml-[1.5vw]', form.lift)} data-corridor-item>
      <motion.div style={{ scale }}>
        <Link to={`/properties/${property.slug}`} className="group relative block">
          <motion.div initial="rest" whileHover="hover" animate="rest">
            <div className={cn('relative overflow-hidden', form.size, shapeClass[form.shape])}>
              <motion.div className="absolute inset-0" style={{ x: drift, scale: 1.26 }}>
                <SmartImage src={property.image} alt={`${property.name}, ${property.location}`} />
              </motion.div>
              <div className="scrim absolute inset-x-0 bottom-0 h-3/5" />
              <motion.div className="absolute inset-0 bg-ink" style={{ opacity: dim }} />
              <motion.span
                className="shape-oval absolute top-1/3 left-1/2 -mt-10 -ml-10 grid h-20 w-20 place-items-center bg-brass text-sm font-semibold text-ink"
                variants={{ rest: { scale: 0.6, opacity: 0 }, hover: { scale: 1, opacity: 1 } }}
                transition={springSoft}
              >
                View
              </motion.span>
            </div>
          </motion.div>
          <div className="absolute bottom-[9%] -left-[1.2vw] w-[calc(100%+1.2vw)]">
            <h3 className="font-display text-[clamp(2rem,3.9vw,4rem)] leading-[0.94]">{property.name}</h3>
          </div>
          <p className="absolute top-full left-0 mt-3 text-sm whitespace-nowrap text-mist">{details(property)}</p>
        </Link>
      </motion.div>
    </li>
  )
}

function PinnedCorridor() {
  const section = useRef(null)
  const track = useRef(null)
  const counter = useRef(null)
  const [layout, setLayout] = useState({ distance: 0, view: 0, centers: [] })
  const lenis = useLenis()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, (p) => -p * layout.distance)

  useEffect(() => {
    const node = track.current
    const measure = () => {
      const view = node.parentElement.clientWidth
      setLayout({
        view,
        distance: Math.max(0, node.scrollWidth - view),
        centers: [...node.querySelectorAll('[data-corridor-item]')].map((el) => el.offsetLeft + el.offsetWidth / 2),
      })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(node.parentElement)
    return () => observer.disconnect()
  }, [])

  useMotionValueEvent(x, 'change', (v) => {
    if (!layout.view || !counter.current) return
    const middle = layout.view / 2 - v
    let best = 0
    layout.centers.forEach((c, i) => {
      if (Math.abs(c - middle) < Math.abs(layout.centers[best] - middle)) best = i
    })
    counter.current.textContent = pad(best + 1)
  })

  // Keyboard: bring the focused residence to the middle of the corridor.
  const onFocus = (event) => {
    if (!event.target.matches(':focus-visible')) return
    const index = [...track.current.querySelectorAll('[data-corridor-item]')].findIndex((el) => el.contains(event.target))
    if (index < 0 || !layout.distance) return
    const p = clamp((layout.centers[index] - layout.view / 2) / layout.distance, 0, 1)
    const top = section.current.getBoundingClientRect().top + window.scrollY + p * layout.distance
    track.current.parentElement.scrollLeft = 0
    if (lenis) lenis.scrollTo(top)
    else window.scrollTo(0, top)
  }

  return (
    <div ref={section} style={{ height: `calc(${layout.distance}px + 100vh)` }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-clip">
        <p className="absolute top-24 right-12 z-10 font-display text-3xl tabular-nums" aria-hidden="true">
          <span ref={counter} className="text-brass">
            01
          </span>{' '}
          <span className="text-mist">/ {pad(items.length)}</span>
        </p>
        <motion.div ref={track} className="flex items-center pr-[12vw] pl-12 will-change-transform" style={{ x }} onFocus={onFocus}>
          <div className="w-[38vw] shrink-0 pr-[4vw]">
            <SplitWords text="Selected *residences*" className="t-h2" />
            <Reveal delay={0.3}>
              <p className="mt-8 max-w-xs text-mist">
                Six homes we would live in ourselves. Walk the corridor; each door opens.
              </p>
            </Reveal>
          </div>
          <ul className="flex items-center">
            {items.map((property, i) => (
              <CorridorItem
                key={property.slug}
                property={property}
                form={forms[i % forms.length]}
                index={i}
                x={x}
                center={layout.centers[i] ?? 0}
                view={layout.view}
              />
            ))}
          </ul>
        </motion.div>
        <div className="absolute inset-x-12 bottom-8 h-px bg-moss" aria-hidden="true">
          <motion.div className="h-full origin-left bg-brass" style={{ scaleX: scrollYProgress }} />
        </div>
      </div>
    </div>
  )
}

function StackedCorridor() {
  return (
    <div className="shell section-y">
      <SplitWords text="Selected *residences*" className="t-h2" />
      <ul className="mt-14 grid gap-20">
        {items.map((property, i) => (
          <li key={property.slug} className={cn('w-[78%] lg:w-[46%]', i % 2 ? 'ml-auto' : '')}>
            <Link to={`/properties/${property.slug}`} className="relative block transition-transform active:scale-[0.97]">
              <MaskReveal className="aspect-[4/5] w-full">
                <ArchImage
                  src={property.image}
                  alt={`${property.name}, ${property.location}`}
                  shape={forms[i % forms.length].shape}
                  className="h-full w-full"
                >
                  <div className="scrim absolute inset-x-0 bottom-0 h-3/5" />
                </ArchImage>
              </MaskReveal>
              <h3 className={cn('absolute bottom-8 w-full font-display text-5xl leading-[0.94]', i % 2 ? '-left-[12%]' : 'left-[8%]')}>
                {property.name}
              </h3>
            </Link>
            <p className="mt-4 text-sm text-mist">{details(property)}</p>
          </li>
        ))}
      </ul>
      <Reveal className="mt-14">
        <Link to="/properties" className="ul-link font-medium text-brass" data-rest="line">
          <span className="ul-text">See the whole collection</span>
          <ArrowRight size={18} className="ul-arrow" />
        </Link>
      </Reveal>
    </div>
  )
}

export default function Corridor() {
  const desktop = useIsDesktop()
  const reduced = useReducedMotionSafe()
  return (
    <section data-theme="dark" className="sheet relative z-10 bg-ink text-ivory" aria-label="Selected residences">
      {desktop && !reduced ? <PinnedCorridor /> : <StackedCorridor />}
    </section>
  )
}
