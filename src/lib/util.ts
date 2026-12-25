export const MIN = 60_000
export const HOUR = 60 * MIN
export const DAY = 24 * HOUR
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
export const round = (n: number, step = 1) => Math.round(n / step) * step

/** Zahlen aus deutschen Eingaben ("2,5") lesen. */
export function parseNum(s: string): number {
  const n = Number(s.trim().replace(',', '.'))
  return s.trim() !== '' && Number.isFinite(n) ? n : NaN
}
export const fmt = (n: number, max = 0) =>
  Number.isFinite(n) ? n.toLocaleString('de-DE', { maximumFractionDigits: max }) : '–'
/** Kleine Mengen brauchen eine Nachkommastelle, große nicht. */
export const fmtG = (n: number) => fmt(n, n < 20 ? 1 : 0)
export const euro = (n: number) =>
  Number.isFinite(n) ? n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }) : '–'
export function duration(min: number): string {
  const m = Math.max(0, Math.round(min))
  if (m < 60) return `${m} Min.`
  const h = Math.floor(m / 60), r = m % 60
  return r ? `${h} Std. ${r} Min.` : `${h} Std.`
}
const pad = (n: number) => String(n).padStart(2, '0')
export function isoDate(d: Date | number = new Date()): string {
  const x = new Date(d)
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}
/** Wert für <input type="datetime-local"> in Ortszeit. */
export const toLocalInput = (ms: number) => {
  const d = new Date(ms)
  return `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export const fromLocalInput = (s: string) => new Date(s).getTime()
/** Datum ohne Uhrzeit als Ortszeit lesen (new Date('2026-08-10') wäre UTC). */
export const parseDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
export const time = (ms: number) => new Date(ms).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
export const date = (ms: number) => new Date(ms).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })
export function dayLabel(ms: number, now = Date.now()): string {
  const diff = Math.round((parseDate(isoDate(ms)).getTime() - parseDate(isoDate(now)).getTime()) / DAY)
  if (diff === 0) return 'Heute'
  if (diff === 1) return 'Morgen'
  if (diff === -1) return 'Gestern'
  return new Date(ms).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })
}
export const when = (ms: number, now = Date.now()) => `${dayLabel(ms, now)}, ${time(ms)}`
