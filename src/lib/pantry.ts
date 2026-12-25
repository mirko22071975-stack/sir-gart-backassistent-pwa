import type { Ingredient, PantryItem, Recipe, ShoppingItem } from './types'
import { grams } from './baker'
import { uid } from './util'

/** Vereinheitlicht Schreibweisen: "Dinkelmehl Type 630 (oder 640)" → "dinkelmehl 630". */
export function norm(s: string): string {
  return s.toLowerCase().replace(/\(.*?\)/g, '').replace(/\b(type|typ|tipo)\b/g, '').replace(/[^a-zäöüß0-9 ]/g, ' ')
    .replace(/\b(gemahlen|geschmolzen|geschmolzene|weiche|fein|feines|kalte|kalt)\b/g, '').replace(/\s+/g, ' ').trim()
}
export const matches = (a: string, b: string) => norm(a) === norm(b)

export interface Need { name: string; amount: number; unit: PantryItem['unit']; optional: boolean; kind: Ingredient['kind'] }
export function needs(list: Ingredient[]): Need[] {
  const out: Need[] = []
  for (const i of list) {
    if (i.kind === 'water' || i.kind === 'starter' || norm(i.name).startsWith('wasser')) continue
    const n: Need = i.unit === 'Stück'
      ? { name: i.name, amount: i.amount, unit: 'Stück', optional: !!i.optional, kind: i.kind }
      : { name: i.name, amount: i.amountMax && i.unit === 'g' ? i.amountMax : grams(i), unit: i.unit === 'ml' ? 'ml' : 'g', optional: !!i.optional, kind: i.kind }
    const same = out.find(o => matches(o.name, n.name) && o.unit === n.unit && o.optional === n.optional)
    if (same) same.amount += n.amount; else out.push(n)
  }
  return out
}
export interface Check { ok: boolean; missing: Need[]; optionalMissing: Need[] }
export function checkRecipe(r: Pick<Recipe, 'ingredients'>, pantry: PantryItem[]): Check {
  const have = (n: Need) => pantry.filter(p => matches(p.name, n.name) && (p.unit === n.unit || (p.unit !== 'Stück' && n.unit !== 'Stück')))
    .reduce((s, p) => s + p.amount, 0)
  const miss = needs(r.ingredients).map(n => ({ ...n, amount: n.amount - have(n) })).filter(n => n.amount > 0.01)
  return { ok: !miss.some(m => !m.optional), missing: miss.filter(m => !m.optional), optionalMissing: miss.filter(m => m.optional) }
}
/** Gleiche offene Posten werden addiert statt doppelt aufgeführt. */
export function addToShopping(list: ShoppingItem[], add: Need[], from: string): ShoppingItem[] {
  const out = list.map(x => ({ ...x }))
  for (const n of add) {
    const amount = n.unit === 'Stück' ? Math.ceil(n.amount) : Math.ceil(n.amount)
    const same = out.find(o => !o.done && matches(o.name, n.name) && o.unit === n.unit)
    if (same) { same.amount = (same.amount ?? 0) + amount; if (same.from && !same.from.includes(from)) same.from += `, ${from}` }
    else out.push({ id: uid(), name: n.name, amount, unit: n.unit, done: false, from })
  }
  return out
}
