import Anatomy3D from '../components/home/Anatomy3D'
import Corridor from '../components/home/Corridor'
import CtaBand from '../components/home/CtaBand'
import Hero from '../components/home/Hero'
import LocationsMap from '../components/home/LocationsMap'
import Numbers from '../components/home/Numbers'
import PressMarquee from '../components/home/PressMarquee'
import Process from '../components/home/Process'
import Statement from '../components/home/Statement'
import Testimonials from '../components/home/Testimonials'
import TourExpand from '../components/home/TourExpand'
import usePageTitle from '../hooks/usePageTitle'

export default function Home() {
  usePageTitle()
  return (
    <>
      {/* Shared container: the hero stays pinned while the statement slides over it. */}
      <div className="relative">
        <Hero />
        <Statement />
      </div>
      <Corridor />
      <Anatomy3D />
      <LocationsMap />
      <Process />
      <Numbers />
      <TourExpand />
      <PressMarquee />
      <Testimonials />
      <CtaBand
        title="Find the one that feels like *home.*"
        primary={{ label: 'Start your search', to: '/contact' }}
        secondary={{ label: 'Browse residences', to: '/properties' }}
      />
    </>
  )
}
