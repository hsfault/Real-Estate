import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import useMediaQuery, { useIsDesktop } from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { easeOut } from '../../lib/easing'
import { cn } from '../../lib/utils'
import ArchImage from '../ui/ArchImage'
import MaskReveal from '../ui/MaskReveal'

const tiles = [
  { shape: 'arch', ratio: 'aspect-[3/4]' },
  { shape: 'corner', ratio: 'aspect-[4/5]' },
  { shape: 'pill', ratio: 'aspect-[2/3]' },
  { shape: 'oval', ratio: 'aspect-square' },
  { shape: 'corner-alt', ratio: 'aspect-[3/4]' },
  { shape: 'arch', ratio: 'aspect-[2/3]' },
]
const offsets = ['', 'mt-28', 'mt-12']
const speeds = [-70, 0, 70] // extra travel per column: roughly 0.9, 1.0 and 1.1 of scroll speed

function Tile({ ref, property, tile, order, mode, align }) {
  const price = mode === 'rent' ? property.rent.priceLabel : property.priceLabel
  const round = tile.shape === 'oval' || tile.shape === 'pill'
  return (
    <motion.li
      ref={ref}
      layout
      className={align}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut, delay: order * 0.06 } }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
    >
      <Link to={`/properties/${property.slug}`} className="block transition-transform active:scale-[0.97]">
        <MaskReveal className={cn('w-full', tile.ratio)}>
          <ArchImage src={property.image} alt={`${property.name}, ${property.location}`} shape={tile.shape} className="h-full w-full">
            <div className="scrim absolute inset-x-0 bottom-0 h-3/5" />
            <div className={cn('absolute inset-x-0 bottom-0', round ? 'px-[16%] pb-[18%] text-center' : 'p-7', tile.shape === 'corner' && 'pl-20 md:pl-32')}>
              <h2 className="font-display text-[clamp(1.6rem,2.5vw,2.6rem)] leading-none">{property.name}</h2>
              <p className="mt-2 text-sm text-ivory">{price}</p>
            </div>
          </ArchImage>
        </MaskReveal>
      </Link>
    </motion.li>
  )
}

function Column({ children, progress, travel, className }) {
  const y = useTransform(progress, [0, 1], [travel, -travel])
  return (
    <motion.ul className={cn('grid flex-1 content-start gap-8 lg:gap-12', className)} style={{ y }}>
      {children}
    </motion.ul>
  )
}

export default function ListingMosaic({ items, mode }) {
  const box = useRef(null)
  const desktop = useIsDesktop()
  const tablet = useMediaQuery('(min-width: 768px)')
  const reduced = useReducedMotionSafe()
  const count = desktop ? 3 : tablet ? 2 : 1
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'end start'] })
  const columns = useMemo(
    () => Array.from({ length: count }, (_, c) => items.map((p, i) => ({ property: p, i })).filter(({ i }) => i % count === c)),
    [items, count],
  )
  const single = count === 1

  return (
    <div ref={box} className="flex gap-8 overflow-x-clip pt-8 pb-16 lg:gap-12">
      {columns.map((column, c) => (
        <Column key={`${count}-${c}`} progress={scrollYProgress} travel={single || reduced ? 0 : speeds[c]} className={single ? 'gap-14' : offsets[c]}>
          <AnimatePresence mode="popLayout">
            {column.map(({ property, i }) => (
              <Tile
                key={property.slug}
                property={property}
                tile={tiles[i % tiles.length]}
                order={i}
                mode={mode}
                align={single ? (i % 2 ? 'ml-auto w-[70%]' : 'w-[85%]') : undefined}
              />
            ))}
          </AnimatePresence>
        </Column>
      ))}
    </div>
  )
}
