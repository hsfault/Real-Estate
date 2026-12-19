import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

/** Endless row. Content is rendered twice and shifted by half. Pass `skew` to bend it with scroll speed. */
export default function Marquee({ children, reverse = false, speed = 48, skew, className }) {
  return (
    <div className={cn('marquee overflow-x-clip', className)}>
      <motion.div style={skew ? { skewX: skew } : undefined}>
        <div className="marquee-track" data-reverse={reverse} style={{ '--marquee-speed': `${speed}s` }}>
          <div className="flex shrink-0 items-center">{children}</div>
          <div className="flex shrink-0 items-center" aria-hidden="true">
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
