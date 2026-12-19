import ArchImage from '../ui/ArchImage'
import MaskReveal from '../ui/MaskReveal'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

const paragraphs = [
  'The company began with a complaint. Isabelle Laurent had shown a house on a grey Tuesday at eleven in the morning, and it had looked like nothing at all. She asked the owner if she could come back at six.',
  'At six the house was extraordinary. The same rooms, the same furniture, and light lying across the floor like something spilled. She sold it that evening to the first person who saw it, and has never held a viewing at the wrong hour since.',
  'That is still most of what we do. We go early, we go late, and we wait. We write down where the sun lands and how long it stays. We notice which chair the owners actually sit in.',
  'There are forty-one of us now, in three offices. We turn down more homes than we take, and we would rather lose a sale than place someone in a house that does not suit them. It has turned out to be good business. It was never meant to be a strategy.',
]

export default function StoryStick() {
  return (
    <section data-theme="light" className="sheet section-y relative z-10 bg-ivory text-ink">
      <div className="shell grid gap-14 md:grid-cols-2 lg:gap-28">
        <div className="md:sticky md:top-28 md:self-start">
          <MaskReveal className="h-[60svh] w-4/5 md:h-[74vh] md:w-full lg:w-5/6">
            <ArchImage src="/images/about-staircase.webp" alt="A curved plaster staircase with a brass handrail, rising to a round skylight" className="h-full w-full" />
          </MaskReveal>
        </div>
        <div className="md:py-[10vh]">
          <SplitWords text="It started with the *wrong hour*" tone="light" className="t-h2" />
          <div className="mt-12 grid gap-12 lg:mt-24 lg:gap-28">
            {paragraphs.map((text, i) => (
              <Reveal key={i} y={40}>
                <p className={i === 0 ? 'font-display text-2xl leading-snug lg:text-3xl' : 'max-w-lg text-lg text-bark'}>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
