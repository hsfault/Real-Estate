import { motion } from 'framer-motion'
import { useMemo } from 'react'
import useReveal from '../../hooks/useReveal'
import { hill } from '../../lib/contours'
import { easeInOut, easeOut } from '../../lib/easing'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

const ends = [
  [24, 20],
  [78, 16],
  [80, 80],
  [22, 78],
]

export default function MiniMap({ property }) {
  const [ref, shown] = useReveal()
  const seed = property.slug.length // gives every address its own terrain
  const lines = useMemo(
    () => [...hill(330, 300, 280, 7, seed), ...hill(640, 170, 170, 4, seed + 3), ...hill(90, 480, 150, 3, seed + 5)],
    [seed],
  )
  return (
    <section data-theme="dark" className="sheet relative z-10 overflow-clip bg-ink text-ivory">
      <div className="shell grid gap-12 py-24 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-20 lg:py-32">
        <div>
          <SplitWords text={`Close to what *matters*`} className="t-h2" />
          <Reveal delay={0.2}>
            <p className="mt-6 text-mist">{property.region}</p>
          </Reveal>
        </div>
        <div ref={ref} className="relative aspect-[4/5] sm:aspect-[8/6]">
          <div className="anim-map absolute inset-0" aria-hidden="true">
            <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full overflow-visible" fill="none">
              {lines.map((d, i) => (
                <motion.path
                  key={d}
                  d={d}
                  stroke={i === 3 ? '#C8A96A' : '#3C4F46'}
                  strokeWidth="1.2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={shown ? { pathLength: 1, opacity: 1 } : undefined}
                  transition={{ pathLength: { duration: 2, ease: easeInOut, delay: i * 0.05 }, opacity: { duration: 0.1, delay: i * 0.05 } }}
                />
              ))}
            </svg>
          </div>
          <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
            {property.nearby.map((place, i) => (
              <motion.line
                key={place.label}
                x1="50%"
                y1="50%"
                x2={`${ends[i][0]}%`}
                y2={`${ends[i][1]}%`}
                stroke="#C8A96A"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={shown ? { pathLength: 1, opacity: 1 } : undefined}
                transition={{ pathLength: { duration: 1, ease: easeInOut, delay: 1 + i * 0.15 }, opacity: { duration: 0.01, delay: 1 + i * 0.15 } }}
              />
            ))}
          </svg>
          <div className="absolute top-1/2 left-1/2" aria-hidden="true">
            <span className="anim-ring absolute -top-3 -left-3 h-6 w-6 rounded-full border border-ember" />
            <span className="absolute -top-2 -left-2 h-4 w-4 rounded-full bg-ember" />
          </div>
          <ul>
            {property.nearby.map((place, i) => (
              <li key={place.label} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${ends[i][0]}%`, top: `${ends[i][1]}%` }}>
                <motion.p
                  className="bg-ink px-3 py-1 text-center leading-tight whitespace-nowrap"
                  initial={{ opacity: 0, y: 10 }}
                  animate={shown ? { opacity: 1, y: 0 } : undefined}
                  transition={{ duration: 0.6, ease: easeOut, delay: 1.8 + i * 0.15 }}
                >
                  <span className="font-display text-2xl text-brass">{place.minutes} min</span>
                  <span className="block text-sm text-mist">{place.label}</span>
                </motion.p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
