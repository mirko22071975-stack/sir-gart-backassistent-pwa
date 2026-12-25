import type { Activity, BusyWindow, PlanStep, Product, Recipe, StepKey } from './types'
import { ripenHours, tempFactor } from './feeding'
import { analyze } from './baker'
import { MIN, HOUR, DAY, clamp, duration, fmtG, round, uid } from './util'

/** Richtwerte bei 24 °C und dem genannten Starteranteil (Starter bezogen auf zugegebenes Mehl). */
interface Profile {
  bulk: number; proof: number; refInoc: number; folds: number; preheat: number; cool: number
  cold: null | { where: 'final' | 'bulk'; min: number; ideal: number; max: number }
  spread: boolean // darf früher fertig werden (Brot wird durch Warten nicht schlechter)
  batter?: boolean
}
export const PROFILES: Record<Product, Profile> = {
  sauerteigbrot: { bulk: 5, proof: 2, refInoc: 20, folds: 4, preheat: 45, cool: 90, cold: { where: 'final', min: 8, ideal: 13, max: 36 }, spread: true },
  dinkelbrot: { bulk: 5, proof: 1.75, refInoc: 20, folds: 3, preheat: 45, cool: 90, cold: { where: 'final', min: 8, ideal: 11, max: 18 }, spread: true },
  roggenbrot: { bulk: 1, proof: 2.25, refInoc: 40, folds: 0, preheat: 45, cool: 240, cold: null, spread: true },
  vollkornbrot: { bulk: 4.5, proof: 1.75, refInoc: 20, folds: 2, preheat: 45, cool: 120, cold: { where: 'final', min: 8, ideal: 10, max: 16 }, spread: true },
  broetchen: { bulk: 4.5, proof: 1.75, refInoc: 20, folds: 2, preheat: 30, cool: 20, cold: { where: 'final', min: 8, ideal: 11, max: 18 }, spread: false },
  baguette: { bulk: 5, proof: 1.25, refInoc: 20, folds: 3, preheat: 45, cool: 30, cold: { where: 'bulk', min: 8, ideal: 14, max: 30 }, spread: false },
  pizza: { bulk: 5, proof: 4, refInoc: 15, folds: 2, preheat: 45, cool: 0, cold: { where: 'bulk', min: 8, ideal: 24, max: 72 }, spread: false },
  focaccia: { bulk: 4.5, proof: 2.5, refInoc: 20, folds: 3, preheat: 30, cool: 15, cold: { where: 'bulk', min: 8, ideal: 14, max: 36 }, spread: false },
  ciabatta: { bulk: 5, proof: 1.25, refInoc: 20, folds: 4, preheat: 45, cool: 45, cold: { where: 'bulk', min: 8, ideal: 14, max: 30 }, spread: false },
  suess: { bulk: 6, proof: 3, refInoc: 25, folds: 1, preheat: 20, cool: 30, cold: { where: 'bulk', min: 8, ideal: 11, max: 18 }, spread: false },
  pancakes: { bulk: 0, proof: 0, refInoc: 60, folds: 0, preheat: 0, cool: 0, cold: null, spread: false, batter: true },
}
export const PRODUCT_NAMES: Record<Product, string> = {
  sauerteigbrot: 'Sauerteigbrot', dinkelbrot: 'Dinkelbrot', roggenbrot: 'Roggenbrot', vollkornbrot: 'Vollkornbrot', broetchen: 'Brötchen',
  baguette: 'Baguette', pizza: 'Pizza', focaccia: 'Focaccia', ciabatta: 'Ciabatta', pancakes: 'Pancakes', suess: 'Süßes Gebäck',
}

/** Woran man erkennt, dass der Schritt wirklich fertig ist. Die Uhr ist nur die Schätzung. */
export const SIGNS: Record<StepKey, string> = {
  refresh: 'Nach der Auffrischung sollte der Starter sichtbar steigen und angenehm säuerlich riechen. Schimmel, rosa oder orange Verfärbungen: entsorgen.',
  feed: 'Glas mit Gummiband auf Höhe des Starters markieren, dann siehst du später, wie weit er gestiegen ist.',
  ripen: 'Reif ist der Starter, wenn er sich etwa verdoppelt hat, die Oberfläche gewölbt und voller Bläschen ist und er noch nicht wieder einfällt.',
  autolyse: 'Das Mehl ist gleichmäßig durchfeuchtet und der Teig wirkt deutlich glatter als direkt nach dem Vermischen.',
  mix: 'Keine trockenen Mehlnester mehr. Dinkel nur kurz und sanft kneten, sein Kleber ist dehnbar, aber empfindlich.',
  salt: 'Das Salz ist vollständig aufgelöst, der Teig wird spürbar straffer.',
  bulk: 'Je nach Mehl etwa 50 bis 75 % mehr Volumen (Dinkel und Vollkorn eher 30 bis 50 %), Bläschen am Rand, der Teig wackelt beim Rütteln.',
  fold: 'Teig von allen Seiten sanft hochziehen und zur Mitte falten. Wehrt er sich oder droht zu reißen: aufhören.',
  shape: 'Der Teigling hat eine gespannte Oberfläche und läuft nicht sofort breit.',
  proof: 'Fingerprobe: Die Delle kommt langsam und nicht ganz zurück. Springt sie sofort zurück, braucht der Teig noch Zeit. Bleibt sie stehen, sofort backen.',
  cold: 'Der Teig reift langsam weiter, vor allem in den ersten Stunden, bis er durchgekühlt ist. Abgedeckt lagern, damit er nicht austrocknet.',
  preheat: 'Stein, Stahl oder Topf brauchen länger als die Luft im Ofen. Die Kontrollleuchte allein reicht nicht.',
  bake: 'Brot klingt beim Klopfen auf den Boden hohl. Sicherer ist die Kerntemperatur: etwa 96 bis 98 °C bei Broten.',
  cool: 'Auf einem Gitter auskühlen lassen. Warm angeschnittene Krume wirkt klitschig, auch wenn das Brot gut durchgebacken ist.',
  rest: 'Der Teig ist etwas dicker geworden und zeigt kleine Bläschen.',
}

export interface PlanInput {
  recipe: Recipe; mode: 'backward' | 'forward'; anchorKind: 'ready' | 'bake'; anchor: number
  roomTemp: number; activity: Activity; starterAvail: number; method: 'auto' | 'direct' | 'cold'; fridge: boolean
  windows: BusyWindow[]; now: number; preheatMin?: number; coldHours?: number; keep?: number
}
export interface FeedPlan { seed: number; flour: number; water: number; ratioText: string; refresh?: { seed: number; each: number } }
export interface Plan {
  steps: PlanStep[]; feed: FeedPlan | null; coldH: number; conflicts: string[]; feasible: boolean
  earliestReady: number | null; notes: string[]; start: number; bakeAt: number; readyAt: number; bulkH: number
}

const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h! * 60 + (m || 0) }
/** Sperrzeiten gelten ab dem Wochentag, an dem sie beginnen, auch über Mitternacht hinweg. */
export function busyAt(ms: number, windows: BusyWindow[]): BusyWindow | null {
  const d = new Date(ms), m = d.getHours() * 60 + d.getMinutes(), day = d.getDay(), prev = (day + 6) % 7
  for (const w of windows) {
    const a = toMin(w.from), b = toMin(w.to)
    if (a === b) continue
    if (a < b) { if (w.days.includes(day) && m >= a && m < b) return w }
    else if ((w.days.includes(day) && m >= a) || (w.days.includes(prev) && m < b)) return w
  }
  return null
}

const GRAIN_SPEED = { dinkel: 0.85, roggen: 0.8, weizen: 1, hartweizen: 1, emmer: 0.85, andere: 1 } as const
/** Mehlmischung: Dinkel, Roggen und Vollkorn gären in der Regel schneller. */
export function flourSpeed(r: Recipe): number {
  const fl = r.ingredients.filter(i => i.kind === 'flour'), sum = fl.reduce((s, i) => s + i.amount, 0)
  if (!sum) return 1
  return fl.reduce((s, i) => s + i.amount * GRAIN_SPEED[i.grain ?? 'andere'] * (i.whole ? 0.9 : 1), 0) / sum
}
export function fermentHours(r: Recipe, temp: number): { bulk: number; proof: number } {
  const p = PROFILES[r.product], a = analyze(r)
  const inoc = a.addedFlour ? (a.starter / a.addedFlour) * 100 : p.refInoc
  const f = tempFactor(temp) * flourSpeed(r) * Math.pow(p.refInoc / clamp(inoc, 1, 100), 0.45)
  return { bulk: p.bulk * f, proof: p.proof * f }
}

interface Raw { key: StepKey; title: string; s: number; e: number; hands: number; hint?: string } // Minuten relativ zum Teigbeginn
const r5 = (h: number) => round(h * 60, 5)

function buildRaw(i: PlanInput, ratio: number | null, coldH: number, refresh: number | null): Raw[] {
  const r = i.recipe, p = PROFILES[r.product], out: Raw[] = []
  if (ratio !== null) {
    const ripe = r5(ripenHours(ratio, i.roomTemp, i.activity === 'fridge' ? 'slow' : 'normal'))
    out.push({ key: 'ripen', title: 'Sauerteig reifen lassen', s: -ripe, e: 0, hands: 0 })
    out.push({ key: 'feed', title: 'Sauerteig füttern', s: -ripe - 10, e: -ripe, hands: 10 })
    if (refresh !== null) {
      const rr = r5(ripenHours(refresh, i.roomTemp, 'slow')), e = -ripe - 10
      out.push({ key: 'refresh', title: 'Sauerteig vorab auffrischen', s: e - rr - 10, e, hands: 10 })
    }
  }
  let t = 0
  const add = (key: StepKey, title: string, min: number, hands: number, hint?: string) => { out.push({ key, title, s: t, e: t + min, hands, hint }); t += min }
  if (p.batter) {
    add('mix', 'Teig anrühren', 10, 10, 'Nur kurz verrühren, kleine Klümpchen sind in Ordnung.')
    add('rest', 'Teig ruhen lassen', 15, 0)
    add('bake', 'Portionsweise ausbacken', r.bakeMin, r.bakeMin, 'Bei mittlerer Hitze backen und wenden, sobald die Oberfläche Blasen wirft und stumpf wird. Vollständig durchgaren.')
    return out
  }
  if (r.autolyseMin > 0) out.push({ key: 'autolyse', title: 'Autolyse: Mehl und Wasser mischen', s: -r.autolyseMin, e: 0, hands: 10 })
  const { bulk, proof } = fermentHours(r, i.roomTemp)
  const kneadHint = PROFILES[r.product].folds === 0 ? 'Roggenteig nur gründlich mischen. Er bildet kein dehnbares Klebergerüst und bleibt klebrig.' : undefined
  if (r.autolyseMin > 0) {
    add('mix', 'Hauptteig herstellen (Starter zugeben)', 15, 15, kneadHint)
    out.push({ key: 'salt', title: 'Salz einarbeiten', s: t + 20, e: t + 30, hands: 10 })
  } else add('mix', 'Hauptteig herstellen, Salz einarbeiten', 20, 20, kneadHint)
  const coldBulk = coldH > 0 && p.cold?.where === 'bulk'
  const bulkMin = Math.max(r5(bulk * (coldBulk ? 0.65 : 1)), 30)
  const bs = t
  add('bulk', p.folds ? 'Stockgare' : 'Teigruhe', bulkMin, 0)
  const first = r.autolyseMin > 0 ? 60 : 30
  const gap = Math.min(30, Math.floor((bulkMin - first) / Math.max(1, p.folds) / 5) * 5)
  for (let k = 0; k < p.folds && gap >= 15; k++)
    out.push({ key: 'fold', title: `Dehnen und Falten ${k + 1}`, s: bs + first + k * gap, e: bs + first + k * gap + 5, hands: 5 })
  if (coldBulk) add('cold', 'Kühlschrankgare (Teig in der Schüssel)', coldH * 60, 5)
  const forming = r.product === 'pizza' ? 'Teiglinge formen' : r.product === 'focaccia' ? 'Teig aufs Blech geben' : 'Formen'
  add('shape', forming, r.product === 'broetchen' || r.product === 'pizza' || r.product === 'suess' ? 25 : 15, 15)
  if (coldH > 0 && p.cold?.where === 'final') add('cold', 'Kühlschrankgare (geformter Teigling)', coldH * 60, 5)
  else add('proof', 'Stückgare', Math.max(30, r5(proof * (coldBulk && r.product !== 'pizza' ? 1.3 : 1))), 0,
    r.product === 'pizza' ? 'Die Teiglinge sind entspannt, luftig und lassen sich ohne Rückfedern ausziehen.' : undefined)
  const pre = i.preheatMin ?? p.preheat
  out.push({ key: 'preheat', title: 'Backofen vorheizen', s: t - pre, e: t, hands: 5 })
  add('bake', 'Backen', r.product === 'pizza' ? Math.max(15, r.bakeMin * r.pieces) : r.bakeMin, 10,
    r.product === 'pizza' ? 'Fertig, wenn der Rand aufgegangen und gebräunt ist und der Belag Blasen wirft. Zeit je Pizza nach Ofentyp.' : undefined)
  if (p.cool) add('cool', r.product === 'roggenbrot' ? 'Auskühlen (Roggen schneidet sich am nächsten Tag am besten)' : 'Auskühlen', p.cool, 0)
  return out
}

export function planBake(i: PlanInput): Plan {
  const r = i.recipe, p = PROFILES[r.product], need = analyze(r).starter, keep = i.keep ?? 20, target = need + keep
  const notes: string[] = [], anchor = i.anchor
  const canCold = !!p.cold && i.fridge && i.method !== 'direct'
  if (i.method === 'cold' && !p.cold) notes.push('Für dieses Gebäck ist keine Kühlschrankgare vorgesehen, deshalb wird warm geführt.')
  if (i.method === 'cold' && p.cold && !i.fridge) notes.push('Ohne Kühlschrank ist keine kalte Gare möglich, deshalb wird warm geführt.')
  const colds: number[] = []
  if (!(canCold && i.method === 'cold') && !(canCold && i.coldHours)) colds.push(0)
  if (canCold) {
    if (i.coldHours) colds.push(clamp(i.coldHours, p.cold!.min, p.cold!.max))
    else for (let h = p.cold!.min; h <= p.cold!.max; h += h < 24 ? 0.5 : 2) colds.push(h)
  }
  // Fütterungsvarianten: nur Verhältnisse, für die der vorhandene Starter reicht.
  const RATIOS = [1, 2, 3, 4, 5, 7, 10]
  type Var = { ratio: number | null; refresh: number | null; pen: number }
  const vars: Var[] = []
  const forced = i.activity === 'neglected'
  const refreshFor = (ratio: number) => {
    const seed = target / (1 + 2 * ratio), from = Math.min(i.starterAvail, 25)
    return clamp(Math.ceil((seed / Math.max(1, from) - 1) / 2), 1, 10)
  }
  const hasSeed = (ratio: number) => target / (1 + 2 * ratio) <= i.starterAvail + 0.01
  const anyDirect = !forced && RATIOS.some(hasSeed)
  for (const ratio of RATIOS) {
    const pen = ratio === 1 ? 12 : ratio >= 7 ? 15 : ratio === 5 ? 5 : 0
    if (anyDirect) { if (hasSeed(ratio)) vars.push({ ratio, refresh: null, pen }) }
    else vars.push({ ratio, refresh: refreshFor(ratio), pen })
  }
  if (i.activity === 'peak' && i.starterAvail >= need) vars.push({ ratio: null, refresh: null, pen: -200 })
  if (i.activity === 'peak' && i.starterAvail < need) notes.push(`Für das Rezept brauchst du ${fmtG(need)} g reifen Starter, vorhanden sind ${fmtG(i.starterAvail)} g. Deshalb ist eine Fütterung eingeplant.`)

  const shifts = i.mode === 'backward' && i.anchorKind === 'ready' && p.spread ? [0, 30, 60, 90, 120, 180, 240] : [0]
  let best: { raw: Raw[]; t0: number; v: Var; cold: number; score: number; late: number; shift: number } | null = null
  let earliest: number | null = null
  for (const v of vars) for (const cold of colds) {
    const raw = buildRaw(i, v.ratio, cold, v.refresh)
    const min = Math.min(...raw.map(x => x.s)), end = Math.max(...raw.map(x => x.e)), bake = raw.find(x => x.key === 'bake')!.s
    // Ohne Fütterung muss der Teig bald nach dem Höhepunkt starten.
    const startMs = i.mode === 'forward' ? Math.max(anchor, i.now) : i.now
    const peakOk = v.ratio !== null || i.mode === 'forward' ? v.ratio !== null || anchor <= i.now + 2 * HOUR : true
    if (peakOk) { const fin = startMs + (end - min) * MIN; if (earliest === null || fin < earliest) earliest = fin }
    for (const shift of shifts) {
      const t0 = i.mode === 'forward' ? anchor - min * MIN : anchor - ((i.anchorKind === 'bake' ? bake : end) + shift) * MIN
      const first = t0 + min * MIN
      if (v.ratio === null && first > i.now + 2 * HOUR) continue
      let score = v.pen + shift * 0.15 + (cold ? 8 + Math.abs(cold - p.cold!.ideal) * 2.5 : 0)
      for (const s of raw) if (s.hands) {
        let bad = 0
        for (let m = 0; m < s.hands; m += 5) if (busyAt(t0 + (s.s + m) * MIN, i.windows)) bad += 5
        if (bad) score += 80 + bad
      }
      const late = Math.max(0, i.now - 5 * MIN - first)
      if (late) score += 1e6 + late / MIN
      if (!best || score < best.score) best = { raw, t0, v, cold, score, late, shift }
    }
  }
  if (!best) throw new Error('Kein Plan möglich')
  const { raw, t0, v, cold } = best
  const steps: PlanStep[] = raw.map(x => ({ id: uid(), key: x.key, title: x.title, start: t0 + x.s * MIN, end: t0 + x.e * MIN, hands: x.hands, hint: x.hint ?? SIGNS[x.key] }))
    .sort((a, b) => a.start - b.start || a.end - b.end)
  let feed: FeedPlan | null = null
  if (v.ratio !== null) {
    const seed = target / (1 + 2 * v.ratio), h = r.starterHydration / 100
    // Mehl und Wasser so, dass der fertige Starter die Hydration des Rezepts behält.
    const add = target - seed, flour = add / (1 + h)
    feed = { seed, flour, water: add - flour, ratioText: `1:${v.ratio}:${v.ratio}` }
    if (Math.abs(h - 1) > 0.01) feed.ratioText = `1:${fmtG(flour / seed)}:${fmtG((add - flour) / seed)}`
    if (v.refresh !== null) {
      const from = Math.min(i.starterAvail, 25)
      feed.refresh = { seed: from, each: from * v.refresh }
      if (from * (1 + 2 * v.refresh) < seed - 0.5) notes.push('Dein Startervorrat ist sehr klein. Nach der Auffrischung reicht die Menge eventuell nicht, plane eine weitere Fütterung ein.')
    }
    const f = steps.find(s => s.key === 'feed')!
    f.hint = `${fmtG(seed)} g Starter mit ${fmtG(flour)} g Mehl und ${fmtG(feed.water)} g Wasser verrühren (${feed.ratioText}). Ergibt ${fmtG(target)} g: ${fmtG(need)} g fürs Rezept, ${fmtG(keep)} g zum Weiterführen. ${SIGNS.feed}`
    if (feed.refresh) steps.find(s => s.key === 'refresh')!.hint =
      `${fmtG(feed.refresh.seed)} g Starter mit je ${fmtG(feed.refresh.each)} g Mehl und Wasser verrühren und reifen lassen. ${SIGNS.refresh}`
  }
  const conflicts: string[] = []
  for (const s of steps) if (s.hands) for (let m = 0; m < s.hands; m += 5) {
    const w = busyAt(s.start + m * MIN, i.windows)
    if (w) { conflicts.push(`„${s.title}“ fällt in deine Sperrzeit „${w.label}“.`); break }
  }
  if (best.shift) notes.push(`Fertig ${duration(best.shift)} vor deiner Wunschzeit, so passen die Schritte besser in deinen Tag.`)
  if (cold) notes.push(`Kühlschrankgare: ${fmtG(cold)} Std. bei etwa 4 bis 6 °C.`)
  if (i.roomTemp < 18) notes.push('Unter 18 °C gärt der Teig sehr langsam und die Schätzung wird ungenauer. Ein wärmerer Platz hilft.')
  if (i.roomTemp > 28) notes.push('Über 28 °C geht es sehr schnell. Prüfe den Teig deutlich früher als geplant.')
  const start = steps[0]!.start
  return {
    steps, feed, coldH: cold, conflicts, feasible: best.late === 0, earliestReady: earliest === null ? null : Math.ceil(earliest / (5 * MIN)) * 5 * MIN, notes, start,
    bakeAt: steps.find(s => s.key === 'bake')!.start, readyAt: Math.max(...steps.map(s => s.end)), bulkH: fermentHours(r, i.roomTemp).bulk,
  }
}

/** Schritt ändern; auf Wunsch rücken alle späteren Schritte um die Verschiebung des Endes nach. */
export function moveStep(steps: PlanStep[], id: string, start: number, end: number, follow: boolean): PlanStep[] {
  const cur = steps.find(s => s.id === id)
  if (!cur) return steps
  const e = Math.max(end, start), dEnd = e - cur.end, dStart = start - cur.start
  return steps.map(s => {
    if (s.id === id) return { ...s, start, end: e }
    if (!follow || s.done) return s
    // Vorheizen läuft parallel zum Ende der Gare und wandert deshalb mit.
    const after = s.start >= cur.end || (s.key === 'preheat' && s.start >= cur.start)
    if (after) return { ...s, start: s.start + dEnd, end: s.end + dEnd }
    const inside = s.start >= cur.start && s.end <= cur.end
    return inside && dStart ? { ...s, start: s.start + dStart, end: s.end + dStart } : s
  }).sort((a, b) => a.start - b.start || a.end - b.end)
}
export const nextStep = (steps: PlanStep[]) => steps.find(s => !s.done) ?? null
export const DEFAULT_WINDOWS: BusyWindow[] = [
  { id: 'schlaf', label: 'Schlafen', days: [0, 1, 2, 3, 4, 5, 6], from: '22:30', to: '06:30' },
]
export { DAY }
