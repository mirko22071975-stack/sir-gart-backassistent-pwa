export interface FeedingInput { mode: 'starter' | 'total'; amount: number; flourParts: number; waterParts: number; starterHydration: number }
export interface FeedingResult { seed: number; flour: number; water: number; total: number; hydration: number }

/** Verhältnis immer Starter : Mehl : Wasser, Starter = 1 Teil. */
export function calcFeeding(i: FeedingInput): FeedingResult {
  const parts = 1 + i.flourParts + i.waterParts
  const seed = i.mode === 'starter' ? i.amount : i.amount / parts
  const flour = seed * i.flourParts, water = seed * i.waterParts
  const h = i.starterHydration / 100
  const seedFlour = seed / (1 + h), seedWater = seed - seedFlour
  const f = flour + seedFlour
  return { seed, flour, water, total: seed * parts, hydration: f > 0 ? ((water + seedWater) / f) * 100 : 0 }
}

/** Geschwindigkeit der Gärung relativ zu 24 °C: rund 8 °C mehr = doppelt so schnell. */
export const tempFactor = (t: number) => Math.pow(2, (24 - Math.min(32, Math.max(4, t))) / 8)

/** Geschätzte Stunden bis zum Höhepunkt nach dem Füttern. */
export function ripenHours(flourParts: number, temp: number, activity: 'normal' | 'slow' = 'normal'): number {
  const base = 4.5 + 1.9 * Math.log2(Math.max(0.5, flourParts))
  return Math.max(2.5, base) * tempFactor(temp) * (activity === 'slow' ? 1.25 : 1)
}

/** Geschätzter Füllstand 0..1 für die Darstellung im Glas. */
export function riseLevel(hoursSince: number, peakH: number): number {
  if (hoursSince <= 0) return 0
  const x = hoursSince / peakH
  if (x <= 1) return Math.sin((Math.min(1, x) * Math.PI) / 2) ** 2
  return Math.max(0.12, 1 - (x - 1) * 0.55)
}
