import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { useReady } from '../../hooks/useReveal'
import { easeOut } from '../../lib/easing'
import LightLeak from '../ui/LightLeak'
import Reveal from '../ui/Reveal'
import SmartImage from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'
import UnderlineLink from '../ui/UnderlineLink'

const DOOR = 'inset(16% 32% 0% 32% round 50vw 50vw 0vw 0vw)'
const OPEN = 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)'

export default function DetailHero({ property }) {
  const ref = useRef(null)
  const ready = useReady()
  const reduced = useReducedMotionSafe()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '16%'])
  const textY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '-18%'])

  return (
    <section ref={ref} data-theme="dark" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink">
      <LightLeak />
      <motion.div
        className="absolute inset-0 overflow-hidden"
        initial={reduced ? { opacity: 0 } : { clipPath: DOOR }}
        animate={reduced ? { opacity: 1 } : { clipPath: ready ? OPEN : DOOR }}
        transition={{ duration: reduced ? 0.3 : 1.4, ease: easeOut }}
      >
        <motion.div className="absolute inset-0" style={{ y }}>
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.2 }}
            animate={{ scale: ready ? 1 : 1.2 }}
            transition={{ duration: 1.8, ease: easeOut }}
          >
            <SmartImage src={property.image} alt={`${property.name} at dusk`} position="50% 58%" eager />
          </motion.div>
        </motion.div>
        <div className="absolute inset-0 bg-ink/20" />
        <div className="scrim absolute inset-x-0 bottom-0 h-4/5" />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-ink/75 to-transparent" />
      </motion.div>

      <div className="shell relative flex h-full flex-col justify-between pt-24 pb-14 lg:pb-20">
        <Reveal show={ready} y={0} delay={0.5}>
          <UnderlineLink to="/properties" back className="font-medium">
            All residences
          </UnderlineLink>
        </Reveal>
        <motion.div style={{ y: textY }}>
          <Reveal show={ready} y={16} delay={0.4}>
            <p className="t-eyebrow text-brass">{property.region}</p>
          </Reveal>
          <SplitWords as="h1" text={property.name} className="t-hero mt-4 max-w-[8em]" show={ready} delay={0.45} duration={1.2} stagger={0.08} />
          <Reveal show={ready} delay={0.9} className="mt-6 flex flex-col gap-x-12 gap-y-2 md:flex-row md:items-baseline">
            <p className="font-display text-3xl text-brass lg:text-4xl">{property.priceLabel}</p>
            <p className="max-w-md text-ivory">{property.tagline}</p>
          </Reveal>
        </motion.div>
      </div>
      <Reveal show={ready} y={0} delay={1.4} className="absolute right-12 bottom-20 hidden flex-col items-center gap-4 lg:flex">
        <span className="t-eyebrow text-ivory [writing-mode:vertical-rl]">Scroll</span>
        <span className="relative h-14 w-px overflow-hidden bg-brass/50">
          <span className="anim-cue absolute top-0 -left-px h-2.5 w-[3px] rounded-full bg-ivory" />
        </span>
      </Reveal>
    </section>
  )
}
