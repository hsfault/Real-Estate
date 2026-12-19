import { motion } from 'framer-motion'
import useReveal from '../../hooks/useReveal'
import { easeInOut } from '../../lib/easing'

const lines = ['M10 150H290', 'M50 150V82L150 24L250 82V150', 'M30 94L150 24L270 94', 'M132 150V104a18 18 0 0 1 36 0V150', 'M76 96H108V124H76ZM192 96H224V124H192Z', 'M206 56V30H222V66']

/** The small line-drawn house used wherever there is nothing to show. */
export default function LineHouse({ className }) {
  const [ref, shown] = useReveal()
  return (
    <svg ref={ref} viewBox="0 0 300 160" className={className} fill="none" stroke="#C8A96A" strokeWidth="1.4" aria-hidden="true">
      {lines.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={shown ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ pathLength: { duration: 1.3, ease: easeInOut, delay: i * 0.14 }, opacity: { duration: 0.01, delay: i * 0.14 } }}
        />
      ))}
    </svg>
  )
}
