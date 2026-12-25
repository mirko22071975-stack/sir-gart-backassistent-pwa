import { describe, expect, it } from 'vitest'
import { calcFeeding, ripenHours, tempFactor } from '../src/lib/feeding'
import { ageDays, ageText, milestones } from '../src/lib/age'
import { analyze, buildDough, scaleRecipe, yeastToSourdough } from '../src/lib/baker'
import { calcCost } from '../src/lib/cost'
import { addToShopping, checkRecipe, needs } from '../src/lib/pantry'
import * as T from '../src/lib/timers'
import { toICS } from '../src/lib/ics'
import { DEFAULT_WINDOWS, busyAt, flourSpeed, moveStep, planBake, type PlanInput } from '../src/lib/planner'
import { OVENS, PIZZA_FLOURS, STYLES, pizzaRecipe, suggestStarter, type Oven, type PizzaStyle } from '../src/lib/pizza'
import { SYMPTOMS, diagnose } from '../src/lib/problems'
import { CATEGORIES, RECIPES } from '../src/data/recipes'
import { ARTICLES } from '../src/data/articles'
import { HEALTH_ARTICLES } from '../src/data/health'
import { getState, publicArticles, setPack } from '../src/store'
import { ARTICLE_FILMS, feedFilm, film, observed, stepFilm } from '../src/lib/film'
import { HOUR, MIN, parseNum } from '../src/lib/util'
import type { JournalEntry, Timer } from '../src/lib/types'

import { FLOURS, starterFromFlour } from '../src/data/content'

const rec = (id: string) => RECIPES.find(r => r.id === id)!
const at = (s: string) => new Date(s).getTime()

describe('Fütterung', () => {
  it('1:2:2 aus 20 g Starter', () => {
    const f = calcFeeding({ mode: 'starter', amount: 20, flourParts: 2, waterParts: 2, starterHydration: 100 })
    expect(f).toMatchObject({ seed: 20, flour: 40, water: 40, total: 100, hydration: 100 })
  })
  it.each([1, 2, 3, 5, 10])('Zielmenge 210 g geht bei 1:%i:%i auf', p => {
    const f = calcFeeding({ mode: 'total', amount: 210, flourParts: p, waterParts: p, starterHydration: 100 })
    expect(f.seed + f.flour + f.water).toBeCloseTo(210); expect(f.total).toBeCloseTo(210); expect(f.hydration).toBeCloseTo(100)
  })
  it('Lievito Madre 50 % bleibt bei 1:2:1 bei 50 %', () => {
    expect(calcFeeding({ mode: 'starter', amount: 30, flourParts: 2, waterParts: 1, starterHydration: 50 }).hydration).toBeCloseTo(50)
  })
  it('wärmer ist schneller, mehr Futter ist langsamer', () => {
    expect(tempFactor(32)).toBeCloseTo(0.5); expect(tempFactor(16)).toBeCloseTo(2)
    expect(ripenHours(5, 24)).toBeGreaterThan(ripenHours(1, 24))
  })
})
describe('Alter', () => {
  const now = at('2026-12-25T15:00')
  it('Sir Gärt am 25.12.2026', () => {
    expect(ageDays('2026-08-10', now)).toBe(137); expect(ageText('2026-08-10', now)).toBe('4 Monate alt (137 Tage)')
    expect(milestones('2026-08-10', now).next.label).toBe('150 Tage')
  })
  it('erster Geburtstag und Schaltjahr', () => {
    expect(milestones('2026-08-10', at('2027-08-10T08:00')).today?.label).toBe('1. Geburtstag')
    expect(milestones('2026-08-10', at('2028-08-10T08:00')).today?.label).toBe('2. Geburtstag')
    expect(ageDays('2026-03-28', at('2026-03-30T00:30'))).toBe(2)
  })
})
describe('Bäckermathematik', () => {
  it('Dinkelbrot: Starter zählt mit', () => {
    const a = analyze(rec('dinkel-sauerteigbrot'))
    expect(a.totalFlour).toBe(557.5); expect(a.totalWater).toBe(382.5); expect(a.hydration).toBeCloseTo(68.6, 1)
    expect(a.naiveHydration).toBe(65); expect(a.saltPct).toBeCloseTo(2.42, 1); expect(a.prefermented).toBeCloseTo(10.3, 1)
  })
  it('Vollkornbrot: Saaten sind optional', () => {
    expect(analyze(rec('dinkel-vollkornbrot')).hydration).toBeCloseTo(64.1, 1)
    expect(analyze(rec('dinkel-vollkornbrot'), true).dough - analyze(rec('dinkel-vollkornbrot')).dough).toBe(100)
  })
  it('buildDough und analyze sind Umkehrungen', () => {
    const d = buildDough({ basis: 'dough', amount: 1000, hydration: 70, starterPct: 20, starterHydration: 80, saltPct: 2, extras: [{ name: 'Öl', pct: 3 }] })
    expect(d.flour + d.water + d.starter + d.salt + d.extras[0]!.grams).toBeCloseTo(1000)
    const a = analyze({ starterHydration: 80, ingredients: [
      { id: '1', name: 'M', amount: d.flour, unit: 'g', kind: 'flour' }, { id: '2', name: 'W', amount: d.water, unit: 'g', kind: 'water' },
      { id: '3', name: 'S', amount: d.starter, unit: 'g', kind: 'starter' }, { id: '4', name: 'Z', amount: d.salt, unit: 'g', kind: 'salt' }] })
    expect(a.hydration).toBeCloseTo(70); expect(a.saltPct).toBeCloseTo(2); expect(a.starterPct).toBeCloseTo(20)
  })
  it('meldet unmögliche Teige', () => {
    expect(buildDough({ basis: 'flour', amount: 500, hydration: 20, starterPct: 60, starterHydration: 100, saltPct: 2, extras: [] }).error).toBeTruthy()
  })
  it('Skalieren hält Prozente, Eier bleiben halbzahlig', () => {
    const b = rec('dinkel-sauerteigbrot')
    expect(analyze(scaleRecipe(b, 3)).hydration).toBeCloseTo(analyze(b).hydration, 1)
    expect(scaleRecipe(b, 2).ingredients.find(i => i.kind === 'salt')).toMatchObject({ amount: 24, amountMax: 30 })
    expect(scaleRecipe(rec('sauerteig-pancakes'), 1.3).ingredients.find(i => i.kind === 'egg')!.amount).toBe(1.5)
  })
  it('Hefe-Ersatz erhält Teiggewicht', () => {
    const y = yeastToSourdough(500, 325); expect(y).toEqual({ starter: 100, flour: 450, water: 275 })
  })
  it('deutsche Zahlen', () => { expect(parseNum('2,5')).toBe(2.5); expect(parseNum('')).toBeNaN(); expect(parseNum('abc')).toBeNaN() })
})
describe('Rezeptdaten', () => {
  it('eindeutige Kennungen, gültige Kategorien, jede Kategorie belegt', () => {
    expect(new Set(RECIPES.map(r => r.id)).size).toBe(RECIPES.length)
    for (const c of CATEGORIES) expect(RECIPES.some(r => r.category === c), c).toBe(true)
    for (const r of RECIPES) expect(CATEGORIES).toContain(r.category)
  })
  it('nur die drei Originale gelten als erprobt vom Gründer', () => {
    expect(RECIPES.filter(r => r.status === 'original').map(r => r.id)).toEqual(['dinkel-sauerteigbrot', 'dinkel-vollkornbrot', 'sauerteig-pancakes'])
    expect(RECIPES.filter(r => r.status === 'erprobt')).toHaveLength(0)
  })
  it('Brot- und Pizzateige haben plausible Kennzahlen', () => {
    for (const r of RECIPES.filter(r => !r.discard && r.product !== 'pancakes')) {
      const a = analyze(r); expect(a.hydration, r.id).toBeGreaterThan(55); expect(a.hydration, r.id).toBeLessThan(90)
      expect(a.saltPct, r.id).toBeGreaterThan(1); expect(a.saltPct, r.id).toBeLessThan(3)
    }
  })
  it('Gesundheitsartikel haben Quellen und sind freigegeben', () => {
    for (const a of HEALTH_ARTICLES) { expect(a.sources.length, a.id).toBeGreaterThan(0); expect(a.reviewed).toBe(true) }
    expect(HEALTH_ARTICLES).toHaveLength(8); expect(ARTICLES.filter(a => a.health && !a.reviewed)).toHaveLength(0)
  })
  it('ungeprüfte Gesundheitsartikel bleiben für Leser verborgen, geprüfte erscheinen', () => {
    const ids = () => publicArticles(getState()).map(a => a.id), d = { ...HEALTH_ARTICLES[0]!, id: 'neu', reviewed: false }
    expect(ids()).toEqual([...ARTICLES, ...HEALTH_ARTICLES].map(a => a.id))
    setPack({ articles: [d] }); expect(ids()).not.toContain(d.id)
    setPack({ articles: [{ ...d, reviewed: true }] }); expect(ids()).toContain(d.id); setPack({})
  })
})
describe('Backplaner', () => {
  const now = at('2026-12-21T09:00') // Montag
  const inp = (x: Partial<PlanInput>): PlanInput => ({ recipe: rec('sauerteigpizza'), mode: 'backward', anchorKind: 'ready', anchor: at('2026-12-26T18:00'), roomTemp: 22, activity: 'recent', starterAvail: 50, method: 'auto', fridge: true, windows: DEFAULT_WINDOWS, now, ...x })
  it('Samstag 18 Uhr Pizza: endet pünktlich, nichts nachts', () => {
    const p = planBake(inp({}))
    expect(p.readyAt).toBe(at('2026-12-26T18:00')); expect(p.feasible).toBe(true); expect(p.conflicts).toEqual([])
    for (const s of p.steps) if (s.hands) expect(busyAt(s.start, DEFAULT_WINDOWS), s.title).toBeNull()
  })
  it('alle Rezepte, Temperaturen und Führungen ergeben lückenlose, geordnete Pläne', () => {
    for (const recipe of RECIPES.filter(r => !r.discard)) for (const roomTemp of [17, 22, 29]) for (const method of ['auto', 'direct', 'cold'] as const) for (const activity of ['peak', 'recent', 'fridge', 'neglected'] as const) {
      const p = planBake(inp({ recipe, roomTemp, method, activity }))
      const id = `${recipe.id} ${roomTemp} ${method} ${activity}`
      expect(p.feasible, id).toBe(true)
      const st = Object.fromEntries(p.steps.map(s => [s.key, s]))
      for (const s of p.steps) { expect(s.end, id).toBeGreaterThanOrEqual(s.start); expect(Number.isFinite(s.start)).toBe(true) }
      if (st.feed) { expect(st.feed.end).toBe(st.ripen!.start); expect(st.ripen!.end).toBe(st.mix!.start) }
      if (st.salt) { expect(st.salt.start, id).toBeGreaterThan(st.mix!.start); expect(st.salt.end).toBeLessThan(st.bulk!.end) }
      for (const f of p.steps.filter(s => s.key === 'fold')) { expect(f.start, id).toBeGreaterThanOrEqual(st.bulk!.start); expect(f.end, id).toBeLessThanOrEqual(st.bulk!.end) }
      if (st.preheat) expect(st.preheat.end, id).toBe(st.bake!.start)
      const chain = p.steps.filter(s => !['fold', 'preheat', 'salt', 'autolyse'].includes(s.key))
      for (let k = 1; k < chain.length; k++) expect(chain[k]!.start, `${id} ${chain[k]!.title}`).toBe(chain[k - 1]!.end)
      expect(p.readyAt, id).toBeLessThanOrEqual(at('2026-12-26T18:00'))
      if (method === 'direct') expect(st.cold).toBeUndefined()
    }
  })
  it('Fütterung ergibt genau Bedarf plus Rest und überfordert den Vorrat nicht', () => {
    for (const avail of [8, 20, 60, 200]) {
      const p = planBake(inp({ recipe: rec('dinkel-sauerteigbrot'), starterAvail: avail }))
      expect(p.feed!.seed + p.feed!.flour + p.feed!.water).toBeCloseTo(135)
      if (!p.feed!.refresh) expect(p.feed!.seed).toBeLessThanOrEqual(avail + 0.01)
    }
    expect(planBake(inp({ recipe: rec('dinkel-sauerteigbrot'), starterAvail: 3 })).feed!.refresh).toBeTruthy()
  })
  it('zu knappe Zeit wird ehrlich gemeldet', () => {
    const p = planBake(inp({ anchor: now + 3 * HOUR }))
    expect(p.feasible).toBe(false); expect(p.earliestReady!).toBeGreaterThan(now + 3 * HOUR)
    expect(planBake(inp({ anchor: p.earliestReady!, windows: [] })).feasible).toBe(true)
  })
  it('vorwärts startet genau zur Startzeit, reifer Starter spart das Füttern', () => {
    const p = planBake(inp({ mode: 'forward', anchor: now, activity: 'peak', starterAvail: 200, windows: [] }))
    expect(p.start).toBe(now); expect(p.feed).toBeNull()
    expect(planBake(inp({ mode: 'forward', anchor: now + HOUR })).start).toBe(now + HOUR)
  })
  it('Ankerart Backen', () => { const p = planBake(inp({ anchorKind: 'bake' })); expect(p.bakeAt).toBe(at('2026-12-26T18:00')) })
  it('Kälte verlängert, Sperrzeiten werden umgangen', () => {
    const b = rec('dinkel-sauerteigbrot')
    expect(planBake(inp({ recipe: b, roomTemp: 18 })).bulkH).toBeGreaterThan(planBake(inp({ recipe: b, roomTemp: 26 })).bulkH)
    const work = [...DEFAULT_WINDOWS, { id: 'a', label: 'Arbeit', days: [1, 2, 3, 4, 5], from: '08:00', to: '16:00' }]
    expect(planBake(inp({ recipe: b, windows: work, anchor: at('2026-12-24T19:00') })).conflicts.length).toBeLessThanOrEqual(1)
  })
  it('Sperrzeit über Mitternacht gehört zum Starttag', () => {
    const w = [{ id: 'x', label: 'Nacht', days: [5], from: '22:00', to: '06:00' }]
    expect(busyAt(at('2026-12-26T05:00'), w)).toBeTruthy(); expect(busyAt(at('2026-12-25T05:00'), w)).toBeNull()
  })
  it('Verschieben zieht Folgeschritte mit', () => {
    const p = planBake(inp({ recipe: rec('dinkel-sauerteigbrot'), method: 'direct' })), b = p.steps.find(s => s.key === 'bulk')!
    const q = moveStep(p.steps, b.id, b.start, b.end + 30 * MIN, true), g = (l: typeof q, k: string) => l.find(s => s.key === k)!
    expect(g(q, 'shape').start - g(p.steps, 'shape').start).toBe(30 * MIN); expect(g(q, 'preheat').start - g(p.steps, 'preheat').start).toBe(30 * MIN)
    expect(g(q, 'fold').start).toBe(g(p.steps, 'fold').start)
    expect(g(moveStep(p.steps, b.id, b.start, b.end + 30 * MIN, false), 'shape').start).toBe(g(p.steps, 'shape').start)
  })
  it('Verlängerte Stückgare schiebt das parallel laufende Vorheizen mit', () => {
    const p = planBake(inp({ recipe: rec('dinkel-sauerteigbrot'), method: 'direct' })), b = p.steps.find(s => s.key === 'proof')!
    const q = moveStep(p.steps, b.id, b.start, b.end + 20 * MIN, true)
    expect(q.find(s => s.key === 'preheat')!.end).toBe(q.find(s => s.key === 'bake')!.start)
  })
})
describe('Timer', () => {
  const t: Timer = { id: 't', label: 'x', durationMs: HOUR, endAt: 1_000_000 + HOUR }
  it('überlebt das Schließen der App', () => {
    const back = JSON.parse(JSON.stringify(t)) as Timer
    expect(T.left(back, 1_000_000 + 40 * MIN)).toBe(20 * MIN); expect(T.isOver(back, 1_000_000 + 2 * HOUR)).toBe(true)
  })
  it('Pause friert ein, Fortsetzen setzt neue Zielzeit', () => {
    const p = T.pause(t, 1_000_000 + 10 * MIN); expect(T.left(p, 9e9)).toBe(50 * MIN); expect(T.isOver(p, 9e12)).toBe(false)
    expect(T.resume(p, 5e6).endAt).toBe(5e6 + 50 * MIN)
  })
  it('meldet nur einmal', () => { expect(T.due([t, { ...t, notified: true }], 9e9)).toHaveLength(1) })
  it('Anzeige', () => { expect(T.clock(65_000)).toBe('01:05'); expect(T.clock(3_661_000)).toBe('1:01:01'); expect(T.clock(-5)).toBe('00:00') })
})
describe('Vorrat und Einkauf', () => {
  const p = [{ id: '1', name: 'Dinkelmehl Type 630', amount: 450, unit: 'g' as const, group: 'Mehl' }, { id: '2', name: 'Salz', amount: 500, unit: 'g' as const, group: 'Salz' }]
  it('erkennt Mehl trotz Zusatz und rechnet Fehlmenge', () => {
    const c = checkRecipe(rec('dinkel-sauerteigbrot'), p); expect(c.missing).toHaveLength(1); expect(c.missing[0]!.amount).toBe(50)
  })
  it('Optionales blockiert nicht', () => {
    const c = checkRecipe(rec('dinkel-vollkornbrot'), [...p, { id: '3', name: 'Dinkelvollkornmehl', amount: 1000, unit: 'g', group: 'Mehl' }])
    expect(c.ok).toBe(true); expect(c.optionalMissing).toHaveLength(1)
  })
  it('Wasser und Starter kommen nicht auf die Liste', () => {
    for (const r of RECIPES) expect(needs(r.ingredients).some(n => /wasser|starter/i.test(n.name)), r.id).toBe(false)
  })
  it('fasst gleiche Posten zusammen', () => {
    const c = needs(rec('dinkel-sauerteigbrot').ingredients); const l = addToShopping(addToShopping([], c, 'A'), c, 'B')
    expect(l).toHaveLength(2); expect(l[0]!.amount).toBe(1000); expect(l[0]!.from).toBe('A, B')
  })
})
describe('Kosten', () => {
  it('rechnet Stück und Kilo', () => {
    const c = calcCost({ items: [{ name: 'M', grams: 500, perKg: 2 }], kwh: 2, kwhPrice: 0.35, pieces: 2, bakedWeight: 850 })
    expect(c.total).toBeCloseTo(1.7); expect(c.perPiece).toBeCloseTo(0.85); expect(c.perKg).toBeCloseTo(2)
  })
})
describe('Pizza', () => {
  it('trifft das Teiggewicht in jeder Kombination, Ofenwerte passen', () => {
    for (const s of Object.keys(STYLES) as PizzaStyle[]) for (const o of Object.keys(OVENS) as Oven[]) {
      const st = STYLES[s], r = pizzaRecipe({ style: s, count: 4, ball: st.ball, hydration: st.hydration, starterPct: 15, salt: st.salt, oil: st.oil, flour: st.flour, oven: o })
      expect(Math.abs(analyze(r).dough - 4 * st.ball), s).toBeLessThan(3); expect(analyze(r).hydration).toBeCloseTo(st.hydration, 0)
      if (st.tray) expect(r.bakeMin).toBeGreaterThanOrEqual(12)
      expect(r.status).toBe('ungetestet')
    }
    expect(OVENS.gas.safety).toMatch(/Kohlenmonoxid/); expect(OVENS.holz.safety).toMatch(/Kohlenmonoxid/)
  })
  it('Dinkelvollkorn ist wählbar und gärt schneller als heller Dinkel', () => {
    const p = (flour: string) => pizzaRecipe({ style: 'blech', count: 1, ball: 900, hydration: 70, starterPct: 15, salt: 2, oil: 0, flour, oven: 'haushalt' })
    expect(PIZZA_FLOURS).toContain('Dinkelvollkornmehl'); expect(p('Dinkelvollkornmehl').ingredients[0]).toMatchObject({ grain: 'dinkel', whole: true })
    expect(flourSpeed(p('Dinkelvollkornmehl'))).toBeLessThan(flourSpeed(p('Dinkelmehl Type 630')))
  })
  it('kurze Führung braucht mehr Starter', () => { expect(suggestStarter(7, 22)).toBeGreaterThan(suggestStarter(12, 22)) })
})
describe('Problemhilfe', () => {
  it('jede Frage liefert Ursachen', () => { for (const s of SYMPTOMS) expect(diagnose(s.id, []).length, s.id).toBeGreaterThan(0) })
  it('Beobachtungen drehen das Ergebnis', () => {
    expect(diagnose('flach', ['d2', 'a'])[0]!.cause).toBe('ueber'); expect(diagnose('untergare', ['d1', 'l'])[0]!.cause).toBe('unter')
    expect(diagnose('reif', [])[0]!.cause).toBe('nochnicht'); expect(diagnose('reif', ['a', 'b', 'c', 'd'])[0]!.cause).toBe('reif')
  })
  it('nutzt Tagebuchdaten mit Begründung', () => {
    const e = { flour: 'Dinkelmehl', activity: 'aktiv', bulkH: 2.5, estBulkH: 5, roomTemp: 19 } as JournalEntry
    const f = diagnose('kompakt', [], e)[0]!; expect(f.cause).toBe('unter'); expect(f.reasons.join()).toMatch(/2,5 Std/)
  })
})
describe('Kalender', () => {
  it('gültige Struktur, Umlaute, Zeilenlänge, Wiederholung', () => {
    const s = toICS([{ uid: 'a', title: 'Füttern; jetzt, bitte', start: at('2026-12-26T08:00'), end: at('2026-12-26T08:10'), text: 'ä'.repeat(120) + '\nZeile', everyHours: 24 }])
    expect(s).toContain('RRULE:FREQ=DAILY;INTERVAL=1'); expect(s).toContain('SUMMARY:Füttern\\; jetzt\\, bitte'); expect(s).toContain('BEGIN:VALARM')
    for (const l of s.split('\r\n')) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75)
    expect(s.replace(/\r\n /g, '')).toContain('ä'.repeat(120) + '\\nZeile')
  })
})

describe('Starter aus dem Einsteigerkurs', () => {
  it('leitet Art, Mehl und Type für jede Mehlsorte ab', () => {
    expect(starterFromFlour('Dinkelvollkornmehl')).toEqual({ kind: 'dinkelvollkorn', flour: 'Dinkel', flourType: 'Vollkorn' })
    expect(starterFromFlour('Dinkelmehl Type 630')).toEqual({ kind: 'dinkel', flour: 'Dinkel', flourType: '630' })
    expect(starterFromFlour('Roggenmehl Type 1150')).toEqual({ kind: 'roggen', flour: 'Roggen', flourType: '1150' })
    expect(starterFromFlour('Pizzamehl Tipo 00')).toEqual({ kind: 'weizen', flour: 'Weizen', flourType: 'Tipo 00' })
    expect(starterFromFlour('Hartweizenmehl (Semola)')).toEqual({ kind: 'individuell', flour: 'Hartweizen', flourType: 'Semola' })
    expect(starterFromFlour('Emmervollkornmehl')).toEqual({ kind: 'vollkorn', flour: 'Emmer', flourType: 'Vollkorn' })
    expect(starterFromFlour('Kamut')).toEqual({ kind: 'individuell', flour: 'Kamut', flourType: '' })
    for (const f of FLOURS) expect(starterFromFlour(f).flour, f).toMatch(/^(Dinkel|Weizen|Roggen|Hartweizen|Emmer|Einkorn)$/)
  })
})

describe('Animiertes Starterglas', () => {
  it('jeder Tag läuft sinnvoll ab und bleibt im Glas', () => {
    for (let d = 1; d <= 8; d++) for (const s of film(d, 'Roggenvollkornmehl')) { expect(s.dough, `Tag ${d}`).toBeLessThan(0.9); expect(s.ms).toBeGreaterThan(2000); expect(s.text).not.toBe('') }
    const one = film(1, 'Dinkelvollkornmehl'); expect(one[1]!.text).toContain('50 g Dinkelvollkornmehl')
    expect(one.findIndex(s => s.pour === 'water')).toBeLessThan(one.findIndex(s => s.band)); expect(one.some(s => s.tool === 'scoop')).toBe(false)
    expect(film(2, 'x').some(s => s.pour)).toBe(false)
    for (let d = 3; d <= 8; d++) { const f = film(d, 'x'); expect(f.filter(s => s.tool === 'scoop')).toHaveLength(1); expect(f.filter(s => s.pour)).toHaveLength(2) }
    const last = film(8, 'x').at(-1)!; expect(last.happy).toBe(true); expect(last.dough / last.band!).toBeGreaterThanOrEqual(2)
  })
  it('eigene Beobachtung: 100 % sind genau doppelt so hoch wie die Markierung', () => {
    const o = observed(5, 100, 2); expect(o.dough / o.band!).toBeCloseTo(2); expect(observed(5, 400, 3).dough).toBeLessThanOrEqual(0.96)
  })
})

describe('Weitere Animationen', () => {
  it('Fütterung zeigt die berechneten Mengen im richtigen Verhältnis', () => {
    const f = feedFilm({ seed: 30, flour: 60, water: 60, total: 150 }, 'Dinkel 630', '5 Std.', String), a = f[0]!
    expect(a.text).toBe('30 g Starter, 60 g Dinkel 630 und 60 g Wasser.'); expect((a.flour! - a.dough) / a.dough).toBeCloseTo(2); expect((a.water! - a.flour!) / a.dough).toBeCloseTo(2)
    expect(feedFilm({ seed: 0, flour: 0, water: 0, total: 0 }, '', '', String).every(s => Number.isFinite(s.dough))).toBe(true)
  })
  it('Teigfilme gehören zu vorhandenen Artikeln und passenden Schritten', () => {
    for (const [id, f] of Object.entries(ARTICLE_FILMS)) { expect(ARTICLES.some(a => a.id === id), id).toBe(true); expect(f.shots.length).toBeGreaterThan(4) }
    expect(stepFilm('proof', 'roggenbrot')).toBeNull(); expect(stepFilm('proof', 'pizza')).toBeNull(); expect(stepFilm('proof', 'dinkelbrot')).not.toBeNull(); expect(stepFilm('mix', 'dinkelbrot')).toBeNull()
  })
})
