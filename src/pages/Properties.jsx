import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import FilterRail from '../components/properties/FilterRail'
import ListingMosaic from '../components/properties/ListingMosaic'
import ListingRows from '../components/properties/ListingRows'
import ArchImage from '../components/ui/ArchImage'
import Counter from '../components/ui/Counter'
import LightLeak from '../components/ui/LightLeak'
import LineHouse from '../components/ui/LineHouse'
import MagneticButton from '../components/ui/MagneticButton'
import MaskReveal from '../components/ui/MaskReveal'
import Reveal from '../components/ui/Reveal'
import Segmented from '../components/ui/Segmented'
import SplitWords from '../components/ui/SplitWords'
import UnderlineLink from '../components/ui/UnderlineLink'
import properties from '../data/properties'
import usePageTitle from '../hooks/usePageTitle'
import useReducedMotionSafe from '../hooks/useReducedMotionSafe'
import { easeOut } from '../lib/easing'
import { scales } from '../lib/priceScales'

const views = [
  { value: 'list', label: 'List' },
  { value: 'gallery', label: 'Gallery' },
]

/** The URL is the single source of truth, so a filtered view can be shared and survives the back button. */
function useFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => {
    const mode = params.get('mode') === 'rent' ? 'rent' : 'buy'
    const { min, max } = scales[mode]
    const number = (key, fallback) => {
      const value = Number(params.get(key))
      return value > 0 ? Math.min(max, Math.max(min, value)) : fallback
    }
    return {
      mode,
      type: params.get('type') ?? '',
      location: params.get('location') ?? '',
      beds: Number(params.get('beds')) || 0,
      price: [number('minPrice', min), number('maxPrice', max)],
    }
  }, [params])

  const update = useCallback(
    (changes) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
          return next
        },
        { replace: true, preventScrollReset: true },
      )
    },
    [setParams],
  )
  const reset = useCallback(() => setParams({}, { replace: true, preventScrollReset: true }), [setParams])
  return { filters, update, reset, active: [...params.keys()].length > 0 }
}

function matches(property, { mode, type, location, beds, price }) {
  const amount = mode === 'rent' ? property.rent?.price : property.price
  const { max } = scales[mode]
  return (
    Boolean(amount) &&
    (!type || property.type === type) &&
    (!location || property.location === location) &&
    property.beds >= beds &&
    amount >= price[0] &&
    (price[1] >= max || amount <= price[1])
  )
}

function DriftingArches() {
  const { scrollY } = useScroll()
  const reduced = useReducedMotionSafe()
  const k = reduced ? 0 : 1
  const slow = useTransform(scrollY, (v) => v * 0.08 * k)
  const mid = useTransform(scrollY, (v) => v * -0.06 * k)
  const fast = useTransform(scrollY, (v) => v * -0.2 * k)
  const arches = [
    { y: slow, src: '/images/prop-tideline.webp', shape: 'pill', box: 'right-[38%] top-[26%] h-[52%] w-[24%]', delay: 0.3 },
    { y: mid, src: '/images/prop-arco.webp', shape: 'arch', box: 'right-[10%] top-[15%] h-[70%] w-[34%]', delay: 0.15 },
    { y: fast, src: '/images/prop-noir.webp', shape: 'oval', box: 'right-[2%] bottom-[-2%] h-[38%] w-[20%]', delay: 0.45 },
  ]
  return (
    <div className="absolute inset-y-0 right-0 hidden w-[52%] md:block" aria-hidden="true">
      {arches.map((a) => (
        <motion.div key={a.src} className={`absolute ${a.box}`} style={{ y: a.y }}>
          <MaskReveal className="h-full w-full" delay={a.delay}>
            <ArchImage src={a.src} alt="" shape={a.shape} className="h-full w-full" eager />
          </MaskReveal>
        </motion.div>
      ))}
    </div>
  )
}

function Empty({ onReset }) {
  return (
    <motion.div
      className="flex flex-col items-center py-24 text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: easeOut }}
    >
      <LineHouse className="w-64" />
      <p className="t-h3 mt-10 max-w-md">No residences match — try widening your search</p>
      <MagneticButton look="outline" className="mt-8" onClick={onReset}>
        Reset
      </MagneticButton>
    </motion.div>
  )
}

export default function Properties() {
  usePageTitle('Properties')
  const { filters, update, reset, active } = useFilters()
  const [view, setView] = useState('list')
  const results = useMemo(() => properties.filter((p) => matches(p, filters)), [filters])
  const Listing = view === 'list' ? ListingRows : ListingMosaic

  return (
    <>
      <section data-theme="dark" className="relative flex min-h-[78svh] items-end overflow-clip bg-ink pt-32 pb-16 lg:pb-24">
        <LightLeak />
        <DriftingArches />
        <div className="shell relative">
          <SplitWords as="h1" text="The *collection*" className="t-hero max-w-[5em] md:drop-shadow-[0_2px_24px_rgba(10,15,13,0.8)]" />
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-sm text-lg text-ivory md:max-w-[38%]">
              Every home here has been visited at dawn, noon and dusk. Most are never advertised anywhere else.
            </p>
          </Reveal>
        </div>
      </section>

      <section data-theme="dark" className="relative bg-ink pb-28" aria-label="Residences">
        <FilterRail filters={filters} update={update} reset={reset} active={active} />
        <div className="shell">
          <div className="flex items-center justify-between gap-4 pt-10 pb-4">
            <p className="font-display text-2xl sm:text-3xl" aria-live="polite">
              <Counter to={results.length} pad={2} duration={0.6} className="text-brass" />{' '}
              {results.length === 1 ? 'residence' : 'residences'}
            </p>
            <Segmented options={views} value={view} onChange={setView} label="View" />
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              className="min-h-[50vh]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: easeOut }}
            >
              {results.length > 0 && <Listing items={results} mode={filters.mode} />}
              <AnimatePresence>{results.length === 0 && <Empty onReset={reset} />}</AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <section data-theme="light" className="sheet relative z-10 bg-ivory text-ink">
        <div className="shell flex flex-col gap-8 py-24 md:flex-row md:items-end md:justify-between lg:py-32">
          <SplitWords text="Can’t find it? We place *off-market* homes too." tone="light" className="t-h2 max-w-[11em]" />
          <Reveal delay={0.3}>
            <UnderlineLink to="/contact" arrow rest="line" className="text-lg font-medium">
              Tell us what you imagine
            </UnderlineLink>
          </Reveal>
        </div>
      </section>
    </>
  )
}
