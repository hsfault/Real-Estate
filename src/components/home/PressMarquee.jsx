import { useSpring, useTransform } from 'framer-motion'
import useLenisVelocity from '../../hooks/useLenisVelocity'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { clamp } from '../../lib/utils'
import Marquee from '../ui/Marquee'

const rows = [
  ['Architectural Weekly', 'The Property Ledger', 'Monocle House'],
  ['Dwell & Dusk', 'The Estate Review', 'Light Magazine'],
]

const Row = ({ names }) =>
  names.map((name) => (
    <span key={name} className="flex items-center">
      <span className="marquee-name px-6 font-display text-[clamp(3.25rem,9vw,8.5rem)] leading-[1.15] whitespace-nowrap lg:px-12">{name}</span>
      <span className="h-3 w-3 rotate-45 bg-brass" />
    </span>
  ))

export default function PressMarquee() {
  const reduced = useReducedMotionSafe()
  const velocity = useLenisVelocity()
  const smooth = useSpring(velocity, { stiffness: 120, damping: 24 })
  const skew = useTransform(smooth, (v) => clamp(v * 0.12, -6, 6))
  const other = useTransform(skew, (v) => -v)
  return (
    <section data-theme="dark" className="relative z-10 overflow-clip bg-ink py-24 text-ivory lg:py-32" aria-label="As featured in">
      <p className="shell t-eyebrow mb-10 text-brass">Written about in</p>
      <Marquee speed={46} skew={reduced ? undefined : skew}>
        <Row names={rows[0]} />
      </Marquee>
      <Marquee speed={52} reverse skew={reduced ? undefined : other}>
        <Row names={rows[1]} />
      </Marquee>
    </section>
  )
}
