import useMediaQuery from './useMediaQuery'

export default function useIsFinePointer() {
  return useMediaQuery('(hover: hover) and (pointer: fine)')
}
