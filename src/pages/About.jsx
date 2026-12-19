import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import StoryStick from '../components/about/StoryStick'
import TeamStagger from '../components/about/TeamStagger'
import Timeline from '../components/about/Timeline'
import ValuesCycler from '../components/about/ValuesCycler'
import CtaBand from '../components/home/CtaBand'
import LightLeak from '../components/ui/LightLeak'
import Reveal from '../components/ui/Reveal'
import SmartImage from '../components/ui/SmartImage'
import SplitWords from '../components/ui/SplitWords'
import site from '../config/site'
import usePageTitle from '../hooks/usePageTitle'
import useReducedMotionSafe from '../hooks/useReducedMotionSafe'

function OpeningOval() {
  const ref = useRef(null)
  const reduced = useReducedMotionSafe()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0.05, 0.5], reduced ? [1, 1] : [0.8, 1])
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-8%', '8%'])
  return (
    <div ref={ref} className="shell mt-14 lg:mt-20">
      <motion.div className="shape-oval relative mx-auto aspect-[4/5] w-full overflow-hidden sm:aspect-[16/10]" style={{ scale }}>
        <motion.div className="absolute inset-0" style={{ y, scale: 1.18 }}>
          <SmartImage src="/images/about-studio.webp" alt="An architectural model lit from within on a studio desk, the city at dusk behind it" eager />
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function About() {
  usePageTitle('About')
  return (
    <>
      <section data-theme="dark" className="relative overflow-clip bg-ink pt-40 pb-28 lg:pt-52 lg:pb-40">
        <LightLeak />
        <div className="shell relative">
          <SplitWords as="h1" text={`Quietly, since *${site.since}.*`} className="t-hero" />
          <Reveal delay={0.35}>
            <p className="mt-8 max-w-md text-lg text-mist">
              A small company with a long memory. We place people in homes, and then we stay in touch.
            </p>
          </Reveal>
        </div>
        <OpeningOval />
      </section>
      <StoryStick />
      <Timeline />
      <TeamStagger />
      <ValuesCycler />
      <CtaBand title="Let’s find *yours.*" primary={{ label: 'Begin a conversation', to: '/contact' }} secondary={{ label: 'Browse residences', to: '/properties' }} image="/images/hero-poster.webp" />
    </>
  )
}
