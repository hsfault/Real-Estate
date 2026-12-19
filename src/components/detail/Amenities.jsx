import { motion } from 'framer-motion'
import useReveal from '../../hooks/useReveal'
import { easeInOut, easeOut } from '../../lib/easing'
import SplitWords from '../ui/SplitWords'

// One continuous-looking line icon per idea, on a 40 x 40 canvas.
const icons = {
  waves: 'M4 16q5-5 10 0t10 0t12 0M4 24q5-5 10 0t10 0t12 0M4 32q5-5 10 0t10 0t12 0',
  view: 'M3 20Q20 4 37 20Q20 36 3 20ZM20 14a6 6 0 1 0 0 12a6 6 0 1 0 0-12',
  wine: 'M13 5H27L26 15a6 6 0 0 1-12 0ZM20 21V34M13 35H27',
  cinema: 'M4 9H36V28H4ZM13 35H27M20 28V35M17 14L25 18.5L17 23Z',
  car: 'M5 27V20L9 11H31L35 20V27ZM5 20H35M11 27V31M29 27V31M11 23.5H13M27 23.5H29',
  leaf: 'M8 33Q6 10 33 6Q35 32 12 30M8 33Q16 20 26 14',
  fire: 'M20 4Q31 15 29 25a9 9 0 0 1-18 0Q11 18 16 15Q17 20 20 20Q23 14 20 4Z',
  kitchen: 'M12 5V16M8 5V13a4 4 0 0 0 8 0V5M12 17V35M28 35V5Q22 10 23 22H28',
  lift: 'M8 4H32V36H8ZM20 4V36M14 17L14 12M12 14L14 12L16 14M26 23V28M24 26L26 28L28 26',
  gym: 'M4 20H36M9 12V28M14 9V31M26 9V31M31 12V28',
  spa: 'M20 34Q6 30 5 18Q15 18 20 34Q25 18 35 18Q34 30 20 34ZM20 34Q12 18 20 6Q28 18 20 34',
  bell: 'M6 29H34M9 29a11 11 0 0 1 22 0M20 18V13M16 12H24',
  boat: 'M5 27H35L30 34H10ZM19 27V5L32 23H19M16 12V23H9Z',
  home: 'M6 19L20 6L34 19M10 16V34H30V16M17 34V25H23V34',
  path: 'M14 36Q10 28 20 24T22 12Q18 8 22 4M26 36Q24 30 30 26T32 14',
  boot: 'M12 5H24V21Q34 22 35 30H12ZM10 35H36M12 12H24',
}
const iconFor = {
  'Infinity pool': 'waves',
  'Ocean views': 'view',
  'Skyline views': 'view',
  'Lake views': 'view',
  'Mountain views': 'view',
  'Wine cellar': 'wine',
  'Cinema room': 'cinema',
  'Garage for four': 'car',
  'Native garden': 'leaf',
  'Lemon courtyard': 'leaf',
  'Walled garden': 'leaf',
  'Fire terrace': 'fire',
  'Stone hearth': 'fire',
  'Wood-fired oven': 'fire',
  'Chef’s kitchen': 'kitchen',
  'Private lift': 'lift',
  'Fitness studio': 'gym',
  'Yoga deck': 'spa',
  'Spa and steam': 'spa',
  'Outdoor bath': 'spa',
  Concierge: 'bell',
  'Private mooring': 'boat',
  'Guest house': 'home',
  'Mews house': 'home',
  'Forest trails': 'path',
  'Beach path': 'path',
  'Boot room': 'boot',
}

export default function Amenities({ property }) {
  const [ref, shown] = useReveal()
  return (
    <section data-theme="light" className="relative z-10 bg-ivory pb-24 text-ink lg:pb-36">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <SplitWords text="What *stays* with the house" tone="light" className="t-h2" />
        <ul ref={ref} className="grid content-start md:grid-cols-2 md:gap-x-14">
          {property.amenities.map((label, i) => (
            <li key={label} className="relative flex items-center gap-6 py-5">
              <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" fill="none" stroke="#7E6228" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <motion.path
                  d={icons[iconFor[label]] ?? icons.home}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={shown ? { pathLength: 1, opacity: 1 } : undefined}
                  transition={{ pathLength: { duration: 1.2, ease: easeInOut, delay: i * 0.07 }, opacity: { duration: 0.01, delay: i * 0.07 } }}
                />
              </svg>
              <motion.span
                className="font-display text-2xl"
                initial={{ opacity: 0, y: 16 }}
                animate={shown ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.7, ease: easeOut, delay: 0.15 + i * 0.07 }}
              >
                {label}
              </motion.span>
              <motion.span
                className="absolute inset-x-0 bottom-0 h-px origin-left bg-umber/40"
                initial={{ scaleX: 0 }}
                animate={shown ? { scaleX: 1 } : undefined}
                transition={{ duration: 0.9, ease: easeInOut, delay: i * 0.07 }}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
