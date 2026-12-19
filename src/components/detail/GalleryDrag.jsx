import { AnimatePresence, motion, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import useIsFinePointer from '../../hooks/useIsFinePointer'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useDragStrip from '../../hooks/useDragStrip'
import { springSoft } from '../../lib/easing'
import { clamp, cn, shapeClass } from '../../lib/utils'
import { ArrowLeft, ArrowRight } from '../ui/Icons'
import SmartImage from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'

const frames = [
  { shape: 'corner', size: 'w-[46vw] h-[64vh]', lift: '' },
  { shape: 'arch', size: 'w-[23vw] h-[56vh]', lift: 'translate-y-[4vh]' },
  { shape: 'oval', size: 'w-[30vw] h-[52vh]', lift: '-translate-y-[3vh]' },
  { shape: 'pill', size: 'w-[20vw] h-[62vh]', lift: 'translate-y-[1vh]' },
  { shape: 'corner-alt', size: 'w-[34vw] h-[54vh]', lift: 'translate-y-[5vh]' },
  { shape: 'arch', size: 'w-[27vw] h-[64vh]', lift: '' },
]
const altFor = (property, i) => (i === 5 ? 'Living room at dusk' : `${property.name}, view ${i + 1}`)

function Frame({ photo, frame, alt, x, view }) {
  const ref = useRef(null)
  const [center, setCenter] = useState(0)
  useEffect(() => {
    const node = ref.current
    setCenter(node.offsetLeft + node.offsetWidth / 2)
  }, [view])
  const shift = useTransform(x, (v) => (view ? `${clamp(((center + v) / view - 0.5) * -14, -10, 10)}%` : '0%'))
  return (
    <div ref={ref} className={cn('relative shrink-0 overflow-hidden', frame.size, frame.lift, shapeClass[frame.shape])}>
      <motion.div className="pointer-events-none absolute inset-0" style={{ x: shift, scale: 1.24 }}>
        <SmartImage {...photo} alt={alt} />
      </motion.div>
    </div>
  )
}

function DragGallery({ property }) {
  const { viewRef, trackRef, x, progress, view, dragProps, onKeyDown, moveTo } = useDragStrip()
  const [touched, setTouched] = useState(false)
  const nudge = (direction) => moveTo(x.get() + direction * view * 0.5)
  return (
    <>
      <div
        ref={viewRef}
        className="relative overflow-x-clip py-12"
        role="region"
        aria-label="Photographs. Use the left and right arrow keys."
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <motion.div
          ref={trackRef}
          {...dragProps}
          onDragStart={() => setTouched(true)}
          className="flex w-max cursor-grab items-center gap-[2.5vw] px-12 active:cursor-grabbing"
        >
          {property.gallery.map((photo, i) => (
            <Frame key={i} photo={photo} frame={frames[i % frames.length]} alt={altFor(property, i)} x={x} view={view} />
          ))}
        </motion.div>
        <AnimatePresence>
          {!touched && (
            <motion.span
              className="shape-oval pointer-events-none absolute top-1/2 left-12 -mt-11 -ml-4 grid h-22 w-22 place-items-center bg-brass text-sm font-semibold text-ink"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={springSoft}
              aria-hidden="true"
            >
              Drag
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="shell flex items-center gap-6">
        <div className="h-px flex-1 bg-moss">
          <motion.div className="h-full origin-left bg-brass" style={{ scaleX: progress }} />
        </div>
        <button type="button" onClick={() => nudge(1)} aria-label="Previous photographs" className="fill-btn shape-oval grid h-11 w-11 place-items-center border border-brass">
          <ArrowLeft />
        </button>
        <button type="button" onClick={() => nudge(-1)} aria-label="More photographs" className="fill-btn shape-oval grid h-11 w-11 place-items-center border border-brass">
          <ArrowRight />
        </button>
      </div>
    </>
  )
}

function SwipeGallery({ property }) {
  return (
    <ul className="no-bar mt-10 flex snap-x snap-mandatory items-center gap-5 overflow-x-auto px-5 sm:px-6" tabIndex={0} aria-label="Photographs">
      {property.gallery.map((photo, i) => (
        <li key={i} className={cn('relative h-[58svh] w-[76vw] shrink-0 snap-center overflow-hidden md:w-[44vw]', shapeClass[frames[i % frames.length].shape])}>
          <SmartImage {...photo} alt={altFor(property, i)} />
        </li>
      ))}
    </ul>
  )
}

export default function GalleryDrag({ property }) {
  const desktop = useIsDesktop()
  const fine = useIsFinePointer()
  return (
    <section data-theme="dark" className="sheet relative z-10 overflow-x-clip bg-ink py-24 text-ivory lg:py-28">
      <div className="shell">
        <SplitWords text="Room by *room*" className="t-h2" />
      </div>
      {desktop && fine ? <DragGallery property={property} /> : <SwipeGallery property={property} />}
    </section>
  )
}
