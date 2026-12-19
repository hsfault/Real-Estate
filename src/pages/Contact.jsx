import Concierge from '../components/contact/Concierge'
import DirectLines from '../components/contact/DirectLines'
import usePageTitle from '../hooks/usePageTitle'

export default function Contact() {
  usePageTitle('Contact')
  return (
    <>
      <Concierge />
      <DirectLines />
    </>
  )
}
