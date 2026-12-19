import useMediaQuery from './useMediaQuery'

export default function useReducedMotionSafe() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
