import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import site from '../../config/site'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { easeInOut, easeOut } from '../../lib/easing'
import { pad } from '../../lib/utils'
import UnderlineLink from '../ui/UnderlineLink'

const SHUT = 'circle(0% at 90% 5%)'
const OPEN = 'circle(150% at 90% 5%)'

export default function MobileMenu({ open, onNavigate }) {
  const reduced = useReducedMotionSafe()
  const from = reduced ? { opacity: 0 } : { clipPath: SHUT }
  const to = reduced ? { opacity: 1 } : { clipPath: OPEN }
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          data-lenis-prevent
          className="fixed inset-0 z-[65] flex flex-col overflow-y-auto overscroll-contain bg-ink px-5 pt-28 pb-8 text-ivory sm:px-6"
          initial={from}
          animate={to}
          exit={from}
          transition={{ duration: reduced ? 0.3 : 0.8, ease: easeInOut }}
        >
          <nav className="flex flex-1 flex-col justify-center gap-2" aria-label="Mobile">
            {site.nav.map((item, i) => (
              <Link key={item.to} to={item.to} onClick={onNavigate} className="flex min-h-14 items-baseline gap-5 active:text-brass">
                <span className="w-6 text-xs font-semibold text-brass tabular-nums">{pad(i + 1)}</span>
                <span className="block overflow-hidden pb-2 font-display text-[clamp(2.5rem,14vw,4rem)] leading-[1.02]">
                  <motion.span
                    className="block"
                    initial={{ y: '115%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.9, ease: easeOut, delay: 0.3 + i * 0.08 }}
                  >
                    {item.label}
                  </motion.span>
                </span>
              </Link>
            ))}
          </nav>
          <motion.div
            className="mt-10 text-mist"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <div className="mb-3 h-px w-full bg-moss" />
            <div className="flex flex-wrap gap-x-6">
              <UnderlineLink href={`mailto:${site.email}`}>{site.email}</UnderlineLink>
              <UnderlineLink href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</UnderlineLink>
            </div>
            <div className="flex flex-wrap gap-x-6">
              {site.socials.map((s) => (
                <UnderlineLink key={s.label} href={s.href}>
                  {s.label}
                </UnderlineLink>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
