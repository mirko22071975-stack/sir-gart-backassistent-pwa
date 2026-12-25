import { useSyncExternalStore } from 'react'
/** Adressen wie #rezept-dinkelbrot: Seite vor dem ersten Bindestrich, Kennung danach. */
const read = () => (typeof location === 'undefined' ? '' : decodeURIComponent(location.hash.slice(1)))
export function useRoute(): { page: string; arg: string } {
  const h = useSyncExternalStore(f => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, read)
  const i = h.indexOf('-')
  return i < 0 ? { page: h || 'start', arg: '' } : { page: h.slice(0, i), arg: h.slice(i + 1) }
}
export const go = (to: string) => { location.hash = to }
