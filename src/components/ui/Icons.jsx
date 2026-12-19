const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }

const make = (path) =>
  function Icon({ size = 20, className }) {
    return (
      <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" {...base}>
        {path}
      </svg>
    )
  }

export const ArrowRight = make(<path d="M3 10h14M11.5 4.5 17 10l-5.5 5.5" />)
export const ArrowLeft = make(<path d="M17 10H3M8.5 4.5 3 10l5.5 5.5" />)
export const Chevron = make(<path d="m5 7.5 5 5 5-5" />)
export const Close = make(<path d="m4 4 12 12M16 4 4 16" />)
export const Check = make(<path d="m3.5 10.5 4.5 4.5L16.5 5.5" />)

/** Arrow that slides out while a fresh one slides in. Reacts to its parent link or button. */
export function SwapArrow() {
  return (
    <span className="swap-arrow" aria-hidden="true">
      <ArrowRight />
      <ArrowRight />
    </span>
  )
}
