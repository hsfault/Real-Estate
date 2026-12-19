import { motion } from 'framer-motion'
import { easeOut } from '../../lib/easing'

/** A brass key slides into its lock, turns a quarter, and the lock answers with one pulse. */
export default function KeyTurn() {
  return (
    <div className="grid h-full min-h-64 place-items-center" role="status" aria-label="Sending your brief">
      <svg viewBox="0 0 420 220" className="w-full max-w-md" fill="none" stroke="#C8A96A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.g
          style={{ transformBox: 'view-box', transformOrigin: '300px 110px' }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: [0.9, 1, 1, 1.09, 1] }}
          transition={{ opacity: { duration: 0.3 }, scale: { duration: 1.75, times: [0, 0.2, 0.78, 0.88, 1], ease: 'easeOut' } }}
        >
          <circle cx="300" cy="110" r="66" />
          <circle cx="300" cy="110" r="54" strokeOpacity="0.4" />
        </motion.g>
        <motion.g
          style={{ transformBox: 'view-box', transformOrigin: '300px 110px' }}
          initial={{ rotate: 0 }}
          animate={{ rotate: 90 }}
          transition={{ type: 'spring', stiffness: 160, damping: 15, delay: 0.95 }}
        >
          <circle cx="300" cy="103" r="11" />
          <path d="M295 113L290 136H310L305 113" />
          <motion.g initial={{ x: -190, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease: easeOut, delay: 0.1 }}>
            <circle cx="150" cy="110" r="30" fill="#0A0F0D" />
            <circle cx="150" cy="110" r="15" />
            <path d="M180 110H302M262 110V126M276 110V122M290 110V128" />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  )
}
