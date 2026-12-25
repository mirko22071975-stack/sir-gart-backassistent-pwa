import { DAY, isoDate, parseDate } from './util'

export function ageDays(born: string, now = Date.now()): number {
  return Math.round((parseDate(isoDate(now)).getTime() - parseDate(born).getTime()) / DAY)
}
export function ageText(born: string, now = Date.now()): string {
  const d = ageDays(born, now)
  if (d < 0) return 'noch nicht geboren'
  if (d === 0) return 'heute geboren'
  if (d === 1) return '1 Tag alt'
  if (d < 60) return `${d} Tage alt`
  const a = parseDate(born), b = new Date(now)
  let months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()
  if (b.getDate() < a.getDate()) months--
  if (months < 12) return `${months} ${months === 1 ? 'Monat' : 'Monate'} alt (${d} Tage)`
  const y = Math.floor(months / 12), m = months % 12
  return `${y} ${y === 1 ? 'Jahr' : 'Jahre'}${m ? ` und ${m} ${m === 1 ? 'Monat' : 'Monate'}` : ''} alt`
}
const MARKS = [7, 14, 30, 50, 100, 150, 200, 250, 300, 500, 750, 1000, 1500, 2000, 3000, 5000]
export interface Milestone { label: string; date: number; days: number; birthday: boolean }
function birthday(born: string, year: number): Milestone | null {
  const b = parseDate(born), n = year - b.getFullYear()
  if (n < 1) return null
  const d = new Date(year, b.getMonth(), b.getDate())
  return { label: `${n}. Geburtstag`, date: d.getTime(), days: Math.round((d.getTime() - b.getTime()) / DAY), birthday: true }
}
export function milestones(born: string, now = Date.now()): { today: Milestone | null; next: Milestone; past: Milestone[] } {
  const b = parseDate(born), age = ageDays(born, now), y = new Date(now).getFullYear()
  const all: Milestone[] = MARKS.map(m => ({
    label: `${m} Tage`, days: m, birthday: false, date: new Date(b.getFullYear(), b.getMonth(), b.getDate() + m).getTime(),
  }))
  for (let i = b.getFullYear() + 1; i <= y + 1; i++) { const x = birthday(born, i); if (x) all.push(x) }
  all.sort((p, q) => p.days - q.days)
  return {
    today: all.find(m => m.birthday && m.days === age) ?? all.find(m => m.days === age) ?? null,
    next: all.find(m => m.days > age)!, past: all.filter(m => m.days <= age && m.days > 0).reverse(),
  }
}
