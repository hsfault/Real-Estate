import { AnimatePresence, motion } from 'framer-motion'
import useReveal from '../../hooks/useReveal'
import { easeInOut, easeOut } from '../../lib/easing'
import MagneticButton from '../ui/MagneticButton'
import Reveal from '../ui/Reveal'

const factsOf = (p) => [
  ['Beds', p.beds],
  ['Baths', p.baths],
  ['Area', `${p.area.toLocaleString('en-US')} sq ft`],
  ['Year', p.year],
]

/** Desktop: typography beside the story, divided by lines that draw themselves. */
export default function FactsRail({ property, onRequest }) {
  const [ref, shown] = useReveal()
  return (
    <aside className="hidden lg:block" aria-label="Key facts">
      <div ref={ref} className="sticky top-28">
        <Reveal>
          <p className="text-sm text-umber">Price</p>
          <p className="font-display text-4xl leading-tight">{property.priceLabel}</p>
          {property.rent && <p className="text-sm text-umber">or {property.rent.priceLabel}</p>}
        </Reveal>
        <dl className="mt-6">
          {factsOf(property).map(([label, value], i) => (
            <div key={label}>
              <motion.div
                className="h-px origin-left bg-umber/50"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: shown ? 1 : 0 }}
                transition={{ duration: 0.9, ease: easeInOut, delay: i * 0.08 }}
              />
              <Reveal delay={0.1 + i * 0.07} y={12} className="flex items-baseline justify-between py-3">
                <dt className="text-sm text-umber">{label}</dt>
                <dd className="font-display text-2xl">{value}</dd>
              </Reveal>
            </div>
          ))}
        </dl>
        <MagneticButton onClick={onRequest} className="mt-6 w-full">
          Request viewing
        </MagneticButton>
      </div>
    </aside>
  )
}

/** Phones and tablets: the same facts as a strip you can slide. */
export function FactsStrip({ property }) {
  return (
    <dl className="no-bar flex gap-10 overflow-x-auto px-5 pt-12 sm:px-6 md:justify-between lg:hidden" tabIndex={0} aria-label="Key facts">
      {factsOf(property).map(([label, value]) => (
        <div key={label} className="shrink-0">
          <dt className="text-sm text-umber">{label}</dt>
          <dd className="font-display text-3xl whitespace-nowrap">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ViewingBar({ show, onRequest }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-0 bottom-0 z-50 bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden"
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.45, ease: easeOut }}
        >
          <button type="button" onClick={onRequest} className="h-14 w-full bg-brass font-semibold text-ink active:opacity-90">
            Request viewing
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
