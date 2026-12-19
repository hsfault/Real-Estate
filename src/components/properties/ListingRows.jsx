import { AnimatePresence, motion, useSpring } from 'framer-motion'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useIsFinePointer from '../../hooks/useIsFinePointer'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useReveal from '../../hooks/useReveal'
import { easeInOut, easeOut } from '../../lib/easing'
import { clamp, cn, pad } from '../../lib/utils'
import ArchImage from '../ui/ArchImage'
import MaskReveal from '../ui/MaskReveal'
import HoverPreview from './HoverPreview'

const PREVIEW = 280
const follow = { stiffness: 140, damping: 22, mass: 0.6 }

function Row({ ref, property, index, mode, onEnter, dimmed }) {
  const [lineRef, drawn] = useReveal({ margin: '0px 0px -6% 0px' })
  const price = mode === 'rent' ? property.rent.priceLabel : property.priceLabel
  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: easeOut, delay: index * 0.06 } }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
      transition={{ layout: { duration: 0.6, ease: easeOut } }}
    >
      <Link
        to={`/properties/${property.slug}`}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onEnter(property.slug)}
        className={cn(
          'group grid grid-cols-[38%_1fr] items-center gap-5 py-7 transition-[opacity,transform] duration-300 active:scale-[0.98] lg:grid-cols-[1fr_auto] lg:items-baseline lg:gap-8 lg:py-10 lg:active:scale-100',
          dimmed && 'lg:opacity-60',
        )}
      >
        <MaskReveal className="aspect-[3/4] lg:hidden">
          <ArchImage src={property.image} alt="" shape={index % 2 ? 'pill' : 'arch'} className="h-full w-full" />
        </MaskReveal>
        <div className="transition-transform duration-500 ease-out-lumen lg:flex lg:items-baseline lg:gap-10 lg:group-hover:translate-x-4">
          <span className="text-sm font-semibold text-brass tabular-nums lg:w-10">{pad(index + 1)}</span>
          <div>
            <h2 className="font-display text-[clamp(2rem,8.6vw,3.6rem)] leading-[0.98] transition-colors duration-300 group-hover:text-brass group-focus-visible:text-brass lg:text-[clamp(2.5rem,5.1vw,6rem)]">
              {property.name}
            </h2>
            <p className="mt-2 text-sm text-mist">
              {property.location} · {property.type}
              <span className="max-sm:block">
                <span className="max-sm:hidden"> · </span>
                {property.beds} bd, {property.baths} ba
              </span>
            </p>
            <p className="mt-2 font-display text-2xl lg:hidden">{price}</p>
          </div>
        </div>
        <p className="hidden text-right font-display text-3xl lg:block">{price}</p>
      </Link>
      <motion.div
        ref={lineRef}
        className="h-px origin-left bg-stone/50"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: drawn ? 1 : 0 }}
        transition={{ duration: 1.1, ease: easeInOut }}
      />
    </motion.li>
  )
}

export default function ListingRows({ items, mode }) {
  const box = useRef(null)
  const [hovered, setHovered] = useState(null)
  const fine = useIsFinePointer()
  const desktop = useIsDesktop()
  const preview = fine && desktop
  const x = useSpring(0, follow)
  const y = useSpring(0, follow)

  // The picture follows the pointer inside the empty lane between names and prices, so it never covers text.
  const onPointerMove = (event) => {
    if (!preview) return
    const bounds = box.current.getBoundingClientRect()
    const lane = [bounds.width * 0.57, bounds.width * 0.83 - PREVIEW]
    const nextX = clamp(event.clientX - bounds.left + 36, Math.min(...lane), Math.max(...lane))
    const nextY = event.clientY - bounds.top
    if (!hovered) {
      x.jump(nextX)
      y.jump(nextY)
    }
    x.set(nextX)
    y.set(nextY)
  }
  const active = preview ? items.find((p) => p.slug === hovered) : null

  return (
    <div ref={box} className="relative" onPointerMove={onPointerMove} onPointerLeave={() => setHovered(null)}>
      <ul className="relative z-10">
        <AnimatePresence mode="popLayout">
          {items.map((property, i) => (
            <Row
              key={property.slug}
              property={property}
              index={i}
              mode={mode}
              onEnter={setHovered}
              dimmed={Boolean(active) && active.slug !== property.slug}
            />
          ))}
        </AnimatePresence>
      </ul>
      {preview && <HoverPreview property={active} x={x} y={y} />}
    </div>
  )
}
