import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import properties from '../../data/properties'
import { springSoft } from '../../lib/easing'
import { maskSwap, softSwap } from '../../lib/motion'
import { ArrowLeft, ArrowRight } from '../ui/Icons'
import SmartImage from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'
import UnderlineLink from '../ui/UnderlineLink'

const pose = [
  { scale: 1, rotate: 0, y: 0 },
  { scale: 0.94, rotate: 4, y: -22 },
  { scale: 0.88, rotate: -4, y: -42 },
  { scale: 0.82, rotate: 2, y: -58 },
]

export default function SimilarDeck({ current }) {
  const deck = useMemo(() => {
    const here = properties.find((p) => p.slug === current)
    const alike = (p) => (p.type === here.type ? 0 : 1)
    return properties.filter((p) => p.slug !== current).sort((a, b) => alike(a) - alike(b)).slice(0, 4)
  }, [current])
  const [top, setTop] = useState(0)
  const [move, setMove] = useState({ card: -1, direction: 1 })
  const size = deck.length
  const active = deck[top]

  const next = (direction) => {
    setMove({ card: top, direction })
    setTop((t) => (t + 1) % size)
  }
  const previous = () => {
    const card = (top - 1 + size) % size
    setMove({ card, direction: -1 })
    setTop(card)
  }

  return (
    <section data-theme="light" className="sheet relative z-10 overflow-clip bg-ivory text-ink">
      <div className="shell grid items-center gap-20 py-24 lg:grid-cols-2 lg:gap-20 lg:py-36">
        <div className="relative mx-auto mt-12 h-[26rem] w-[17rem] sm:h-[32rem] sm:w-[21rem] lg:order-2">
          {deck.map((property, i) => {
            const depth = (i - top + size) % size
            const { scale, rotate, y } = pose[depth]
            const travelling = move.card === i
            const side = move.direction * 320
            // The travelling card swings out sideways and changes layer while it is clear of the others.
            const layers = depth === 0 ? [0, 0, size, size] : [size, size, 0, 0]
            return (
              <motion.div
                key={property.slug}
                className="shape-arch lift-light absolute inset-0 cursor-grab overflow-hidden bg-moss active:cursor-grabbing"
                initial={false}
                animate={{
                  scale,
                  rotate,
                  y,
                  x: travelling ? [0, side, 0] : 0,
                  zIndex: travelling ? layers : size - depth,
                }}
                transition={{
                  ...springSoft,
                  x: { duration: 0.75, ease: 'easeInOut' },
                  zIndex: travelling ? { duration: 0.75, times: [0, 0.49, 0.5, 1], ease: 'linear' } : { duration: 0 },
                }}
                drag={depth === 0 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                onDragEnd={(_, info) => Math.abs(info.offset.x) > 70 && next(Math.sign(info.offset.x))}
                aria-hidden={depth !== 0}
              >
                <SmartImage src={property.image} alt={depth === 0 ? `${property.name}, ${property.location}` : ''} className="pointer-events-none" />
              </motion.div>
            )
          })}
        </div>
        <div>
          <SplitWords text="You may also *linger* here" tone="light" className="t-h2 max-w-[8em]" />
          <div className="mt-12 min-h-44" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={active.slug}>
                <div className="overflow-hidden pb-1">
                  <motion.h3 className="t-h3" {...maskSwap}>
                    {active.name}
                  </motion.h3>
                </div>
                <motion.div {...softSwap}>
                  <p className="mt-2 text-bark">
                    {active.location} · {active.priceLabel}
                  </p>
                  <UnderlineLink to={`/properties/${active.slug}`} arrow rest="line" className="mt-3 font-medium">
                    See this residence
                  </UnderlineLink>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={previous} aria-label="Previous residence" className="fill-btn shape-oval grid h-11 w-11 place-items-center border border-bronze">
              <ArrowLeft />
            </button>
            <button type="button" onClick={() => next(1)} aria-label="Next residence" className="fill-btn shape-oval grid h-11 w-11 place-items-center border border-bronze">
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
