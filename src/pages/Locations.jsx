import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useRef, useState } from 'react'
import Counter from '../components/ui/Counter'
import LightLeak from '../components/ui/LightLeak'
import MagneticButton from '../components/ui/MagneticButton'
import Reveal from '../components/ui/Reveal'
import SmartImage from '../components/ui/SmartImage'
import SplitWords from '../components/ui/SplitWords'
import locations from '../data/locations'
import { useIsDesktop } from '../hooks/useMediaQuery'
import usePageTitle from '../hooks/usePageTitle'
import useReducedMotionSafe from '../hooks/useReducedMotionSafe'
import { easeInOut, easeOut } from '../lib/easing'
import { softSwap } from '../lib/motion'
import { clamp, cn } from '../lib/utils'

const cities = locations.slice(0, 5)

const letters = {
  initial: {},
  animate: { transition: { staggerChildren: 0.04 } },
  exit: { transition: { staggerChildren: 0.015 } },
}
const letter = {
  initial: { y: '110%' },
  animate: { y: '0%', transition: { duration: 0.8, ease: easeOut } },
  exit: { y: '-110%', transition: { duration: 0.35, ease: easeInOut } },
}

function Facts({ city }) {
  const facts = [
    ['Average price', <Counter key="p" to={city.averagePrice} prefix="$" suffix="M" decimals={1} duration={1.1} />],
    ['Listings', <Counter key="l" to={city.listings} duration={1.1} />],
    ['Best season', city.season],
  ]
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-5 lg:gap-x-16">
      {facts.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-sm text-mist">{label}</dt>
          <dd className="font-display text-3xl lg:text-4xl">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const ViewHomes = ({ city }) => (
  <MagneticButton to={`/properties?location=${encodeURIComponent(city)}`}>View homes in {city}</MagneticButton>
)

function PinnedCities() {
  const section = useRef(null)
  const lenis = useLenis()
  const [index, setIndex] = useState(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const city = cities[index]

  // Only crossing from one city to the next touches React state.
  useMotionValueEvent(scrollYProgress, 'change', (p) => setIndex(clamp(Math.floor(p * cities.length), 0, cities.length - 1)))

  const goTo = (i) => {
    const node = section.current
    const top = node.getBoundingClientRect().top + window.scrollY
    const y = top + ((i + 0.5) / cities.length) * (node.offsetHeight - window.innerHeight)
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else window.scrollTo(0, y)
  }

  return (
    <section ref={section} data-theme="dark" className="sheet relative z-10 h-[600vh] bg-ink" aria-label="Our cities">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        {cities.map((c, i) => (
          <motion.div
            key={c.city}
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: i === index ? 1 : 0, scale: i === index ? 1 : 1.1 }}
            transition={{ opacity: { duration: 0.8 }, scale: { duration: 6, ease: 'easeOut' } }}
            aria-hidden="true"
          >
            <SmartImage src={c.image} position="50% 60%" />
          </motion.div>
        ))}
        <div className="absolute inset-0 bg-ink/60" />

        <ul className="absolute top-1/2 left-8 z-10 -translate-y-1/2">
          {cities.map((c, i) => (
            <li key={c.city}>
              <button type="button" onClick={() => goTo(i)} aria-label={`Go to ${c.city}`} aria-current={i === index} className="grid h-12 w-11 place-items-center">
                <span className={cn('h-10 w-1 origin-center rounded-full transition-[transform,background-color] duration-500 ease-out-lumen', i === index ? 'bg-brass' : 'scale-y-[0.12] bg-ivory')} />
              </button>
            </li>
          ))}
        </ul>

        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-end pr-12 pb-20 pl-32" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={city.city}>
              <motion.p {...softSwap} className="t-eyebrow text-brass">
                {city.country}
              </motion.p>
              <motion.h2 variants={letters} initial="initial" animate="animate" exit="exit" className="mt-4 flex font-display text-[clamp(7rem,21vw,21rem)] leading-[0.86] tracking-[-0.03em]" aria-label={city.city}>
                {[...city.city].map((char, i) => (
                  <span key={i} className="-mx-[0.03em] -mb-[0.1em] inline-block overflow-hidden px-[0.03em] pb-[0.1em]" aria-hidden="true">
                    <motion.span variants={letter} className="inline-block">
                      {char}
                    </motion.span>
                  </span>
                ))}
              </motion.h2>
              <motion.div {...softSwap} className="mt-12 flex items-end justify-between gap-12">
                <div>
                  <p className="mb-8 max-w-md text-lg">{city.description}</p>
                  <Facts city={city} />
                </div>
                <ViewHomes city={city.city} />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

function CityPanel({ city }) {
  const ref = useRef(null)
  const reduced = useReducedMotionSafe()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-9%', '9%'])
  return (
    <section ref={ref} data-theme="dark" className="sheet relative z-10 flex min-h-[90svh] items-end overflow-hidden bg-ink">
      <motion.div className="absolute inset-0" style={{ y, scale: 1.2 }}>
        <SmartImage src={city.image} position="50% 55%" />
      </motion.div>
      <div className="absolute inset-0 bg-ink/55" />
      <div className="scrim absolute inset-x-0 bottom-0 h-4/5" />
      <div className="shell relative pt-40 pb-20">
        <p className="t-eyebrow text-brass">{city.country}</p>
        <SplitWords text={city.city} className="mt-3 font-display text-[clamp(5rem,26vw,11rem)] leading-[0.88] tracking-[-0.02em]" />
        <Reveal delay={0.2}>
          <p className="mt-5 mb-7 max-w-sm">{city.description}</p>
          <Facts city={city} />
          <div className="mt-8">
            <ViewHomes city={city.city} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Locations() {
  usePageTitle('Locations')
  const desktop = useIsDesktop()
  const reduced = useReducedMotionSafe()
  return (
    <>
      <section data-theme="dark" className="relative flex min-h-[72svh] items-end overflow-clip bg-ink pt-32 pb-24 lg:pb-32">
        <LightLeak />
        <div className="shell relative">
          <SplitWords as="h1" text="Cities we *call home*" className="t-hero max-w-[6em]" />
          <Reveal delay={0.35} className="lg:pl-[50%]">
            <p className="mt-8 max-w-md text-lg text-mist">
              We only work in places where one of us has lived. Here are five of the thirty-two, each at the hour we like it best.
            </p>
          </Reveal>
        </div>
      </section>
      {desktop && !reduced ? <PinnedCities /> : cities.map((city) => <CityPanel key={city.city} city={city} />)}
    </>
  )
}
