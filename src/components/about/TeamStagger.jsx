import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useState } from 'react'
import team from '../../data/team'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { easeOut } from '../../lib/easing'
import { cn, shapeClass } from '../../lib/utils'
import MaskReveal from '../ui/MaskReveal'
import SmartImage from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'

const places = [
  { shape: 'arch', box: 'w-[72%] lg:w-[25%]', ratio: 'aspect-[3/4.4]', offset: 0, travel: 30 },
  { shape: 'pill', box: 'w-[58%] ml-auto lg:ml-0 lg:w-[20%]', ratio: 'aspect-[1/2]', offset: 60, travel: -40 },
  { shape: 'oval', box: 'w-[78%] lg:w-[26%]', ratio: 'aspect-[4/5]', offset: -30, travel: 55 },
  { shape: 'arch', box: 'w-[64%] ml-auto lg:ml-0 lg:w-[20%]', ratio: 'aspect-[3/4.8]', offset: 90, travel: -25 },
]

function Person({ person, place, progress, still, desktop }) {
  const [open, setOpen] = useState(false)
  const y = useTransform(progress, [0, 1], still ? [0, 0] : [place.travel, -place.travel])
  return (
    <motion.li className={place.box} style={{ y }}>
      <div style={{ transform: desktop ? `translateY(${place.offset}px)` : undefined }}>
        <motion.button
          type="button"
          className="block w-full text-left"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
          animate={{ y: open ? -12 : 0 }}
          transition={{ duration: 0.5, ease: easeOut }}
        >
          <MaskReveal className={cn('w-full', place.ratio)}>
            <div className={cn('relative h-full w-full overflow-hidden', shapeClass[place.shape])}>
              <SmartImage src={person.image} alt={`Portrait of ${person.name}`} zoom={1.12} position="50% 35%" />
            </div>
          </MaskReveal>
          <span className="mt-5 block font-display text-2xl leading-tight">{person.name}</span>
          <span className="block overflow-hidden">
            <motion.span className="block text-bark" initial={false} animate={{ y: open ? '0%' : '105%' }} transition={{ duration: 0.45, ease: easeOut }}>
              {person.role}
            </motion.span>
          </span>
        </motion.button>
      </div>
    </motion.li>
  )
}

export default function TeamStagger() {
  const ref = useRef(null)
  const desktop = useIsDesktop()
  const reduced = useReducedMotionSafe()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section ref={ref} data-theme="light" className="sheet section-y relative z-10 overflow-clip bg-ivory text-ink">
      <div className="shell lg:pb-20">
        <SplitWords text="People who *notice* things" tone="light" className="t-h2 max-w-[8em]" />
        <ul className="mt-16 flex flex-col gap-14 lg:mt-28 lg:flex-row lg:items-start lg:justify-between lg:gap-0">
          {team.map((person, i) => (
            <Person key={person.name} person={person} place={places[i]} progress={scrollYProgress} still={reduced} desktop={desktop} />
          ))}
        </ul>
      </div>
    </section>
  )
}
