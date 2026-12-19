import { AnimatePresence, motion } from 'framer-motion'
import { memo, useState } from 'react'
import locations from '../../data/locations'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useReveal from '../../hooks/useReveal'
import { easeInOut, easeOut } from '../../lib/easing'
import { contour, hill } from '../../lib/contours'
import { maskSwap, softSwap } from '../../lib/motion'
import { cn } from '../../lib/utils'
import Counter from '../ui/Counter'
import Reveal from '../ui/Reveal'
import SmartImage from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'
import UnderlineLink from '../ui/UnderlineLink'

const lines = [
  ...hill(250, 330, 250, 7, 1).map((d, i) => ({ d, brass: i === 4 })),
  ...hill(620, 560, 270, 8, 4).map((d, i) => ({ d, brass: i === 2 })),
  ...hill(560, 190, 150, 4, 7).map((d) => ({ d })),
  { d: contour(410, 410, 400, 2.4, 0.14, 18) },
  { d: contour(410, 410, 440, 2.6, 0.14, 18) },
]

const Contours = memo(function Contours({ drawn }) {
  return (
    <div className="anim-map absolute -inset-[4%]" aria-hidden="true">
      <svg viewBox="0 0 800 800" className="h-full w-full overflow-visible" fill="none">
        {lines.map(({ d, brass }, i) => (
          <motion.path
            key={d}
            d={d}
            stroke={brass ? '#C8A96A' : '#3C4F46'}
            strokeOpacity={brass ? 0.75 : 1}
            strokeWidth="1.2"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={drawn ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ pathLength: { duration: 2, ease: easeInOut, delay: i * 0.05 }, opacity: { duration: 0.1, delay: i * 0.05 } }}
          />
        ))}
      </svg>
    </div>
  )
})

export default function LocationsMap() {
  const [active, setActive] = useState(0)
  const [mapRef, drawn] = useReveal()
  const desktop = useIsDesktop()
  const city = locations[active]

  return (
    <section data-theme="dark" className="sheet section-y relative z-10 overflow-clip bg-ink text-ivory">
      <div className="shell">
        <SplitWords text="Where we *place* you" className="t-h2" />
        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[5fr_6fr] lg:items-center lg:gap-16">
          <div ref={mapRef} className="relative aspect-square lg:order-2">
            <Contours drawn={drawn} />
            {desktop && drawn && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                <AnimatePresence>
                  <motion.line
                    key={city.city}
                    x1={`${city.x}%`}
                    y1={`${city.y}%`}
                    x2="-10%"
                    y2="50%"
                    stroke="#C8A96A"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.9, ease: easeInOut }}
                  />
                </AnimatePresence>
              </svg>
            )}
            <ul>
              {locations.map((l, i) => {
                const on = i === active
                return (
                  <li key={l.city} className="absolute" style={{ left: `${l.x}%`, top: `${l.y}%` }}>
                    <motion.button
                      type="button"
                      className="absolute -top-[22px] -left-[22px] grid h-11 w-11 place-items-center rounded-full"
                      aria-pressed={on}
                      aria-label={`Show ${l.city}`}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      initial={{ scale: 0 }}
                      animate={{ scale: drawn ? (on ? 1.35 : 1) : 0 }}
                      transition={{ duration: 0.5, ease: easeOut, delay: drawn && !on ? 0 : 0.1 }}
                    >
                      <span className="anim-ring absolute h-4 w-4 rounded-full border border-brass" style={{ animationDelay: `${i * -0.4}s` }} />
                      <span className={cn('h-2.5 w-2.5 rounded-full transition-colors', on ? 'bg-ember' : 'bg-brass')} />
                    </motion.button>
                    <span className={cn('pointer-events-none absolute top-3 left-4 text-xs font-medium whitespace-nowrap transition-colors', on ? 'text-brass' : 'text-mist')}>
                      {l.city}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="relative min-h-[34rem] lg:order-1" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={city.city}>
                <div className="overflow-hidden pb-3">
                  <motion.h3 className="font-display text-[clamp(4rem,10vw,8.5rem)] leading-[0.9] tracking-[-0.02em]" {...maskSwap}>
                    {city.city}
                  </motion.h3>
                </div>
                <motion.div {...softSwap} className="mt-5 grid grid-cols-[1fr_auto] items-end gap-8">
                  <div>
                    <p className="max-w-xs text-mist">{city.description}</p>
                    <p className="mt-6 font-display text-5xl text-brass">
                      <Counter to={city.listings} duration={1.1} />
                    </p>
                    <p className="text-sm text-mist">residences in {city.city}</p>
                  </div>
                  <div className="shape-arch relative h-64 w-40 overflow-hidden sm:h-80 sm:w-56">
                    <SmartImage src={city.image} alt={`A LUMEN residence in ${city.city}`} />
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <Reveal className="mt-10">
          <UnderlineLink to="/locations" arrow rest="line" className="font-medium text-brass">
            Explore all locations
          </UnderlineLink>
        </Reveal>
      </div>
    </section>
  )
}
