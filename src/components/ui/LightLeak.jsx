export default function LightLeak() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="leak leak-a" />
      <div className="leak leak-b" />
    </div>
  )
}
