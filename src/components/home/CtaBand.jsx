import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import useReveal from '../../hooks/useReveal'
import { springSoft } from '../../lib/easing'
import Dust from '../ui/Dust'
import LightLeak from '../ui/LightLeak'
import MagneticButton from '../ui/MagneticButton'
import SmartImage from '../ui/SmartImage'
import SplitWords from '../ui/SplitWords'
import UnderlineLink from '../ui/UnderlineLink'

export default function CtaBand({ title, primary, secondary, image = '/images/lifestyle-living.webp' }) {
  const section = useRef(null)
  const reduced = useReducedMotionSafe()
  const [ref, shown] = useReveal()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-10%', '10%'])

  return (
    <section ref={section} data-theme="dark" className="sheet relative z-10 grid min-h-[90svh] place-items-center overflow-hidden bg-ink text-ivory">
      <motion.div className="absolute inset-0" style={{ y, scale: 1.22 }}>
        <SmartImage src={image} />
      </motion.div>
      <div className="absolute inset-0 bg-ink/65" />
      <LightLeak />
      <Dust />
      <div ref={ref} className="shell relative py-28 text-center">
        <SplitWords text={title} className="mx-auto max-w-[10em] font-display text-[clamp(3rem,9vw,8.5rem)] leading-[0.94] tracking-[-0.02em]" />
        <motion.div
          className="mt-12 flex flex-col items-center gap-5"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={shown ? { scale: 1, opacity: 1 } : undefined}
          transition={{ ...springSoft, delay: 0.6 }}
        >
          <MagneticButton to={primary.to} className="min-h-16 px-11 text-lg">
            {primary.label}
          </MagneticButton>
          {secondary && (
            <UnderlineLink to={secondary.to} rest="line" className="font-medium">
              {secondary.label}
            </UnderlineLink>
          )}
        </motion.div>
      </div>
    </section>
  )
}
