import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { easeInOut } from '../../lib/easing'
import { softSwap } from '../../lib/motion'
import { cn } from '../../lib/utils'
import BottomSheet from '../ui/BottomSheet'

const week = new Intl.DateTimeFormat('en-GB', { weekday: 'short' })
const month = new Intl.DateTimeFormat('en-GB', { month: 'short' })
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

const nextDays = () =>
  Array.from({ length: 14 }, (_, i) => {
    const date = new Date()
    date.setHours(12, 0, 0, 0)
    date.setDate(date.getDate() + i + 1)
    return date
  })
const reachable = (text) => /^\S+@\S+\.\S+$/.test(text) || text.replace(/\D/g, '').length >= 7

function Prompt({ title, hint, children }) {
  return (
    <div className="min-w-0">
      <h3 className="font-display text-3xl leading-tight">{title}</h3>
      <div className="mt-3">{children}</div>
      <p className="min-h-6 pt-1 text-sm text-ember" role={hint ? 'alert' : undefined}>
        {hint}
      </p>
    </div>
  )
}

export default function ViewingDrawer({ open, onClose, property }) {
  const desktop = useIsDesktop()
  const days = useMemo(nextDays, [])
  const [values, setValues] = useState({ name: '', day: null, contact: '' })
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)
  const set = (key) => (value) => setValues((v) => ({ ...v, [key]: value }))

  const hints = {
    name: values.name.trim() ? '' : 'A first name is enough.',
    day: values.day === null ? 'Pick any day. We can move it later.' : '',
    contact: reachable(values.contact.trim()) ? '' : 'We need a phone number or an email address.',
  }
  const submit = (event) => {
    event.preventDefault()
    setTried(true)
    if (!hints.name && !hints.day && !hints.contact) setSent(true)
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={property.name} side={desktop}>
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div key="sent" {...softSwap} className="py-12 lg:py-24" role="status">
            <svg viewBox="0 0 80 80" className="h-24 w-24" fill="none" stroke="#C8A96A" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <motion.circle cx="40" cy="40" r="37" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: easeInOut }} />
              <motion.path d="M25 41L36 52L56 30" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.5, delay: 0.7 }} />
            </svg>
            <p className="t-h2 mt-10 max-w-[8em]">We’ll confirm within the hour.</p>
            <p className="mt-6 max-w-sm text-mist">
              Thank you, {values.name.trim()}. We have pencilled in {long.format(days[values.day])} at {property.name}.
            </p>
            <button type="button" onClick={onClose} className="shape-pill mt-10 min-h-14 bg-brass px-9 font-semibold text-ink">
              Back to the house
            </button>
          </motion.div>
        ) : (
          <motion.form key="ask" onSubmit={submit} noValidate exit={{ opacity: 0, transition: { duration: 0.2 } }} className="grid grid-cols-[minmax(0,1fr)] gap-5 pt-4 lg:gap-8 lg:pt-12">
            <Prompt title="Who should we expect?" hint={tried ? hints.name : ''}>
              <label className="line-wrap" data-filled={Boolean(values.name)}>
                <span className="sr-only">Your name</span>
                <input className="line-input min-h-12 text-2xl" placeholder="Your name" autoComplete="name" value={values.name} onChange={(e) => set('name')(e.target.value)} />
              </label>
            </Prompt>
            <Prompt title="Which day suits you?" hint={tried ? hints.day : ''}>
              <div className="no-bar fade-edge -mx-1 flex gap-2 overflow-x-auto px-1 py-1 pr-12" role="group" aria-label="Preferred day">
                {days.map((date, i) => (
                  <button
                    key={date.toISOString()}
                    type="button"
                    aria-pressed={values.day === i}
                    aria-label={long.format(date)}
                    data-active={values.day === i}
                    onClick={() => set('day')(i)}
                    className={cn('fill-btn shape-pill grid h-24 w-16 shrink-0 place-content-center border border-stone/60 text-center')}
                  >
                    <span className="block text-xs">{week.format(date)}</span>
                    <span className="block font-display text-3xl leading-none">{date.getDate()}</span>
                    <span className="block text-xs">{month.format(date)}</span>
                  </button>
                ))}
              </div>
            </Prompt>
            <Prompt title="Where can we reach you?" hint={tried ? hints.contact : ''}>
              <label className="line-wrap" data-filled={Boolean(values.contact)}>
                <span className="sr-only">Phone or email</span>
                <input className="line-input min-h-12 text-2xl" placeholder="Phone or email" autoComplete="email" value={values.contact} onChange={(e) => set('contact')(e.target.value)} />
              </label>
            </Prompt>
            <button type="submit" className="shape-pill min-h-14 bg-brass px-9 font-semibold text-ink active:scale-[0.97] lg:justify-self-start">
              Request this viewing
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </BottomSheet>
  )
}
