import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import useMediaQuery from '../../hooks/useMediaQuery'
import { easeOut } from '../../lib/easing'
import { cn } from '../../lib/utils'
import BottomSheet from './BottomSheet'

/** Dropdown on larger screens, bottom sheet on phones. Wrap the trigger and panel in a relative element. */
export default function Popover({ open, onClose, title, placement = 'top', children }) {
  const wide = useMediaQuery('(min-width: 768px)')
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!open || !wide || !node) return undefined
    const host = node.parentElement
    const opener = host.querySelector('button')
    const buttons = () => [...node.querySelectorAll('button')]
    const first = node.querySelector('[aria-pressed="true"]') ?? buttons()[0]
    first?.focus({ preventScroll: true })

    const onDown = (event) => {
      if (!host.contains(event.target)) onClose()
    }
    const onKey = (event) => {
      if (event.key === 'Escape') {
        onClose()
        opener?.focus({ preventScroll: true })
      }
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
      if (!step) return
      event.preventDefault()
      const list = buttons()
      list[(list.indexOf(document.activeElement) + step + list.length) % list.length]?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, wide, onClose])

  if (!wide) {
    return (
      <BottomSheet open={open} onClose={onClose} title={title}>
        {children}
      </BottomSheet>
    )
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          className={cn(
            'lift-dark absolute z-30 min-w-56 rounded-[28px] border border-moss bg-pine p-3 text-ivory',
            placement === 'top' ? 'bottom-full left-0 mb-3 origin-bottom-left' : 'top-full right-0 mt-3 origin-top-right',
          )}
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.25, ease: easeOut }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
