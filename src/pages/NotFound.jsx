import LightLeak from '../components/ui/LightLeak'
import LineHouse from '../components/ui/LineHouse'
import Reveal from '../components/ui/Reveal'
import SplitWords from '../components/ui/SplitWords'
import UnderlineLink from '../components/ui/UnderlineLink'
import usePageTitle from '../hooks/usePageTitle'

export default function NotFound() {
  usePageTitle('This room doesn’t exist')
  return (
    <section data-theme="dark" className="relative grid min-h-[100svh] place-items-center overflow-clip bg-ink px-5 pt-28 pb-16 text-center text-ivory">
      <LightLeak />
      <div className="relative flex flex-col items-center">
        <LineHouse className="w-[min(80vw,26rem)]" />
        <SplitWords as="h1" text="This room doesn’t *exist.*" className="t-h2 mt-12" />
        <Reveal delay={0.3}>
          <UnderlineLink to="/" arrow rest="line" className="mt-8 font-medium text-brass">
            Back to the front door
          </UnderlineLink>
        </Reveal>
      </div>
    </section>
  )
}
