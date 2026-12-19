import { useInView } from 'framer-motion'
import { useCallback, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Amenities from '../components/detail/Amenities'
import DetailHero from '../components/detail/DetailHero'
import FactsRail, { FactsStrip, ViewingBar } from '../components/detail/FactsRail'
import FloorPlan from '../components/detail/FloorPlan'
import GalleryDrag from '../components/detail/GalleryDrag'
import MiniMap from '../components/detail/MiniMap'
import SimilarDeck from '../components/detail/SimilarDeck'
import ViewingDrawer from '../components/detail/ViewingDrawer'
import ArchImage from '../components/ui/ArchImage'
import MaskReveal from '../components/ui/MaskReveal'
import Reveal from '../components/ui/Reveal'
import ScrollFill from '../components/ui/ScrollFill'
import { findProperty } from '../data/properties'
import usePageTitle from '../hooks/usePageTitle'
import NotFound from './NotFound'

function Detail({ property }) {
  usePageTitle(property.name)
  const [open, setOpen] = useState(false)
  const request = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])
  const body = useRef(null)
  const reading = useInView(body, { margin: '-20% 0px -20% 0px' })
  const [first, second] = property.story

  return (
    <>
      <DetailHero property={property} />
      <div ref={body}>
        <section data-theme="light" className="sheet relative z-10 bg-ivory text-ink">
          <FactsStrip property={property} />
          <div className="shell grid gap-16 py-16 lg:grid-cols-[1fr_17rem] lg:gap-24 lg:py-36">
            <div>
              <ScrollFill
                segments={[property.lead]}
                className="max-w-[20em] font-display text-[clamp(1.9rem,4.2vw,3.75rem)] leading-[1.1] tracking-[-0.01em]"
              />
              <div className="mt-16 grid gap-12 text-bark md:grid-cols-2 lg:mt-24">
                <Reveal>
                  <p>{first}</p>
                </Reveal>
                <MaskReveal className="aspect-[3/4] w-4/5 max-md:ml-auto md:row-span-2 md:mt-24 md:w-full">
                  <ArchImage src={property.image} alt={`Detail of ${property.name}`} position="50% 70%" zoom={1.5} className="h-full w-full" />
                </MaskReveal>
                <Reveal delay={0.1}>
                  <p>{second}</p>
                </Reveal>
              </div>
            </div>
            <FactsRail property={property} onRequest={request} />
          </div>
        </section>
        <GalleryDrag property={property} />
        <FloorPlan property={property} />
        <Amenities property={property} />
        <MiniMap property={property} />
      </div>
      <SimilarDeck current={property.slug} />
      <ViewingBar show={reading && !open} onRequest={request} />
      <ViewingDrawer open={open} onClose={close} property={property} />
    </>
  )
}

export default function PropertyDetail() {
  const { slug } = useParams()
  const property = findProperty(slug)
  return property ? <Detail property={property} /> : <NotFound />
}
