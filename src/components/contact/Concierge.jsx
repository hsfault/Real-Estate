import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import locations from '../../data/locations'
import { useReady } from '../../hooks/useReveal'
import { easeInOut, easeOut } from '../../lib/easing'
import { softSwap } from '../../lib/motion'
import { cn } from '../../lib/utils'
import { DigitRoller } from '../ui/Counter'
import { ArrowLeft, SwapArrow } from '../ui/Icons'
import LightLeak from '../ui/LightLeak'
import LineSlider from '../ui/LineSlider'
import MagneticButton from '../ui/MagneticButton'
import UnderlineLink from '../ui/UnderlineLink'
import HouseDrawing from './HouseDrawing'
import KeyTurn from './KeyTurn'

const blank = { name: '', goal: '', home: '', place: '', otherPlace: '', budget: 2.4, email: '', phone: '', method: 'Call' }
const budgetScale = { min: 1, max: 10, step: 0.1 }
const budgetText = (v) => `$${v.toFixed(1)}M${v >= budgetScale.max ? '+' : ''}`

const steps = [
  { key: 'name', ask: () => 'First, what should we call you?', check: (a) => (a.name.trim() ? '' : 'Any name you like to be called by.') },
  { key: 'goal', ask: (a) => `Hello, ${a.name.trim()}. Are you looking to…`, options: ['Buy', 'Rent', 'Sell', 'Invest'], check: (a) => (a.goal ? '' : 'Choose whichever is closest.') },
  { key: 'home', ask: () => 'What kind of home?', options: ['Villa', 'Penthouse', 'Townhouse', 'Land', 'Not sure'], check: (a) => (a.home ? '' : 'Choose one. “Not sure” is a fine answer.') },
  { key: 'place', ask: () => 'Where do you imagine it?', options: locations.map((l) => l.city), check: (a) => (a.place || a.otherPlace.trim() ? '' : 'Pick a city, or tell us somewhere else.') },
  { key: 'budget', ask: () => 'Roughly what budget?', check: () => '' },
  {
    key: 'reach',
    ask: () => 'How do we reach you?',
    check: (a) => {
      const email = /^\S+@\S+\.\S+$/.test(a.email.trim())
      const phone = a.phone.replace(/\D/g, '').length >= 7
      if (a.email.trim() && !email) return 'That email address looks incomplete.'
      if (a.method === 'Email' && !email) return 'An email address, so we can write to you.'
      if (a.method !== 'Email' && !phone) return 'A phone number with its country code, please.'
      return ''
    },
  },
]

/** The brief as one sentence, written the way a person would say it. */
function summarise(a) {
  const place = a.otherPlace.trim() || a.place
  const kinds = { Land: 'land', 'Not sure': 'a home' }
  const home = kinds[a.home] ?? `a ${a.home.toLowerCase()}`
  const verb = a.goal === 'Invest' ? `invest in ${home}` : `${a.goal.toLowerCase()} ${home}`
  return `You’re looking to ${verb} in ${place}, around ${budgetText(a.budget)}.`
}

const questionWord = {
  initial: { y: '115%' },
  animate: { y: '0%', transition: { duration: 0.7, ease: easeOut } },
  exit: { y: '-115%', transition: { duration: 0.35, ease: easeInOut } },
}

function Question({ text, id, show }) {
  return (
    <motion.h1
      id={id}
      className="font-display text-[clamp(2.1rem,4.6vw,4.25rem)] leading-[1.02] tracking-[-0.01em]"
      initial="initial"
      animate={show ? 'animate' : 'initial'}
      exit="exit"
      variants={{ animate: { transition: { staggerChildren: 0.02 } }, exit: { transition: { staggerChildren: 0.012 } } }}
      aria-label={text}
    >
      {text.split(' ').map((word, i) => (
        <span key={i} aria-hidden="true">
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
            <motion.span className="inline-block" variants={questionWord}>
              {word}
            </motion.span>
          </span>{' '}
        </span>
      ))}
    </motion.h1>
  )
}

function Line({ label, value, onChange, className, ...input }) {
  return (
    <label className="line-wrap" data-filled={Boolean(value)}>
      <span className="sr-only">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} className={cn('line-input min-h-14', className)} {...input} />
    </label>
  )
}

function Choices({ options, value, onChoose, labelledBy }) {
  return (
    <div className="flex flex-wrap gap-3" role="group" aria-labelledby={labelledBy}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          data-fill="left"
          data-active={value === option}
          aria-pressed={value === option}
          onClick={() => onChoose(option)}
          className="fill-btn shape-pill min-h-14 border border-stone/60 px-7 font-display text-2xl active:scale-[0.97] lg:min-h-16 lg:px-9 lg:text-3xl"
        >
          {option}
        </button>
      ))}
    </div>
  )
}

function Answer({ step, answers, set, onChoose, questionId }) {
  switch (step.key) {
    case 'name':
      return <Line label="Your name" value={answers.name} onChange={set('name')} autoComplete="given-name" className="text-[clamp(2.25rem,6vw,5rem)] leading-tight" enterKeyHint="next" />
    case 'place':
      return (
        <div className="grid gap-6">
          <Choices options={step.options} value={answers.otherPlace ? '' : answers.place} onChoose={onChoose} labelledBy={questionId} />
          <Line label="Somewhere else…" value={answers.otherPlace} onChange={set('otherPlace')} className="text-2xl lg:text-3xl" enterKeyHint="next" />
        </div>
      )
    case 'budget':
      return (
        <div>
          <p className="font-display text-[clamp(4.5rem,12vw,10rem)] tracking-[-0.03em] text-brass">
            <DigitRoller value={budgetText(answers.budget)} duration={0.5} />
          </p>
          <div className="mt-4">
            <LineSlider
              {...budgetScale}
              value={[answers.budget]}
              labels={['Budget']}
              format={budgetText}
              onChange={([v]) => set('budget')(Math.round(v * 10) / 10)}
            />
          </div>
          <p className="mt-1 flex justify-between text-sm text-mist" aria-hidden="true">
            <span>$1M</span>
            <span>$10M+</span>
          </p>
        </div>
      )
    case 'reach':
      return (
        <div className="grid gap-5">
          <Line label="Email" value={answers.email} onChange={set('email')} type="email" autoComplete="email" inputMode="email" className="text-2xl lg:text-4xl" />
          <Line label="Phone" value={answers.phone} onChange={set('phone')} type="tel" autoComplete="tel" inputMode="tel" className="text-2xl lg:text-4xl" />
          <div className="flex flex-wrap gap-2 pt-2" role="group" aria-label="Preferred way to reach you">
            {['Call', 'Email', 'WhatsApp'].map((m) => (
              <button
                key={m}
                type="button"
                data-fill="left"
                data-active={answers.method === m}
                aria-pressed={answers.method === m}
                onClick={() => set('method')(m)}
                className="fill-btn shape-pill min-h-11 border border-stone/60 px-6 font-medium"
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      )
    default:
      return <Choices options={step.options} value={answers[step.key]} onChoose={onChoose} labelledBy={questionId} />
  }
}

export default function Concierge() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState(blank)
  const [hint, setHint] = useState('')
  const [stage, setStage] = useState('asking') // asking | turning | sent
  const panel = useRef(null)
  const moved = useRef(false)
  const shake = useAnimationControls()
  const questionId = useId()
  const ready = useReady()
  const step = steps[index]
  const final = index === steps.length - 1
  const asking = stage === 'asking'

  const set = (key) => (value) => {
    setHint('')
    setAnswers((a) => ({ ...a, [key]: value }))
  }

  const advance = useCallback(
    (given) => {
      const problem = steps[index].check(given)
      if (problem) {
        setHint(problem)
        shake.start({ x: [0, -6, 6, -6, 6, 0], transition: { duration: 0.3 } })
        return
      }
      moved.current = true
      setHint('')
      if (index === steps.length - 1) setStage('turning')
      else setIndex(index + 1)
    },
    [index, shake],
  )

  const back = useCallback(() => {
    moved.current = true
    setHint('')
    setIndex((i) => Math.max(0, i - 1))
  }, [])

  // Choosing a word is an answer in itself: let the fill land, then move on.
  const [pending, setPending] = useState(null)
  const choose = (option) => {
    const next = { ...answers, [step.key]: option, ...(step.key === 'place' && { otherPlace: '' }) }
    setHint('')
    setAnswers(next)
    setPending(next)
  }
  useEffect(() => {
    if (!pending) return undefined
    const id = setTimeout(() => {
      setPending(null)
      advance(pending)
    }, 520)
    return () => clearTimeout(id)
  }, [pending, advance])

  useEffect(() => {
    if (stage !== 'turning') return undefined
    const id = setTimeout(() => setStage('sent'), 2300)
    return () => clearTimeout(id)
  }, [stage])

  useEffect(() => {
    if (!asking) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape' && panel.current?.contains(document.activeElement)) {
        setPending(null)
        back()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [asking, back])

  // Carry focus to the new answer, but never steal it when the page first opens.
  const focusAnswer = () => {
    if (!moved.current) return
    panel.current?.querySelector('[data-answer] :is(input, button, [role="slider"])')?.focus({ preventScroll: true })
  }

  const restart = () => {
    moved.current = true
    setAnswers(blank)
    setIndex(0)
    setStage('asking')
  }

  const name = answers.name.trim()
  const lit = stage !== 'asking'

  return (
    <section data-theme="dark" className="relative min-h-[100svh] overflow-clip bg-ink pb-16 text-ivory lg:pb-0">
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 1.6, delay: lit ? 1.2 : 0 }}>
        <LightLeak />
      </motion.div>
      <div className="shell relative grid lg:min-h-[100svh] lg:grid-cols-[45fr_55fr] lg:items-center lg:gap-16">
        <div className="relative h-[38svh] pt-20 lg:h-[62vh] lg:pt-0">
          <HouseDrawing steps={lit ? 5 : index} lit={lit} />
          <AnimatePresence>
            {asking && index === 0 && (
              <motion.p
                className="absolute inset-x-0 bottom-4 text-center text-sm text-mist lg:bottom-1/3 lg:text-base"
                initial={{ opacity: 0 }}
                animate={{ opacity: ready ? 1 : 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                Build your brief.
                <br />
                The house draws itself as you answer.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div ref={panel} className="relative pt-8 lg:pt-24 lg:pb-16">
          <p className="sr-only" aria-live="polite">
            {asking ? `Question ${index + 1} of ${steps.length}. ${step.ask(answers)}` : ''}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            {asking && (
              <motion.form
                key="asking"
                noValidate
                exit={{ opacity: 0, y: -12, transition: { duration: 0.35 } }}
                onSubmit={(event) => {
                  event.preventDefault()
                  if (!pending) advance(answers)
                }}
              >
                <div className="min-h-[5.2rem] lg:min-h-[9rem] lg:content-end">
                  <AnimatePresence mode="wait">
                    <Question key={index} id={questionId} text={step.ask(answers)} show={ready} />
                  </AnimatePresence>
                </div>
                <motion.div animate={shake} className="mt-8 min-h-[13rem] lg:mt-12 lg:min-h-[17rem]">
                  <AnimatePresence mode="wait" onExitComplete={focusAnswer}>
                    <motion.div key={index} {...softSwap} animate={ready ? softSwap.animate : softSwap.initial} onAnimationStart={focusAnswer} data-answer>
                      <Answer step={step} answers={answers} set={set} onChoose={choose} questionId={questionId} />
                    </motion.div>
                  </AnimatePresence>
                  <p className="min-h-7 pt-3 text-ember" role="alert">
                    {hint}
                  </p>
                </motion.div>
                <div className="mt-4 flex items-center gap-5">
                  <button
                    type="button"
                    onClick={back}
                    aria-label="Previous question"
                    disabled={index === 0}
                    className={cn('fill-btn shape-oval grid h-12 w-12 place-items-center border border-stone/60', index === 0 && 'hidden')}
                  >
                    <ArrowLeft />
                  </button>
                  <MagneticButton type="submit" look={final ? 'solid' : 'circle'} aria-label={final ? undefined : 'Next question'}>
                    {final && 'Send my brief'}
                    <SwapArrow />
                  </MagneticButton>
                  <p className="ml-auto font-display text-2xl text-mist tabular-nums" aria-hidden="true">
                    <span className="text-brass">{index + 1}</span> / {steps.length}
                  </p>
                </div>
              </motion.form>
            )}
            {stage === 'turning' && (
              <motion.div key="turning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <KeyTurn />
              </motion.div>
            )}
            {stage === 'sent' && (
              <motion.div key="sent" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: easeOut }} role="status">
                <h1 className="font-display text-[clamp(2.4rem,5.4vw,5rem)] leading-[1] tracking-[-0.01em]">
                  Your brief is with us, <em className="text-brass">{name}.</em>
                </h1>
                <p className="mt-6 text-lg">Expect a call within 24 hours.</p>
                <p className="mt-10 max-w-lg font-display text-2xl leading-snug text-mist lg:text-3xl">{summarise(answers)}</p>
                <UnderlineLink onClick={restart} rest="line" className="mt-8 font-medium text-brass">
                  Start again
                </UnderlineLink>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
