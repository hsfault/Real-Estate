import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import GrainOverlay from './components/layout/GrainOverlay'
import PageTransition from './components/layout/PageTransition'
import Preloader, { shouldPreload } from './components/layout/Preloader'
import SmoothScroll from './components/layout/SmoothScroll'

if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'

export default function App() {
  const [loading, setLoading] = useState(shouldPreload)
  const [covered, setCovered] = useState(loading)

  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <SmoothScroll>
          <PageTransition held={covered} />
          <GrainOverlay />
          {loading && <Preloader onExit={() => setCovered(false)} onDone={() => setLoading(false)} />}
        </SmoothScroll>
      </MotionConfig>
    </BrowserRouter>
  )
}
