import type { Ingredient } from './types'
import { grams } from './baker'

export interface CostInput { items: { name: string; grams: number; perKg: number }[]; kwh: number; kwhPrice: number; pieces: number; bakedWeight: number }
export function calcCost(i: CostInput) {
  const ingredients = i.items.reduce((s, x) => s + (x.grams / 1000) * x.perKg, 0)
  const energy = i.kwh * i.kwhPrice, total = ingredients + energy
  return { ingredients, energy, total, perPiece: i.pieces > 0 ? total / i.pieces : NaN, perKg: i.bakedWeight > 0 ? total / (i.bakedWeight / 1000) : NaN }
}
/** Durchschnittlicher Verbrauch: Leistung × Zeit × Einschaltdauer des Thermostats. */
export const ovenKwh = (kw: number, preheatMin: number, bakeMin: number) => (kw * (preheatMin * 0.9 + bakeMin * 0.5)) / 60

/** Beispielpreise in €/kg, keine Marktdaten. In der App überschreibbar. */
export const DEFAULT_PRICES: Record<string, number> = {
  flour: 1.6, water: 0.005, starter: 0.9, salt: 0.8, liquid: 1.3, fat: 9, sugar: 1.6, egg: 6, seed: 6, yeast: 8, other: 5,
}
export const priceFor = (i: Ingredient, own: Record<string, number>) => own[i.name] ?? DEFAULT_PRICES[i.kind] ?? 5
export const costItems = (list: Ingredient[], own: Record<string, number>) =>
  list.map(i => ({ name: i.name, grams: grams(i), perKg: priceFor(i, own) }))
