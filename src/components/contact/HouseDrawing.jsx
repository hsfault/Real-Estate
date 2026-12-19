import { motion } from 'framer-motion'
import { memo } from 'react'
import { easeInOut } from '../../lib/easing'

// Each answered question adds the next part of the house.
const parts = [
  ['M20 500H780', 'M110 500V472H690V500', 'M110 486H690'],
  ['M140 472V300H470V472', 'M470 472V360H660V472', 'M230 300V170H560V300', 'M470 300H560V360'],
  ['M100 300H500M100 288H500V300M100 300V288', 'M190 170H600M190 156H600V170M190 170V156', 'M540 360H700M560 348H700V360', 'M500 156V112H536V156'],
  ['M170 330H290V440H170ZM230 330V440', 'M320 472V340H390V472M380 408V416', 'M420 340H452V440H420Z', 'M260 200H380V276H260ZM320 200V276', 'M420 200H530V276H420ZM475 200V276', 'M500 388H632V446H500ZM544 388V446M588 388V446'],
  ['M312 472H398M304 484H406M296 496H414', 'M440 530H690L730 570H410ZM470 544H560M590 552H660', 'M720 500V410M720 440C690 440 676 410 692 384C680 350 706 322 728 336C756 326 776 360 762 388C774 418 750 442 720 440', 'M60 500V440M60 470C40 466 34 440 46 424C44 400 74 396 76 420C90 440 80 468 60 470'],
]
const windows = [
  [170, 330, 120, 110],
  [420, 340, 32, 100],
  [260, 200, 120, 76],
  [420, 200, 110, 76],
  [500, 388, 132, 58],
]

function HouseDrawing({ steps, lit }) {
  return (
    <svg viewBox="0 60 800 540" className="h-full w-full overflow-visible" fill="none" role="img" aria-label={lit ? 'The finished house, windows lit' : `A house being drawn, ${steps} of ${parts.length} parts complete`}>
      <defs>
        <radialGradient id="window-glow">
          <stop offset="0" stopColor="#D9825B" stopOpacity="0.55" />
          <stop offset="1" stopColor="#D9825B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="window-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4CE8E" />
          <stop offset="1" stopColor="#D9825B" />
        </linearGradient>
      </defs>
      {windows.map(([x, y, w, h], i) => (
        <motion.g key={x + y} initial={{ opacity: 0 }} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 0.9, delay: lit ? i * 0.18 : 0 }}>
          <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 1.3} ry={h * 1.5} fill="url(#window-glow)" />
          <rect x={x} y={y} width={w} height={h} fill="url(#window-fill)" />
        </motion.g>
      ))}
      <g stroke="#C8A96A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {parts.map((lines, part) =>
          lines.map((d, i) => {
            const drawn = steps > part
            return (
              <motion.path
                key={d}
                d={d}
                initial={false}
                animate={{ pathLength: drawn ? 1 : 0, opacity: drawn ? 1 : 0 }}
                transition={{
                  pathLength: { duration: drawn ? 1.1 : 0.5, ease: easeInOut, delay: drawn ? i * 0.09 : 0 },
                  opacity: { duration: 0.05, delay: drawn ? i * 0.09 : 0.45 },
                }}
              />
            )
          }),
        )}
      </g>
    </svg>
  )
}
export default memo(HouseDrawing)
