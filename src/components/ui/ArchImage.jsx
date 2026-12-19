import { motion, useScroll, useTransform } from 'framer-motion'
import { memo, useRef } from 'react'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { cn, shapeClass } from '../../lib/utils'
import SmartImage from './SmartImage'

/** Image inside an organic mask, drifting slightly against the scroll. */
function ArchImage({ src, alt, shape = 'arch', position, zoom, eager, className, parallax = 8, children }) {
  const ref = useRef(null)
  const reduced = useReducedMotionSafe()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const shift = reduced ? 0 : parallax
  const y = useTransform(scrollYProgress, [0, 1], [`${-shift}%`, `${shift}%`])

  return (
    <div ref={ref} className={cn('zoom-host relative overflow-hidden', shapeClass[shape], className)}>
      <div className="zoom absolute inset-0">
        <motion.div className="absolute inset-0" style={{ y, scale: 1.18 }}>
          <SmartImage src={src} alt={alt} position={position} zoom={zoom} eager={eager} />
        </motion.div>
      </div>
      {children}
    </div>
  )
}
export default memo(ArchImage)
