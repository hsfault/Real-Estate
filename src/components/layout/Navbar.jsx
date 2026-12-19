import { motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import site from '../../config/site'
import useDialog from '../../hooks/useDialog'
import { useReady } from '../../hooks/useReveal'
import useScrollLock from '../../hooks/useScrollLock'
import { easeOut } from '../../lib/easing'
import { cn } from '../../lib/utils'
import MagneticButton from '../ui/MagneticButton'
import UnderlineLink from '../ui/UnderlineLink'
import MobileMenu from './MobileMenu'

/** Watches a thin band near the top of the screen and reports whether the section under it is light. */
function useSectionTheme(path) {
  const [light, setLight] = useState(false)
  const ready = useReady()
  useEffect(() => {
    const sections = [...document.querySelectorAll('main [data-theme], footer[data-theme]')]
    const under = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target)))
        // Later sections slide over earlier ones, so the last match is the one on top.
        const top = sections.filter((s) => under.has(s)).pop()
        setLight(top?.dataset.theme === 'light')
      },
      { rootMargin: '-5% 0px -94% 0px' },
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [path, ready])
  return light
}

export default function Navbar({ path }) {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const state = useRef({ scrolled: false, hidden: false })
  const light = useSectionTheme(path)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const ref = useDialog(menuOpen, closeMenu)
  useScrollLock(menuOpen)

  // React hears about scrolling only when one of these two answers changes.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const previous = scrollY.getPrevious() ?? 0
    const nextScrolled = y > 80
    const delta = y - previous
    const nextHidden = Math.abs(delta) < 2 ? state.current.hidden : delta > 0 && y > 160
    if (nextScrolled !== state.current.scrolled) setScrolled(nextScrolled)
    if (nextHidden !== state.current.hidden) setHidden(nextHidden)
    state.current = { scrolled: nextScrolled, hidden: nextHidden }
  })

  useEffect(() => {
    const root = document.documentElement
    root.dataset.navHidden = hidden
    root.dataset.navTheme = light ? 'light' : 'dark'
  }, [hidden, light])

  const onLight = light && !menuOpen
  return (
    <div ref={ref}>
      <motion.header
        className="fixed inset-x-0 top-0 z-[70]"
        initial={false}
        animate={{ y: hidden && !menuOpen ? '-100%' : '0%' }}
        transition={{ duration: 0.4, ease: easeOut }}
        onFocusCapture={() => {
          state.current.hidden = false
          setHidden(false)
        }}
      >
        <div
          className={cn(
            'absolute inset-0 bg-gradient-to-b from-ink/70 to-transparent transition-opacity duration-300',
            scrolled || menuOpen || light ? 'opacity-0' : 'opacity-100',
          )}
        />
        <div
          className={cn(
            'absolute inset-0 origin-top backdrop-blur-md transition-[opacity,transform,background-color] duration-300',
            onLight ? 'bg-ivory/90' : 'bg-ink/[0.72]',
            scrolled && !menuOpen ? 'scale-y-[0.8] opacity-100' : 'opacity-0',
          )}
        />
        {/* Text color flips in one step at the midpoint of the background fade, so the two never meet. */}
        <div
          className={cn(
            'shell relative flex h-20 items-center justify-between transition-[transform,color] [transition-delay:0s,0.15s] [transition-duration:0.4s,0.01s]',
            scrolled && !menuOpen && '-translate-y-2',
            onLight ? 'text-ink' : 'text-ivory',
          )}
        >
          <Link
            to="/"
            onClick={closeMenu}
            className="inline-flex min-h-11 items-center gap-2 font-display text-2xl tracking-[0.12em]"
            aria-label={`${site.fullName}, home`}
          >
            {site.name}
            <span className={cn('anim-pulse-dot h-1.5 w-1.5 rounded-full', onLight ? 'bg-bronze' : 'bg-brass')} />
          </Link>

          <nav className="hidden items-center gap-9 text-sm font-medium lg:flex" aria-label="Main">
            {site.nav.map((item) => (
              <UnderlineLink
                key={item.to}
                to={item.to}
                rest={path.startsWith(item.to) ? 'line' : undefined}
                aria-current={path === item.to ? 'page' : undefined}
              >
                {item.label}
              </UnderlineLink>
            ))}
            <MagneticButton
              to="/contact"
              look="outline"
              className={cn('text-sm', onLight && 'border-bronze text-ink')}
            >
              Book a viewing
            </MagneticButton>
          </nav>

          <button
            type="button"
            className="relative -mr-2.5 h-11 w-11 lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {[-4, 4].map((offset) => (
              <motion.span
                key={offset}
                className="absolute top-1/2 left-2.5 -mt-px h-0.5 w-6 bg-current"
                initial={false}
                animate={menuOpen ? { y: 0, rotate: offset < 0 ? 45 : -45 } : { y: offset, rotate: 0 }}
                transition={{ duration: 0.4, ease: easeOut }}
              />
            ))}
          </button>
        </div>
      </motion.header>
      <MobileMenu open={menuOpen} onNavigate={closeMenu} />
    </div>
  )
}
