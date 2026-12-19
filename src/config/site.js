// Rename the brand here. Everything on the site reads from this file.
const site = {
  name: 'LUMEN',
  fullName: 'LUMEN Estates',
  tagline: 'Homes that hold the light',
  since: 2009,
  year: 2026,
  nav: [
    { label: 'Properties', to: '/properties' },
    { label: 'Locations', to: '/locations' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
  email: 'private@lumen-estates.example',
  phone: '+1 310 555 0148',
  whatsapp: 'https://wa.me/13105550148',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'YouTube', href: 'https://www.youtube.com/' },
  ],
  offices: [
    {
      city: 'Malibu',
      address: '22 Pacific Bluff Road, Malibu, CA 90265',
      phone: '+1 310 555 0148',
      email: 'malibu@lumen-estates.example',
      timeZone: 'America/Los_Angeles',
    },
    {
      city: 'Dubai',
      address: 'Level 41, Marina Gate, Dubai Marina',
      phone: '+971 4 555 0162',
      email: 'dubai@lumen-estates.example',
      timeZone: 'Asia/Dubai',
    },
    {
      city: 'London',
      address: '9 Alder Mews, Mayfair, London W1K',
      phone: '+44 20 7946 0173',
      email: 'london@lumen-estates.example',
      timeZone: 'Europe/London',
    },
  ],
}

export default site
