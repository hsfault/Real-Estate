import { matchPath } from 'react-router-dom'
import { findProperty } from './data/properties'

// Each page is its own chunk. The transition curtain waits for the chunk before it lifts.
const routes = [
  { path: '/', label: 'Home', load: () => import('./pages/Home') },
  { path: '/properties', label: 'Properties', load: () => import('./pages/Properties') },
  {
    path: '/properties/:slug',
    label: ({ slug }) => findProperty(slug)?.name ?? 'Not found',
    load: () => import('./pages/PropertyDetail'),
  },
  { path: '/locations', label: 'Locations', load: () => import('./pages/Locations') },
  { path: '/about', label: 'About', load: () => import('./pages/About') },
  { path: '/contact', label: 'Contact', load: () => import('./pages/Contact') },
  { path: '*', label: 'Not found', load: () => import('./pages/NotFound') },
]

export function findRoute(pathname) {
  for (const route of routes) {
    const match = matchPath(route.path, pathname)
    if (match) {
      const label = typeof route.label === 'function' ? route.label(match.params) : route.label
      return { ...route, label }
    }
  }
  return routes[routes.length - 1]
}

export default routes
