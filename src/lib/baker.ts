import type { Ingredient, Recipe } from './types'

const SPOON: Partial<Record<Ingredient['kind'], number>> = { salt: 6, sugar: 4, seed: 3, fat: 4, other: 4, yeast: 3 }
/** Gramm einer Zutat; Löffel- und Stückangaben sind gebräuchliche Näherungen. */
export function grams(i: Ingredient): number {
  const a = i.amountMax ? (i.amount + i.amountMax) / 2 : i.amount
  switch (i.unit) {
    case 'g': case 'ml': return a
    case 'Stück': return i.kind === 'egg' ? a * 55 : a * 50
    case 'TL': return a * (SPOON[i.kind] ?? 4)
    case 'EL': return a * (SPOON[i.kind] ?? 4) * 3
    case 'Prise': return a * 0.4
  }
}
const waterShare = (i: Ingredient) =>
  i.kind === 'water' ? 1 : i.kind === 'liquid' ? 0.88 : i.kind === 'egg' ? 0.75 : 0

export interface Analysis {
  addedFlour: number; starter: number; starterFlour: number; starterWater: number; totalFlour: number
  addedWater: number; totalWater: number; hydration: number; naiveHydration: number
  salt: number; saltPct: number; starterPct: number; prefermented: number; dough: number
  hasOtherLiquids: boolean; rows: { ing: Ingredient; grams: number; pct: number }[]
}
export function analyze(r: Pick<Recipe, 'ingredients' | 'starterHydration'>, withOptional = false): Analysis {
  const ings = r.ingredients.filter(i => withOptional || !i.optional)
  const sum = (f: (i: Ingredient) => number) => ings.reduce((s, i) => s + f(i), 0)
  const addedFlour = sum(i => (i.kind === 'flour' ? grams(i) : 0))
  const starter = sum(i => (i.kind === 'starter' ? grams(i) : 0))
  const h = r.starterHydration / 100
  const starterFlour = starter / (1 + h), starterWater = starter - starterFlour
  const addedWater = sum(i => grams(i) * waterShare(i))
  const totalFlour = addedFlour + starterFlour, totalWater = addedWater + starterWater
  const salt = sum(i => (i.kind === 'salt' ? grams(i) : 0))
  const pct = (n: number) => (totalFlour ? (n / totalFlour) * 100 : 0)
  return {
    addedFlour, starter, starterFlour, starterWater, totalFlour, addedWater, totalWater,
    hydration: pct(totalWater), naiveHydration: addedFlour ? (addedWater / addedFlour) * 100 : 0,
    salt, saltPct: pct(salt), starterPct: pct(starter), prefermented: pct(starterFlour), dough: sum(grams),
    hasOtherLiquids: ings.some(i => i.kind === 'liquid' || i.kind === 'egg'),
    rows: ings.map(ing => ({ ing, grams: grams(ing), pct: pct(grams(ing)) })),
  }
}

export interface DoughInput {
  basis: 'dough' | 'flour'; amount: number; hydration: number; starterPct: number; starterHydration: number
  saltPct: number; extras: { name: string; pct: number }[]
}
export interface DoughResult {
  totalFlour: number; flour: number; water: number; starter: number; salt: number
  extras: { name: string; grams: number }[]; dough: number; prefermented: number; error?: string
}
/** Alle Prozente beziehen sich auf das Gesamtmehl inklusive Mehl im Starter. */
export function buildDough(i: DoughInput): DoughResult {
  const ex = i.extras.reduce((s, e) => s + e.pct, 0)
  const F = i.basis === 'dough' ? i.amount / (1 + (i.hydration + i.saltPct + ex) / 100) : i.amount
  const h = i.starterHydration / 100
  const starter = (F * i.starterPct) / 100, sf = starter / (1 + h), sw = starter - sf
  const flour = F - sf, water = (F * i.hydration) / 100 - sw, salt = (F * i.saltPct) / 100
  let error: string | undefined
  if (flour < 0) error = 'Der Starteranteil ist so hoch, dass kein Mehl mehr für den Hauptteig bleibt.'
  else if (water < 0) error = 'Im Starter steckt bereits mehr Wasser, als die gewünschte Hydration erlaubt.'
  return {
    totalFlour: F, flour, water, starter, salt, extras: i.extras.map(e => ({ name: e.name, grams: (F * e.pct) / 100 })),
    dough: F * (1 + (i.hydration + i.saltPct + ex) / 100), prefermented: F ? (sf / F) * 100 : 0, error,
  }
}

/** Skaliert alle Mengen. Zählbares wird auf halbe Stück gerundet, damit es küchentauglich bleibt. */
export function scaleIngredients(list: Ingredient[], f: number): Ingredient[] {
  const r = (i: Ingredient, a: number) => {
    const x = a * f
    if (i.unit === 'Stück') return Math.max(0.5, Math.round(x * 2) / 2)
    if (i.unit === 'TL' || i.unit === 'EL' || i.unit === 'Prise') return Math.max(0.25, Math.round(x * 4) / 4)
    return x < 20 ? Math.round(x * 10) / 10 : Math.round(x)
  }
  return list.map(i => ({ ...i, amount: r(i, i.amount), ...(i.amountMax ? { amountMax: r(i, i.amountMax) } : {}) }))
}
export function scaleRecipe(rec: Recipe, f: number, pieces?: number): Recipe {
  return { ...rec, pieces: pieces ?? Math.max(1, Math.round(rec.pieces * f)), ingredients: scaleIngredients(rec.ingredients, f) }
}

/** Frischhefe : Trockenhefe = 3 : 1 (Packungsangabe in DE: 7 g trocken ≈ ½ Würfel = 21 g frisch). */
export const freshToDry = (g: number) => g / 3
export const dryToFresh = (g: number) => g * 3
/** Orientierung: Hefe weglassen, 20 % des Mehls als Starter einsetzen, Mehl und Wasser darin abziehen. */
export function yeastToSourdough(flour: number, water: number, starterPct = 20, h = 100) {
  const starter = (flour * starterPct) / 100, sf = starter / (1 + h / 100)
  return { starter, flour: flour - sf, water: water - (starter - sf) }
}
