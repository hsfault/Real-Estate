import { motion } from 'framer-motion'
import useReveal from '../../hooks/useReveal'
import { easeOut } from '../../lib/easing'

/** Small supporting text and controls: a quiet rise and fade. */
export default function Reveal({ children, className, delay = 0, y = 24, x = 0, show, as = 'div' }) {
  const [ref, seen] = useReveal({ margin: '0px 0px -6% 0px' })
  const visible = show ?? seen
  const Tag = motion[as]
  return (
    <Tag
      ref={ref}
      className={className}
      initial={{ opacity: 0, y, x }}
      animate={visible ? { opacity: 1, y: 0, x: 0 } : { opacity: 0, y, x }}
      transition={{ duration: 0.8, ease: easeOut, delay: visible ? delay : 0 }}
    >
      {children}
    </Tag>
  )
}
