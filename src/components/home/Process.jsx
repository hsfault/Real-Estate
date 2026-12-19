import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useMemo, useRef } from 'react'
import steps from '../../data/process'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import useSize from '../../hooks/useSize'
import { cn } from '../../lib/utils'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

/** A calm vertical wave, built in real pixels so the stroke and the travelling dot agree. */
function wave(width, height, desktop) {
  const x = desktop ? width / 2 : 10
  const sway = desktop ? 70 : 8
  const turns = 4
  const h = height / turns
  let d = `M${x} 0`
  for (let i = 0; i < turns; i++) {
    const side = i % 2 ? 1 : -1
    d += `C${x + sway * side} ${h * (i + 0.33)} ${x + sway * side} ${h * (i + 0.66)} ${x} ${h * (i + 1)}`
  }
  return d
}

function Step({ step, index, progress, reduced }) {
  const right = index % 2 === 1
  const reach = (index + 0.22) / steps.length
  const fill = useTransform(progress, [reach - 0.04, reach + 0.05], ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'])
  const drift = useTransform(progress, [reach - 0.4, reach + 0.4], [36, -36])
  return (
    <li className={cn('py-12 pl-12 lg:w-1/2 lg:py-16', right ? 'lg:ml-auto lg:pl-32' : 'lg:pr-32 lg:pl-0 lg:text-right')}>
      <motion.div style={{ y: reduced ? 0 : drift }} className="relative inline-block font-display text-[clamp(6rem,17vw,15rem)] leading-[0.86]" aria-hidden="true">
        <span className="outline-num">{step.number}</span>
        <motion.span className="absolute inset-0 text-brass" style={{ clipPath: reduced ? 'none' : fill }}>
          {step.number}
        </motion.span>
      </motion.div>
      <Reveal x={right ? 40 : -40} y={0}>
        <h3 className="t-h3 mt-4">{step.title}</h3>
        <p className={cn('mt-3 max-w-sm text-bark', !right && 'lg:ml-auto')}>{step.text}</p>
      </Reveal>
    </li>
  )
}

export default function Process() {
  const track = useRef(null)
  const path = useRef(null)
  const [boxRef, { width, height }] = useSize()
  const desktop = useIsDesktop()
  const reduced = useReducedMotionSafe()
  const d = useMemo(() => wave(width, height, desktop), [width, height, desktop])
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 62%', 'end 62%'] })
  const dotX = useMotionValue(0)
  const dotY = useMotionValue(0)

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const node = path.current
    if (!node || !height) return
    const point = node.getPointAtLength(p * node.getTotalLength())
    dotX.set(point.x)
    dotY.set(point.y)
  })

  return (
    <section data-theme="light" className="sheet section-y relative z-10 overflow-clip bg-ivory text-ink">
      <div className="shell">
        <SplitWords text="How we *work*" tone="light" className="t-h2 lg:text-center" />
        <div ref={track} className="mt-10 lg:mt-16">
          <div ref={boxRef} className="relative">
            <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden="true">
              <path d={d} stroke="#D3C9B4" strokeWidth="1.5" />
              <motion.path ref={path} d={d} stroke="#A98745" strokeWidth="2" style={{ pathLength: reduced ? 1 : scrollYProgress }} />
              {!reduced && (
                <motion.g style={{ x: dotX, y: dotY }}>
                  <circle r="16" fill="#D9825B" opacity="0.2" />
                  <circle r="5" fill="#D9825B" />
                </motion.g>
              )}
            </svg>
            <ol className="relative">
              {steps.map((step, i) => (
                <Step key={step.number} step={step} index={i} progress={scrollYProgress} reduced={reduced} />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
