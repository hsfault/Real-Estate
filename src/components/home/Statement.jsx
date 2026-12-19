import site from '../../config/site'
import ScrollFill from '../ui/ScrollFill'
import Reveal from '../ui/Reveal'
import UnderlineLink from '../ui/UnderlineLink'

const segments = [
  'We don’t sell square footage. We place people inside light,',
  { src: '/images/prop-glasshouse.webp', shape: 'arch', position: '50% 60%' },
  'silence and space',
  { src: '/images/prop-cedar.webp', shape: 'oval', position: '50% 62%' },
  '— homes chosen one at a time,',
  { src: '/images/prop-arco.webp', shape: 'arch', position: '50% 55%' },
  'for the way you actually live.',
]

export default function Statement() {
  return (
    <section data-theme="light" className="sheet section-y relative z-10 bg-ivory text-ink">
      <div className="shell">
        <ScrollFill
          segments={segments}
          className="max-w-[22em] font-display text-[clamp(1.75rem,5vw,4rem)] leading-[1.14] tracking-[-0.01em]"
        />
        <Reveal className="mt-12 lg:mt-20 lg:pl-[50%]">
          <p className="max-w-md text-bark">
            Since {site.since} we have visited every home at dawn, noon and dusk before showing it to anyone.
          </p>
          <UnderlineLink to="/about" arrow rest="line" className="mt-4 font-medium">
            About {site.name}
          </UnderlineLink>
        </Reveal>
      </div>
    </section>
  )
}
