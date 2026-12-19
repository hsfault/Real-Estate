import { motion, useScroll, useTransform } from 'framer-motion'
import { memo, useMemo, useRef } from 'react'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import { cn, shapeClass } from '../../lib/utils'
import SmartImage from './SmartImage'

const Word = memo(function Word({ children, progress, range, reduced }) {
  const color = useTransform(progress, range, ['#6F6A5F', '#0A0F0D'])
  return <motion.span style={{ color: reduced ? '#0A0F0D' : color }}>{children} </motion.span>
})

const InlineImage = memo(function InlineImage({ src, shape, position, progress, range, reduced }) {
  const scale = useTransform(progress, range, [0, 1])
  const rotate = useTransform(progress, range, [-6, 0])
  return (
    <motion.span
      className={cn('relative mr-[0.22em] inline-block h-[0.95em] w-[1.5em] overflow-hidden align-[-0.12em]', shapeClass[shape])}
      style={reduced ? undefined : { scale, rotate }}
      aria-hidden="true"
    >
      <SmartImage src={src} position={position} zoom={1.3} />
    </motion.span>
  )
})

/** Paragraph whose words darken one by one with the scroll. Segments are strings or { src, shape }. */
export default function ScrollFill({ segments, className }) {
  const ref = useRef(null)
  const reduced = useReducedMotionSafe()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 82%', 'end 45%'] })
  const tokens = useMemo(
    () => segments.flatMap((s) => (typeof s === 'string' ? s.split(/\s+/).filter(Boolean) : [s])),
    [segments],
  )
  return (
    <p ref={ref} className={className}>
      {tokens.map((token, i) => {
        const range = [i / tokens.length, Math.min(1, (i + 2.5) / tokens.length)]
        const shared = { progress: scrollYProgress, range, reduced }
        return typeof token === 'string' ? (
          <Word key={i} {...shared}>
            {token}
          </Word>
        ) : (
          <InlineImage key={i} {...token} {...shared} />
        )
      })}
    </p>
  )
}
