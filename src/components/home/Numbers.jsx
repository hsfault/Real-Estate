import useReveal from '../../hooks/useReveal'
import { cn } from '../../lib/utils'
import { DigitRoller } from '../ui/Counter'
import LightLeak from '../ui/LightLeak'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

const stats = [
  ['480+', 'homes placed'],
  ['32', 'cities'],
  ['$2.1B', 'in sales'],
  ['98%', 'referral rate'],
]

function Stat({ value, label, first }) {
  const [ref, shown] = useReveal()
  return (
    <div
      ref={ref}
      className={cn('flex flex-col-reverse justify-end py-8 lg:px-8 lg:py-4', !first && 'border-t border-stone/40 lg:border-t-0 lg:border-l', first && 'lg:pl-0')}
    >
      <dt>
        <Reveal delay={0.5} className="mt-2 text-mist">
          {label}
        </Reveal>
      </dt>
      <dd className="font-display text-[clamp(5rem,9.2vw,9rem)] leading-none tracking-[-0.03em]">
        <DigitRoller value={value} active={shown} stagger={0.08} duration={1.6} />
      </dd>
    </div>
  )
}

export default function Numbers() {
  return (
    <section data-theme="dark" className="sheet section-y relative z-10 overflow-clip bg-ink text-ivory">
      <LightLeak />
      <div className="shell relative">
        <SplitWords text="Seventeen years, *quietly* counted" className="t-h3 max-w-md" />
        <dl className="mt-12 lg:mt-20 lg:grid lg:grid-cols-[1.15fr_0.75fr_1.3fr_1.1fr]">
          {stats.map(([value, label], i) => (
            <Stat key={label} value={value} label={label} first={i === 0} />
          ))}
        </dl>
      </div>
    </section>
  )
}
