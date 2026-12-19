import { motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useRef, useState } from 'react'
import { milestones } from '../../data/team'
import useDragStrip from '../../hooks/useDragStrip'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { easeOut } from '../../lib/easing'
import { cn } from '../../lib/utils'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

const last = milestones.length - 1

function DragTimeline() {
  const { viewRef, trackRef, progress, limit, dragProps, onKeyDown, moveTo } = useDragStrip()
  const [active, setActive] = useState(0)
  useMotionValueEvent(progress, 'change', (p) => setActive(Math.round(p * last)))

  return (
    <div ref={viewRef} className="overflow-x-clip pt-16 pb-8" role="region" aria-label="Timeline. Use the left and right arrow keys." tabIndex={0} onKeyDown={onKeyDown}>
      <motion.div ref={trackRef} {...dragProps} className="relative flex w-max cursor-grab pr-[46vw] pl-12 active:cursor-grabbing">
        <div className="absolute top-[11.5rem] right-0 left-12 h-px bg-moss" aria-hidden="true">
          <motion.div className="h-full origin-left bg-brass" style={{ scaleX: progress }} />
        </div>
        {milestones.map((m, i) => (
          <motion.button
            key={m.year}
            type="button"
            onClick={() => moveTo(-(i / last) * limit)}
            aria-pressed={i === active}
            className="w-[27vw] origin-left pr-12 text-left select-none"
            initial={false}
            animate={{ scale: i === active ? 1.1 : 1, opacity: i === active ? 1 : 0.6 }}
            transition={{ duration: 0.6, ease: easeOut }}
          >
            <span className="block h-[11.5rem] font-display text-[clamp(5rem,9vw,9rem)] leading-none tracking-[-0.03em]">{m.year}</span>
            <span className={cn('relative -mt-[5px] mb-8 block h-2.5 w-2.5 rounded-full', i <= active ? 'bg-brass' : 'bg-stone')} />
            <span className="block font-display text-3xl leading-tight">{m.title}</span>
            <span className="mt-3 block max-w-xs text-ivory">{m.text}</span>
          </motion.button>
        ))}
      </motion.div>
      <p className="shell mt-12 text-sm text-mist">Drag, or use the arrow keys</p>
    </div>
  )
}

function ScrollTimeline() {
  const ref = useRef(null)
  const reduced = useReducedMotionSafe()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  return (
    <div className="shell mt-14">
      <ol ref={ref} className="relative grid gap-16 pl-10">
        <div className="absolute inset-y-0 left-1 w-px bg-moss" aria-hidden="true">
          <motion.div className="h-full w-full origin-top bg-brass" style={{ scaleY: reduced ? 1 : scrollYProgress }} />
        </div>
        {milestones.map((m) => (
          <li key={m.year} className="relative">
            <span className="absolute top-7 -left-10 h-2.5 w-2.5 rounded-full bg-brass" aria-hidden="true" />
            <Reveal>
              <p className="font-display text-7xl leading-none">{m.year}</p>
              <h3 className="mt-4 font-display text-2xl">{m.title}</h3>
              <p className="mt-2 max-w-sm text-mist">{m.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Timeline() {
  const desktop = useIsDesktop()
  return (
    <section data-theme="dark" className="sheet section-y relative z-10 overflow-x-clip bg-ink text-ivory">
      <div className="shell">
        <SplitWords text="Seventeen *evenings* in" className="t-h2" />
      </div>
      {desktop ? <DragTimeline /> : <ScrollTimeline />}
    </section>
  )
}
