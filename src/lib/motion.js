import { easeInOut, easeOut } from './easing'

export const viewport = { once: true, margin: '-12% 0px -12% 0px' }

/** Parent/child pair for lists that arrive one after another. */
export const staggerParent = (each = 0.07, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren: delay } },
})
export const staggerChild = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: easeOut } },
}

/** Text that swaps vertically inside an overflow-hidden mask. */
export const maskSwap = {
  initial: { y: '105%' },
  animate: { y: '0%', transition: { duration: 0.6, ease: easeOut } },
  exit: { y: '-105%', transition: { duration: 0.35, ease: easeInOut } },
}

export const softSwap = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.25 } },
}
