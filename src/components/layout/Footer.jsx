import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import site from '../../config/site'
import useReveal from '../../hooks/useReveal'
import { maskSwap, staggerChild, staggerParent } from '../../lib/motion'
import { Check, SwapArrow } from '../ui/Icons'
import UnderlineLink from '../ui/UnderlineLink'

const EMAIL = /^\S+@\S+\.\S+$/

function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | invalid | done
  const submit = (event) => {
    event.preventDefault()
    setStatus(EMAIL.test(email) ? 'done' : 'invalid')
  }
  const done = status === 'done'
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-end lg:gap-20">
      <div className="t-h3 overflow-hidden pb-2" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={done ? 'done' : 'ask'} {...maskSwap}>
            {done ? 'You’re on the list.' : 'Subscribe to private listings'}
          </motion.p>
        </AnimatePresence>
      </div>
      <form onSubmit={submit} noValidate className="flex items-end gap-5">
        <label className="line-wrap flex-1" data-filled={done}>
          <span className="sr-only">Email address</span>
          <input
            type="email"
            autoComplete="email"
            placeholder="Your email"
            value={email}
            disabled={done}
            aria-invalid={status === 'invalid'}
            onChange={(e) => {
              setEmail(e.target.value)
              setStatus('idle')
            }}
            className="line-input min-h-12 text-2xl"
          />
          {status === 'invalid' && (
            <span role="alert" className="absolute top-full left-0 pt-1 text-sm text-ember">
              That address looks incomplete.
            </span>
          )}
        </label>
        <button
          type="submit"
          disabled={done}
          aria-label={done ? 'Subscribed' : 'Subscribe'}
          className="shape-oval grid h-12 w-12 shrink-0 place-items-center bg-brass text-ink"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={done ? 'check' : 'arrow'}
              initial={{ scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.25 }}
            >
              {done ? <Check /> : <SwapArrow />}
            </motion.span>
          </AnimatePresence>
        </button>
      </form>
    </div>
  )
}

function Column({ title, children }) {
  return (
    <motion.div variants={staggerChild}>
      <h2 className="t-eyebrow mb-4 text-brass">{title}</h2>
      {children}
    </motion.div>
  )
}

export default function Footer() {
  const [ref, shown] = useReveal({ margin: '0px 0px -10% 0px' })
  return (
    <footer ref={ref} data-theme="dark" className="relative z-10 bg-ink text-ivory">
      <motion.div
        className="shell pt-24 pb-6 lg:pt-32"
        variants={staggerParent(0.07)}
        initial="hidden"
        animate={shown ? 'show' : 'hidden'}
      >
        <motion.div variants={staggerChild}>
          <Newsletter />
        </motion.div>

        <div className="mt-20 grid gap-12 text-mist md:grid-cols-[1fr_2fr_1fr] lg:mt-28">
          <Column title="Explore">
            <ul>
              {site.nav.map((item) => (
                <li key={item.to}>
                  <UnderlineLink to={item.to}>{item.label}</UnderlineLink>
                </li>
              ))}
            </ul>
          </Column>
          <Column title="Offices">
            <ul className="grid gap-6 sm:grid-cols-3 md:gap-8">
              {site.offices.map((office) => (
                <li key={office.city}>
                  <p className="font-display text-2xl leading-[44px] text-ivory">{office.city}</p>
                  <p className="text-sm">{office.address}</p>
                </li>
              ))}
            </ul>
          </Column>
          <Column title="Follow">
            <ul>
              {site.socials.map((item) => (
                <li key={item.label}>
                  <UnderlineLink href={item.href}>{item.label}</UnderlineLink>
                </li>
              ))}
            </ul>
          </Column>
        </div>

        <motion.div
          variants={staggerChild}
          className="mt-16 flex flex-wrap items-center justify-between gap-x-8 border-t border-moss pt-4 text-sm text-stone"
        >
          <p>
            © {site.year} {site.fullName}
          </p>
          <p>Privacy · Terms</p>
        </motion.div>
      </motion.div>
    </footer>
  )
}
