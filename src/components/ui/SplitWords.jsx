import { motion } from 'framer-motion'
import { Fragment, memo, useMemo } from 'react'
import useReducedMotionSafe from '../../hooks/useReducedMotionSafe'
import useReveal from '../../hooks/useReveal'
import { easeOut } from '../../lib/easing'
import { cn } from '../../lib/utils'

/** "Homes that hold the *light.*" -> words, with *marked* runs set in the italic accent. */
const parse = (text) =>
  text
    .split(/(\*[^*]+\*)/)
    .flatMap((run) =>
      run
        .replace(/\*/g, '')
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => ({ word, accent: run.startsWith('*') })),
    )

function SplitWords({ text, as: Tag = 'h2', className, tone = 'dark', stagger = 0.05, delay = 0, duration = 1, show }) {
  const words = useMemo(() => parse(text), [text])
  const [ref, seen] = useReveal()
  const reduced = useReducedMotionSafe()
  const visible = show ?? seen

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{words.map((w) => w.word).join(' ')}</span>
      <span aria-hidden="true">
        {words.map(({ word, accent }, i) => (
          <Fragment key={`${word}-${i}`}>
            {/* Padding keeps descenders and italic overhang inside the mask; negative margin gives the space back. */}
            <span className="-mx-[0.06em] -mb-[0.16em] inline-block overflow-hidden px-[0.06em] pb-[0.16em] align-top">
              <motion.span
                className={cn('inline-block', accent && 'italic', accent && (tone === 'dark' ? 'text-brass' : 'text-bronze'))}
                initial={reduced ? { opacity: 0 } : { y: '118%' }}
                animate={reduced ? { opacity: visible ? 1 : 0 } : { y: visible ? '0%' : '118%' }}
                transition={
                  reduced ? { duration: 0.3 } : { duration, ease: easeOut, delay: visible ? delay + i * stagger : 0 }
                }
              >
                {word}
              </motion.span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  )
}
export default memo(SplitWords)
