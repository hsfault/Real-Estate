import { motion } from 'framer-motion'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import useReveal from '../../hooks/useReveal'
import { easeOut } from '../../lib/easing'

/** Uncovers its child from the bottom edge up while the child settles from 1.25 to 1. */
export default function MaskReveal({ children, className, delay = 0, show }) {
  const [ref, seen] = useReveal()
  const reduced = useReducedMotionSafe()
  const visible = show ?? seen

  if (reduced) {
    return (
      <motion.div
        ref={ref}
        className={className}
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.div>
    )
  }
  return (
    <div ref={ref} className={className}>
      <motion.div
        className="h-full w-full overflow-hidden"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={{ clipPath: visible ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
        transition={{ duration: 1.2, ease: easeOut, delay }}
      >
        <motion.div
          className="h-full w-full"
          initial={{ scale: 1.25 }}
          animate={{ scale: visible ? 1 : 1.25 }}
          transition={{ duration: 1.4, ease: easeOut, delay }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  )
}
