import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import floorplans from '../../data/floorplans'
import useReveal from '../../hooks/useReveal'
import { easeInOut } from '../../lib/easing'
import Reveal from '../ui/Reveal'
import Segmented from '../ui/Segmented'
import SplitWords from '../ui/SplitWords'

const levels = [
  { value: 0, label: 'Level 1' },
  { value: 1, label: 'Level 2' },
]

export default function FloorPlan({ property }) {
  const [level, setLevel] = useState(0)
  const [switched, setSwitched] = useState(false)
  const [ref, shown] = useReveal()
  const plan = floorplans[property.floorPlan][level]
  const total = switched ? 0.8 : 2.4
  const each = total / (1 + (plan.groups.length - 1) * 0.4)

  return (
    <section data-theme="light" className="sheet relative z-10 bg-ivory text-ink">
      <div className="shell grid gap-12 py-24 lg:grid-cols-[1fr_2fr] lg:gap-20 lg:py-36">
        <div className="lg:pt-10">
          <SplitWords text="The *plan*" tone="light" className="t-h2" />
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-xs text-bark">
              {property.area.toLocaleString('en-US')} sq ft over two principal levels, drawn as you would walk them.
            </p>
            <Segmented
              options={levels}
              value={level}
              onChange={(value) => {
                setSwitched(true)
                setLevel(value)
              }}
              label="Floor"
              tone="light"
              className="mt-8"
            />
          </Reveal>
        </div>
        <div ref={ref}>
          <svg viewBox="0 0 800 520" className="w-full" fill="none" role="img" aria-label={`Level ${level + 1}: ${plan.labels.map(([l]) => l).join(', ')}`}>
            <AnimatePresence mode="wait">
              {shown && (
                <motion.g key={level} initial="hidden" animate="drawn" exit="erased">
                  {plan.groups.map((group, g) =>
                    group.map((d) => (
                      <motion.path
                        key={d}
                        d={d}
                        stroke={g === 0 ? '#0A0F0D' : g === 1 ? '#7E6228' : '#3A3D38'}
                        strokeWidth={g === 0 ? 3.5 : g === 1 ? 2.5 : 1.6}
                        strokeLinejoin="round"
                        variants={{
                          hidden: { pathLength: 0, opacity: 0 },
                          drawn: {
                            pathLength: 1,
                            opacity: 1,
                            transition: { pathLength: { duration: each, ease: easeInOut, delay: g * each * 0.4 }, opacity: { duration: 0.01, delay: g * each * 0.4 } },
                          },
                          erased: { pathLength: 0, opacity: 0, transition: { pathLength: { duration: 0.4, ease: easeInOut }, opacity: { duration: 0.05, delay: 0.36 } } },
                        }}
                      />
                    )),
                  )}
                  {plan.labels.map(([label, x, y], i) => (
                    <motion.text
                      key={`${label}-${x}-${y}`}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      className="fill-ink font-display text-[26px] lg:text-[21px]"
                      variants={{
                        hidden: { opacity: 0 },
                        drawn: { opacity: 1, transition: { duration: 0.5, delay: total * 0.9 + i * 0.05 } },
                        erased: { opacity: 0, transition: { duration: 0.15 } },
                      }}
                    >
                      {label}
                    </motion.text>
                  ))}
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
        </div>
      </div>
    </section>
  )
}
