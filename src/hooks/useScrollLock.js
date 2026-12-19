import { useLenis } from 'lenis/react'
import { useEffect } from 'react'

let locks = 0

/** Locks page scroll while `active`. Nested locks (menu + transition) are counted. */
export default function useScrollLock(active) {
  const lenis = useLenis()
  useEffect(() => {
    if (!active) return undefined
    const root = document.documentElement
    locks += 1
    if (lenis) lenis.stop()
    else root.style.overflowY = 'hidden'
    return () => {
      locks -= 1
      if (locks > 0) return
      lenis?.start()
      root.style.overflowY = ''
    }
  }, [active, lenis])
}
