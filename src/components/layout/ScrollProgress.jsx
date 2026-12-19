import { motion, useScroll } from 'framer-motion'

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-[71] h-0.5 origin-left bg-brass"
      style={{ scaleX: scrollYProgress }}
      aria-hidden="true"
    />
  )
}
