import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import site from '../../config/site'
import { easeOut } from '../../lib/easing'
import { cn } from '../../lib/utils'
import MagneticButton from '../ui/MagneticButton'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'
import UnderlineLink from '../ui/UnderlineLink'

function LocalTime({ timeZone }) {
  const format = useMemo(
    () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone }),
    [timeZone],
  )
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <time dateTime={now.toISOString()} className="font-display text-2xl text-bronze tabular-nums lg:text-4xl">
      {format.format(now)}
    </time>
  )
}

const tel = (number) => `tel:${number.replace(/\s/g, '')}`

export default function DirectLines() {
  const [open, setOpen] = useState(0)
  return (
    <section data-theme="light" className="sheet section-y relative z-10 bg-ivory text-ink">
      <div className="shell">
        <SplitWords text="Or simply *call*" tone="light" className="t-h2" />
        <ul className="mt-12 lg:mt-20">
          {site.offices.map((office, i) => {
            const active = open === i
            return (
              <motion.li key={office.city} layout="position" transition={{ duration: 0.6, ease: easeOut }} className="border-t border-umber/40">
                <button
                  type="button"
                  aria-expanded={active}
                  aria-controls={`office-${i}`}
                  onClick={() => setOpen(i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
                  className="flex min-h-20 w-full items-center justify-between gap-6 py-4 text-left"
                >
                  <span
                    className={cn(
                      'font-display text-[clamp(3rem,10vw,9rem)] leading-[0.95] tracking-[-0.02em] transition-[transform,color] duration-500 ease-out-lumen',
                      active ? 'text-ink lg:translate-x-4' : 'text-umber',
                    )}
                  >
                    {office.city}
                  </span>
                  <LocalTime timeZone={office.timeZone} />
                </button>
                <AnimatePresence initial={false} mode="popLayout">
                  {active && (
                    <motion.div
                      id={`office-${i}`}
                      key="details"
                      className="flex flex-col gap-x-14 gap-y-1 pb-8 text-bark md:flex-row md:items-center lg:pl-4"
                      initial={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
                      animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.6, ease: easeOut, delay: 0.1 } }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    >
                      <p>{office.address}</p>
                      <UnderlineLink href={tel(office.phone)} rest="line" className="font-medium text-ink">
                        {office.phone}
                      </UnderlineLink>
                      <UnderlineLink href={`mailto:${office.email}`} rest="line" className="font-medium text-ink">
                        {office.email}
                      </UnderlineLink>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            )
          })}
        </ul>
        <motion.div layout="position" transition={{ duration: 0.6, ease: easeOut }}>
          <Reveal className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-10">
            <MagneticButton href={site.whatsapp} target="_blank" rel="noreferrer">
              WhatsApp us
            </MagneticButton>
            <UnderlineLink href={`mailto:${site.email}`} rest="line" className="text-lg font-medium">
              {site.email}
            </UnderlineLink>
          </Reveal>
        </motion.div>
      </div>
    </section>
  )
}
