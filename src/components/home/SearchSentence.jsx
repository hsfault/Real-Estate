import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import locations from '../../data/locations'
import { budgets, propertyTypes } from '../../data/properties'
import { easeInOut } from '../../lib/easing'
import { cn } from '../../lib/utils'
import { Chevron, SwapArrow } from '../ui/Icons'
import MagneticButton from '../ui/MagneticButton'
import Popover from '../ui/Popover'

const options = {
  type: propertyTypes.map((label) => ({ label, value: label })),
  place: [{ label: 'Anywhere', value: '' }, ...locations.map((l) => ({ label: l.city, value: l.city }))],
  budget: budgets,
}

function Blank({ name, title, value, open, onOpen, onClose, onSelect, pulseDelay }) {
  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={open ? onClose : onOpen}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`${title}: ${value.label}`}
        className="relative inline-flex min-h-11 items-center gap-1.5 text-brass"
      >
        <span className="inline-grid overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.span
              key={value.label}
              className="[grid-area:1/1]"
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.35, ease: easeInOut }}
            >
              {value.label}
            </motion.span>
          </AnimatePresence>
        </span>
        <Chevron size={16} className={cn('transition-transform duration-300', open && 'rotate-180')} />
        <motion.span
          className="absolute inset-x-0 bottom-1 h-px origin-left bg-brass"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: [1, 0, 1] }}
          transition={{ duration: 1.1, ease: easeInOut, delay: 2.6 + pulseDelay }}
        />
      </button>
      <Popover open={open} onClose={onClose} title={title}>
        <div className="grid font-body">
          {options[name].map((option) => {
            const active = option.label === value.label
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelect(option)
                  onClose()
                }}
                className={cn(
                  'shape-pill flex min-h-11 items-center justify-between gap-6 px-5 text-left text-base transition-colors hover:bg-moss max-md:min-h-14 max-md:font-display max-md:text-2xl',
                  active ? 'text-brass' : 'text-ivory',
                )}
              >
                {option.label}
                {active && <span className="h-1.5 w-1.5 rounded-full bg-brass" />}
              </button>
            )
          })}
        </div>
      </Popover>
    </div>
  )
}

export default function SearchSentence() {
  const [open, setOpen] = useState(null)
  const [choice, setChoice] = useState({ type: options.type[0], place: options.place[0], budget: budgets[2] })
  const close = useCallback(() => setOpen(null), [])

  const query = new URLSearchParams({ type: choice.type.value })
  if (choice.place.value) query.set('location', choice.place.value)
  if (choice.budget.value) query.set('maxPrice', String(choice.budget.value))

  const blank = (name, title, i) => (
    <Blank
      name={name}
      title={title}
      value={choice[name]}
      open={open === name}
      onOpen={() => setOpen(name)}
      onClose={close}
      onSelect={(option) => setChoice((c) => ({ ...c, [name]: option }))}
      pulseDelay={i * 0.15}
    />
  )

  return (
    <div className="flex flex-col gap-4 font-display text-[1.65rem] leading-none sm:text-3xl md:flex-row md:items-center md:gap-7">
      <div className="flex flex-wrap items-center gap-x-2">
        <span>I’m looking for a</span>
        {blank('type', 'Kind of home', 0)}
        <div className="inline-flex items-center gap-x-2">in {blank('place', 'Place', 1)}</div>
        <div className="inline-flex items-center gap-x-2">under {blank('budget', 'Budget', 2)}</div>
      </div>
      <MagneticButton
        to={`/properties?${query}`}
        look="bare"
        aria-label="Explore matching residences"
        className="shape-pill min-h-12 w-full bg-brass font-body text-base font-semibold text-ink md:h-16 md:w-16"
      >
        <span className="md:hidden">Explore</span>
        <SwapArrow />
      </MagneticButton>
    </div>
  )
}
