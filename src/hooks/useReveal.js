import { useInView } from 'framer-motion'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { viewport } from '../lib/motion'

/** False while the preloader or the transition curtain covers the page. */
export const ReadyContext = createContext(true)
export const useReady = () => useContext(ReadyContext)

/** True once the element has been seen on an uncovered page. Stays true afterwards. */
export default function useReveal(options) {
  const ref = useRef(null)
  const inView = useInView(ref, { ...viewport, ...options })
  const ready = useReady()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (inView && ready) setShown(true)
  }, [inView, ready])
  return [ref, shown]
}
