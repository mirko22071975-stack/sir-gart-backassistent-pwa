export type Grain = 'dinkel' | 'weizen' | 'roggen' | 'hartweizen' | 'emmer' | 'andere'
export type Kind = 'flour' | 'water' | 'starter' | 'salt' | 'liquid' | 'fat' | 'sugar' | 'egg' | 'seed' | 'yeast' | 'other'
export type Unit = 'g' | 'ml' | 'Stück' | 'TL' | 'EL' | 'Prise'
export interface Ingredient {
  id: string; name: string; amount: number; amountMax?: number; unit: Unit; kind: Kind
  grain?: Grain; whole?: boolean; optional?: boolean
}
export type Product = 'sauerteigbrot' | 'dinkelbrot' | 'roggenbrot' | 'vollkornbrot' | 'broetchen' | 'baguette' | 'pizza' | 'focaccia' | 'ciabatta' | 'pancakes' | 'suess'
export type RecipeStatus = 'original' | 'ungetestet' | 'erprobt'
export interface Recipe {
  id: string; name: string; category: string; product: Product; status: RecipeStatus
  intro: string; pieces: number; piece: string; difficulty: 1 | 2 | 3
  ingredients: Ingredient[]; starterHydration: number
  autolyseMin: number; ovenTemp: string; bakeMin: number; steps: string[]; tips?: string
  /** Rezepte mit überschüssigem Starter brauchen keinen Gärplan. */
  discard?: boolean
  notes?: string; rating?: number; favorite?: boolean; photo?: string; custom?: boolean; basedOn?: string
}
export type StarterKind = 'dinkel' | 'dinkelvollkorn' | 'roggen' | 'weizen' | 'vollkorn' | 'madre' | 'individuell'
export interface Starter {
  id: string; name: string; born: string; kind: StarterKind; flour: string; flourType: string
  amount: number; hydration: number; location: 'raum' | 'kuehl'; temp: number
  lastFed: number | null; ratioFlour: number; ratioWater: number; nextFeed: number | null; intervalH: number
  notes: string; photo?: string; gallery: { id: string; at: number }[]; remind: boolean
}
export interface FlourPart { name: string; pct: number }
export interface Feeding {
  id: string; starterId: string; at: number; seed: number; flour: number; water: number; total: number
  hydration: number; mix: FlourPart[]; temp: number; note: string
}
export type StepKey = 'refresh' | 'feed' | 'ripen' | 'autolyse' | 'mix' | 'salt' | 'bulk' | 'fold' | 'shape' | 'proof' | 'cold' | 'preheat' | 'bake' | 'cool' | 'rest'
export interface PlanStep { id: string; key: StepKey; title: string; start: number; end: number; hands: number; hint: string; done?: number }
export interface BusyWindow { id: string; label: string; days: number[]; from: string; to: string }
export interface Project {
  id: string; name: string; recipeId: string; recipe: Recipe; steps: PlanStep[]; createdAt: number
  roomTemp: number; activity: Activity; feedInfo?: string; feed?: { seed: number; flour: number; water: number }; starterId?: string; status: 'aktiv' | 'fertig'; notes: string; anchorNote: string
}
export type Activity = 'peak' | 'recent' | 'fridge' | 'neglected'
export interface Timer { id: string; label: string; endAt: number; durationMs: number; pausedLeft?: number; notified?: boolean; stepRef?: string }
export interface JournalEntry {
  id: string; date: string; title: string; recipeId?: string; flour: string; activity: string
  roomTemp?: number; doughTemp?: number; hydration?: number; bulkH?: number; proofH?: number; coldH?: number
  bakeTemp?: number; bakeMin?: number; taste: number; crust: number; crumb: number; volume: number; rating: number
  ideas: string; notes: string; photos: { id: string; tag: string }[]; saltPct?: number; starterPct?: number; estBulkH?: number
}
export interface PantryItem { id: string; name: string; amount: number; unit: 'g' | 'ml' | 'Stück'; group: string }
export interface ShoppingItem { id: string; name: string; amount?: number; unit?: string; done: boolean; from?: string }
export interface WeekItem { id: string; date: string; title: string; recipeId?: string; done: boolean }
export interface Article {
  id: string; title: string; topic: string; summary: string; body: string
  sources: { title: string; url: string }[]; health?: boolean; reviewed?: boolean; custom?: boolean
}
export interface CourseLog { id: string; day: number; at: number; rise: number; bubbles: number; smell: string; note: string; photo?: string }
export interface Course { startedAt: number; flour: string; done: string[]; logs: CourseLog[]; remindHour: number }
