import { motion } from 'framer-motion'
import { useId } from 'react'
import { springSoft } from '../../lib/easing'
import { cn } from '../../lib/utils'

/** Pill toggle with one brass indicator that slides between options. */
export default function Segmented({ options, value, onChange, label, tone = 'dark', className }) {
  const id = useId()
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('shape-pill inline-flex shrink-0 border p-1', tone === 'dark' ? 'border-stone/50' : 'border-umber/50', className)}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative min-h-11 px-5 text-sm font-medium transition-colors duration-200',
              active ? 'text-ink' : tone === 'dark' ? 'text-ivory' : 'text-bark',
            )}
          >
            {active && <motion.span layoutId={id} className="shape-pill absolute inset-0 bg-brass" transition={springSoft} />}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
