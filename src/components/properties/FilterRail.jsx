import { useCallback, useEffect, useRef, useState } from 'react'
import locations from '../../data/locations'
import { propertyTypes } from '../../data/properties'
import { scales } from '../../lib/priceScales'
import { cn, millions } from '../../lib/utils'
import BottomSheet from '../ui/BottomSheet'
import { DigitRoller } from '../ui/Counter'
import { Chevron } from '../ui/Icons'
import LineSlider from '../ui/LineSlider'
import Popover from '../ui/Popover'
import Segmented from '../ui/Segmented'

const modes = [
  { value: 'buy', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
]
const bedOptions = [0, 2, 3, 4, 5]
const bedLabel = (n) => (n ? `${n}+` : 'Any')

function Chip({ active, onClick, children, className }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      data-fill="left"
      data-active={active}
      onClick={onClick}
      className={cn('fill-btn shape-pill min-h-11 shrink-0 snap-start border border-stone/50 px-5 text-sm font-medium whitespace-nowrap active:scale-[0.97] lg:px-4', className)}
    >
      {children}
    </button>
  )
}

function PriceControl({ mode, price, update }) {
  const scale = scales[mode]
  const [draft, setDraft] = useState(price)
  useEffect(() => setDraft(price), [price])

  const format = (v) => (mode === 'rent' ? `$${Math.round(v / 1000)}K` : `$${millions(v)}M`)
  const commit = ([from, to]) =>
    update({
      minPrice: from > scale.min ? String(from) : '',
      maxPrice: to < scale.max ? String(to) : '',
    })
  return (
    <div className="w-full">
      <p className="flex items-baseline justify-between font-display text-4xl">
        <DigitRoller value={format(draft[0])} />
        <span className="text-xl text-mist">to</span>
        <DigitRoller value={`${format(draft[1])}${draft[1] >= scale.max ? '+' : ''}`} />
      </p>
      <div className="mt-3">
        <LineSlider
          {...scale}
          value={draft}
          labels={['Lowest price', 'Highest price']}
          format={format}
          onChange={setDraft}
          onCommit={commit}
        />
      </div>
      {mode === 'rent' && <p className="mt-2 text-sm text-mist">per month</p>}
    </div>
  )
}

function Beds({ value, update }) {
  return (
    <div className="flex flex-wrap gap-2">
      {bedOptions.map((n) => (
        <Chip key={n} active={value === n} onClick={() => update({ beds: n ? String(n) : '' })}>
          {bedLabel(n)}
        </Chip>
      ))}
    </div>
  )
}

function MenuPill({ label, title, open, onToggle, onClose, children }) {
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="shape-pill flex min-h-11 items-center gap-2 border border-stone/50 px-5 text-sm font-medium whitespace-nowrap"
      >
        {label}
        <Chevron size={14} className={cn('transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <Popover open={open} onClose={onClose} title={title} placement="bottom-end">
        <div className="w-80 p-4">{children}</div>
      </Popover>
    </div>
  )
}

export default function FilterRail({ filters, update, reset, active }) {
  const sentinel = useRef(null)
  const [stuck, setStuck] = useState(false)
  const [menu, setMenu] = useState(null)
  const close = useCallback(() => setMenu(null), [])
  const toggle = (name) => () => setMenu((m) => (m === name ? null : name))

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 70), {
      rootMargin: '-66px 0px 0px 0px',
    })
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  }, [])

  const chip = (key, value) => (
    <Chip key={value} active={filters[key] === value} onClick={() => update({ [key]: filters[key] === value ? '' : value })}>
      {value}
    </Chip>
  )
  const types = propertyTypes.map((t) => chip('type', t))
  const places = locations.map((l) => chip('location', l.city))
  const mode = (
    <Segmented
      options={modes}
      value={filters.mode}
      onChange={(value) => update({ mode: value === 'rent' ? 'rent' : '', minPrice: '', maxPrice: '' })}
      label="Buy or rent"
      className="snap-start"
    />
  )

  return (
    <>
      <div ref={sentinel} className="h-px" />
      <div className="rail-shift sticky top-16 z-40 border-b border-moss bg-ink" data-stuck={stuck}>
        <div className="shell flex items-center gap-3 py-3">
          <button
            type="button"
            onClick={() => setMenu('sheet')}
            className="shape-pill min-h-11 shrink-0 bg-brass px-5 text-sm font-semibold text-ink lg:hidden"
          >
            Filters
          </button>
          <div className="no-bar fade-edge flex flex-1 snap-x items-center gap-2 overflow-x-auto pr-10 lg:snap-none">
            {mode}
            <span className="mx-1 h-6 w-px shrink-0 bg-moss" />
            {types}
            <span className="mx-1 h-6 w-px shrink-0 bg-moss" />
            {places}
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <MenuPill label="Price" title="Price" open={menu === 'price'} onToggle={toggle('price')} onClose={close}>
              <PriceControl mode={filters.mode} price={filters.price} update={update} />
            </MenuPill>
            <MenuPill label={filters.beds ? `${filters.beds}+ beds` : 'Beds'} title="Beds" open={menu === 'beds'} onToggle={toggle('beds')} onClose={close}>
              <Beds value={filters.beds} update={update} />
            </MenuPill>
          </div>
          {active && (
            <button type="button" onClick={reset} className="ul-link shrink-0 justify-center text-sm font-medium text-brass" data-rest="line">
              <span className="ul-text">Reset</span>
            </button>
          )}
        </div>
      </div>

      <BottomSheet open={menu === 'sheet'} onClose={close} title="Filters">
        <div className="grid gap-8 pt-2">
          {mode}
          <div>
            <p className="mb-3 font-display text-2xl">Kind of home</p>
            <div className="flex flex-wrap gap-2">{types}</div>
          </div>
          <div>
            <p className="mb-3 font-display text-2xl">Place</p>
            <div className="flex flex-wrap gap-2">{places}</div>
          </div>
          <div>
            <p className="mb-3 font-display text-2xl">Price</p>
            <PriceControl mode={filters.mode} price={filters.price} update={update} />
          </div>
          <div>
            <p className="mb-3 font-display text-2xl">Bedrooms</p>
            <Beds value={filters.beds} update={update} />
          </div>
          <div className="flex gap-4">
            <button type="button" onClick={close} className="shape-pill min-h-14 flex-1 bg-brass font-semibold text-ink active:scale-[0.97]">
              Show residences
            </button>
            {active && (
              <button type="button" onClick={reset} className="ul-link justify-center px-3 font-medium text-brass" data-rest="line">
                <span className="ul-text">Reset</span>
              </button>
            )}
          </div>
        </div>
      </BottomSheet>
    </>
  )
}
