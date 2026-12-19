import { AnimatePresence, motion } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import useMediaQuery from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { ReadyContext } from '../../hooks/useReveal'
import useScrollLock from '../../hooks/useScrollLock'
import { easeInOut, easeOut } from '../../lib/easing'
import { nextFrames, wait } from '../../lib/utils'
import routes, { findRoute } from '../../routes'
import Footer from './Footer'
import Navbar from './Navbar'
import ScrollProgress from './ScrollProgress'

/** Once the first page has settled, fetch the other pages so the curtain never has to wait for the network. */
function warmRoutes() {
  routes.forEach((route) => route.load().catch(() => null))
}

const pages = routes.map((route) => ({ path: route.path, Page: lazy(route.load) }))

const CLOSED_BELOW = 'inset(100% 0% 0% 0%)'
const FULL = 'inset(0% 0% 0% 0%)'
const CLOSED_ABOVE = 'inset(0% 0% 100% 0%)'

/** The ink curtain between rooms. Text on it is always ivory on ink, and only while it covers the screen. */
function Curtain({ stage, label, duration, reduced }) {
  const covering = stage === 'cover'
  const sheet = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: covering ? 1 : 0 } }
    : { initial: { clipPath: CLOSED_BELOW }, animate: { clipPath: covering ? FULL : CLOSED_ABOVE } }
  return (
    <motion.div
      className="fixed inset-0 z-[90] grid place-items-center bg-ink px-5 text-center text-ivory"
      {...sheet}
      transition={{ duration, ease: easeInOut }}
      aria-hidden="true"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: covering ? 1 : 0 }}
        transition={covering ? { duration: 0.35, delay: duration * 0.82 } : { duration: 0.2 }}
      >
        <p className="t-h2">{label}</p>
        <motion.span
          className="mx-auto mt-5 block h-px w-40 bg-brass"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: covering ? 1 : 0 }}
          transition={{ duration: 0.5, ease: easeOut, delay: covering ? duration * 0.9 : 0 }}
        />
      </motion.div>
    </motion.div>
  )
}

/** Holds the old page until the curtain covers it, swaps, resets scroll, then lifts. `held` waits for the preloader. */
export default function PageTransition({ held }) {
  const location = useLocation()
  const [shown, setShown] = useState(location)
  const [curtain, setCurtain] = useState(null) // { stage: 'cover' | 'lift', label }
  const [ready, setReady] = useState(true)
  const shownPath = useRef(location.pathname)
  const curtainUp = useRef(false)
  const mainRef = useRef(null)
  const lenis = useLenis()
  const lenisRef = useRef(lenis)
  const reduced = useReducedMotionSafe()
  const phone = useMediaQuery('(max-width: 767px)')
  const duration = reduced ? 0.3 : phone ? 0.55 : 0.7
  const durationRef = useRef(duration)

  useEffect(() => {
    lenisRef.current = lenis
    durationRef.current = duration
  }, [lenis, duration])

  // Same page, new query string: no curtain, just pass it through.
  useEffect(() => {
    if (location.pathname === shownPath.current) setShown(location)
  }, [location])

  const target = useRef(location)
  useEffect(() => {
    target.current = location
  }, [location])

  useEffect(() => {
    if (location.pathname === shownPath.current && !curtainUp.current) return undefined
    let alive = true
    const route = findRoute(location.pathname)
    const seconds = durationRef.current

    const run = async () => {
      curtainUp.current = true
      setCurtain({ stage: 'cover', label: route.label })
      // A failed chunk load still lifts the curtain, so the visitor is never stuck behind it.
      await Promise.all([wait(seconds * 1000 + 320), route.load().catch(() => null)])
      if (!alive) return
      shownPath.current = target.current.pathname
      setReady(false)
      setShown(target.current)
      await nextFrames()
      if (!alive) return
      if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true, force: true })
      window.scrollTo(0, 0)
      mainRef.current?.focus({ preventScroll: true })
      await nextFrames()
      if (!alive) return
      setCurtain({ stage: 'lift', label: route.label })
      await wait(250)
      if (!alive) return
      setReady(true)
      await wait(seconds * 1000 - 200)
      if (!alive) return
      curtainUp.current = false
      setCurtain(null)
    }
    run()
    return () => {
      alive = false
    }
  }, [location.pathname])

  useEffect(() => {
    if (held) return undefined
    const id = setTimeout(warmRoutes, 2500)
    return () => clearTimeout(id)
  }, [held])

  useScrollLock(held || curtain?.stage === 'cover')
  const visible = ready && !held

  return (
    <ReadyContext.Provider value={visible}>
      <Navbar path={shown.pathname} />
      {shown.pathname !== '/contact' && <ScrollProgress />}
      <div key={shown.pathname}>
        <main ref={mainRef} tabIndex={-1}>
          <Suspense fallback={<div className="min-h-[100svh]" />}>
            <Routes location={shown}>
              {pages.map(({ path, Page }) => (
                <Route key={path} path={path} element={<Page />} />
              ))}
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
      <AnimatePresence>
        {curtain && <Curtain key="curtain" {...curtain} duration={duration} reduced={reduced} />}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {curtain?.stage === 'lift' ? `${curtain.label} page` : ''}
      </p>
    </ReadyContext.Provider>
  )
}
