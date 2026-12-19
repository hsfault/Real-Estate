import { AnimatePresence, motion } from 'framer-motion'
import { easeOut } from '../../lib/easing'
import SmartImage from '../ui/SmartImage'

export default function HoverPreview({ property, x, y }) {
  return (
    <motion.div className="pointer-events-none absolute top-0 left-0 z-0" style={{ x, y }} aria-hidden="true">
      <AnimatePresence>
        {property && (
          <motion.div
            key="frame"
            className="shape-arch lift-dark absolute -top-[190px] h-[380px] w-[280px] overflow-hidden bg-moss"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.86 }}
            transition={{ duration: 0.45, ease: easeOut }}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={property.slug}
                className="absolute inset-0"
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-30%' }}
                transition={{ duration: 0.6, ease: easeOut }}
              >
                <SmartImage src={property.image} eager />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
