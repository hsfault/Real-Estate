import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from 'framer-motion'
import { Component, lazy, Suspense, useRef, useState } from 'react'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { easeInOut } from '../../lib/easing'
import { maskSwap, softSwap } from '../../lib/motion'
import ArchImage from '../ui/ArchImage'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

const VillaModel = lazy(() => import('./VillaModel'))

const captions = [
  { number: '01', title: 'Structure', text: 'We read the bones first. Slabs, spans, and what the ground beneath has been doing for a century.', to: ['37%', '66%'] },
  { number: '02', title: 'Light', text: 'Every window is logged by the hour. We know where the sun will sit at breakfast in November.', to: ['38%', '46%'] },
  { number: '03', title: 'Flow', text: 'How you move from bed to kettle to garden matters more than how many rooms you pass.', to: ['31%', '56%'] },
  { number: '04', title: 'Living', text: 'Water, trees, a stair worth climbing. The parts of a house you remember after you leave it.', to: ['36%', '66%'] },
]
const thresholds = [0.2, 0.45, 0.7]

const webgl = (() => {
  let supported
  return () => {
    if (supported === undefined) {
      try {
        const gl = document.createElement('canvas').getContext('webgl2')
        supported = Boolean(gl)
        gl?.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {
        supported = false
      }
    }
    return supported
  }
})()

const Still = () => (
  <div className="grid h-full place-items-center p-6">
    <ArchImage src="/images/prop-glasshouse.webp" alt="A modern villa at dusk" className="h-full max-h-[70vh] w-full max-w-md" />
  </div>
)

/** If the 3D scene cannot start, the section keeps its captions and shows a still. */
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Still /> : this.props.children
  }
}

function Heading() {
  return (
    <>
      <SplitWords text="The *anatomy* of a home." tone="light" className="t-h2" />
      <Reveal delay={0.2}>
        <p className="mt-4 max-w-md text-bark lg:mt-6">
          Every residence we place is studied layer by layer — structure, light, flow.
        </p>
      </Reveal>
    </>
  )
}

function ScrollScene() {
  const section = useRef(null)
  const desktop = useIsDesktop()
  const near = useInView(section, { once: true, margin: '100% 0px 100% 0px' })
  const active = useInView(section)
  const [index, setIndex] = useState(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })

  useMotionValueEvent(scrollYProgress, 'change', (p) => setIndex(thresholds.filter((t) => p > t).length))
  const caption = captions[index]

  return (
    <div ref={section} className="relative h-[240vh] lg:h-[300vh]">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        <div className="absolute inset-x-0 top-[21%] h-[46%] lg:inset-0 lg:h-full" aria-hidden="true">
          <SceneBoundary>
            <Suspense fallback={null}>{near && <VillaModel progress={scrollYProgress} active={active} />}</Suspense>
          </SceneBoundary>
        </div>

        {desktop && (
          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            <AnimatePresence mode="wait">
              <motion.g key={index} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <motion.line
                  x1="65%"
                  y1="61%"
                  x2={caption.to[0]}
                  y2={caption.to[1]}
                  stroke="#7E6228"
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: easeInOut, delay: 0.15 }}
                />
                <motion.circle
                  cx={caption.to[0]}
                  cy={caption.to[1]}
                  r="4"
                  fill="#7E6228"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.95 }}
                />
              </motion.g>
            </AnimatePresence>
          </svg>
        )}

        <div className="shell relative flex h-full flex-col justify-between pt-24 pb-10 lg:items-end lg:justify-center lg:gap-16 lg:py-0">
          <div className="lg:w-[33%]">
            <Heading />
          </div>
          <div className="min-h-44 lg:w-[33%]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={index}>
                <div className="overflow-hidden pb-1">
                  <motion.p className="t-h3 flex items-baseline gap-4" {...maskSwap}>
                    <span className="font-body text-sm font-semibold text-bronze">{caption.number}</span>
                    {caption.title}
                  </motion.p>
                </div>
                <motion.p className="mt-3 max-w-sm text-bark" {...softSwap}>
                  {caption.text}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

function StillScene() {
  return (
    <div className="shell section-y grid gap-12 lg:grid-cols-2 lg:gap-20">
      <div className="h-[60vh]">
        <Still />
      </div>
      <div>
        <Heading />
        <ol className="mt-12 grid gap-8">
          {captions.map((c) => (
            <li key={c.number}>
              <h3 className="t-h3 flex items-baseline gap-4">
                <span className="font-body text-sm font-semibold text-bronze">{c.number}</span>
                {c.title}
              </h3>
              <p className="mt-2 max-w-sm text-bark">{c.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export default function Anatomy3D() {
  const reduced = useReducedMotionSafe()
  const [canRender] = useState(webgl)
  return (
    <section data-theme="light" className="sheet relative z-10 bg-ivory text-ink">
      {reduced || !canRender ? <StillScene /> : <ScrollScene />}
    </section>
  )
}
