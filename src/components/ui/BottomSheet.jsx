import { AnimatePresence, motion } from 'framer-motion'
import { createPortal } from 'react-dom'
import useDialog from '../../hooks/useDialog'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import useScrollLock from '../../hooks/useScrollLock'
import { easeOut } from '../../lib/easing'
import { Close } from './Icons'

/** Mobile counterpart of popovers, filters and the viewing drawer. `side` turns it into a right-hand drawer. */
export default function BottomSheet({ open, onClose, title, side = false, children }) {
  const reduced = useReducedMotionSafe()
  const ref = useDialog(open, onClose)
  useScrollLock(open)
  const axis = side ? 'x' : 'y'
  const away = reduced ? { opacity: 0 } : { [axis]: '100%' }
  const home = reduced ? { opacity: 1 } : { [axis]: '0%' }
  const transition = { duration: reduced ? 0.3 : side ? 0.6 : 0.45, ease: easeOut }

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="scrim"
          className="fixed inset-0 z-[80] bg-ink/75"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        />
      )}
      {open && (
        <motion.div
          key="panel"
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          data-lenis-prevent
          className={
            side
              ? 'fixed inset-y-0 right-0 z-[81] w-full max-w-xl overflow-y-auto overscroll-contain rounded-l-[48px] bg-pine px-12 py-12 text-ivory'
              : 'fixed inset-x-0 bottom-0 z-[81] max-h-[88svh] overflow-y-auto overscroll-contain rounded-t-[28px] bg-pine px-5 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] text-ivory'
          }
          initial={away}
          animate={home}
          exit={away}
          transition={transition}
        >
          <div className="flex items-center justify-between gap-4 pb-4">
            <p className="t-eyebrow text-brass">{title}</p>
            <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid h-11 w-11 place-items-center">
              <Close />
            </button>
          </div>
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
