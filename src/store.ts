import { useSyncExternalStore } from 'react'
import type { Article, BusyWindow, Course, Feeding, JournalEntry, PantryItem, Project, Recipe, ShoppingItem, Starter, Timer, WeekItem } from './lib/types'
import { DEFAULT_WINDOWS } from './lib/planner'
import { RECIPES } from './data/recipes'
import { ARTICLES } from './data/articles'
import { HEALTH_DRAFTS } from './data/health-drafts'
import { HOUR, uid } from './lib/util'

export interface Settings { theme: 'auto' | 'light' | 'dark'; roomTemp: number; fridge: boolean; windows: BusyWindow[]; kwhPrice: number; ovenKw: number; notify: boolean; sound: boolean; leadMin: number }
export interface State {
  version: 1; onboarded: boolean; settings: Settings
  starters: Starter[]; feedings: Feeding[]; recipes: Recipe[]; hiddenRecipes: string[]; projects: Project[]; timers: Timer[]
  journal: JournalEntry[]; pantry: PantryItem[]; shopping: ShoppingItem[]; week: WeekItem[]; prices: Record<string, number>
  course: Course | null; revive: Record<string, { step: number; at: number }>; articles: Article[]; notified: string[]
}
export const initial = (): State => ({
  version: 1, onboarded: false,
  settings: { theme: 'auto', roomTemp: 21, fridge: true, windows: DEFAULT_WINDOWS, kwhPrice: 0.35, ovenKw: 2.5, notify: false, sound: true, leadMin: 0 },
  starters: [], feedings: [], recipes: [], hiddenRecipes: [], projects: [], timers: [], journal: [], pantry: [], shopping: [], week: [], prices: {},
  course: null, revive: {}, articles: [], notified: [],
})
const KEY = 'sirgaert.v1'
export let storageOk = true
/** Fehlende Felder älterer Stände werden mit Standardwerten ergänzt, unbekannte Typen verworfen. */
export function hydrate(raw: unknown): State {
  const base = initial()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base
  const r = raw as Record<string, unknown>, out = { ...base } as unknown as Record<string, unknown>
  for (const k of Object.keys(base) as (keyof State)[]) {
    const v = r[k], b = base[k]
    if (v === undefined) continue
    if (k === 'course') { out[k] = v && typeof v === 'object' ? v : null; continue }
    if (v === null || Array.isArray(v) !== Array.isArray(b) || typeof v !== typeof b) continue
    out[k] = v
  }
  out.version = 1
  out.settings = { ...base.settings, ...(out.settings as object) }
  return out as unknown as State
}
function load(): State {
  try { return hydrate(JSON.parse(localStorage.getItem(KEY) ?? 'null')) }
  catch { storageOk = false; return initial() }
}
let state = load()
try { localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t') } catch { storageOk = false }
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) }
  catch { if (storageOk) { storageOk = false; toast('Speichern nicht möglich: Der Browser-Speicher ist voll oder gesperrt. Bitte sichere deine Daten.') } }
}
export const getState = () => state
export function set(fn: (s: State) => Partial<State>) { state = { ...state, ...fn(state) }; save(); emit() }
export const replaceState = (s: State) => { state = s; save(); emit() }
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useApp = () => useSyncExternalStore(sub, getState)
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); emit() } })

type ListKey = 'starters' | 'feedings' | 'recipes' | 'projects' | 'timers' | 'journal' | 'pantry' | 'shopping' | 'week' | 'articles'
type Item<K extends ListKey> = State[K][number]
export const put = <K extends ListKey>(k: K, item: Item<K>) => set(s => {
  const list = s[k] as Item<K>[], i = list.findIndex(x => x.id === item.id)
  return { [k]: i < 0 ? [...list, item] : list.map(x => (x.id === item.id ? item : x)) } as Partial<State>
})
export const patch = <K extends ListKey>(k: K, id: string, p: Partial<Item<K>>) =>
  set(s => ({ [k]: (s[k] as Item<K>[]).map(x => (x.id === id ? { ...x, ...p } : x)) }) as Partial<State>)
/** Löschen ohne Rückfrage, dafür mit Rückgängig. */
export function remove<K extends ListKey>(k: K, id: string, name: string) {
  const idx = (state[k] as Item<K>[]).findIndex(x => x.id === id), old = state[k][idx] as Item<K> | undefined
  if (!old) return
  set(s => ({ [k]: (s[k] as Item<K>[]).filter(x => x.id !== id) }) as Partial<State>)
  toast(`„${name}“ gelöscht`, () => set(s => { const l = [...(s[k] as Item<K>[])]; l.splice(idx, 0, old); return { [k]: l } as Partial<State> }))
}

// Ausgelieferte Inhalte (Code + content.json) und eigene Bearbeitungen werden erst beim Lesen zusammengeführt.
let pack: { recipes: Recipe[]; articles: Article[] } = { recipes: [], articles: [] }
export function setPack(p: Partial<typeof pack>) { pack = { recipes: Array.isArray(p.recipes) ? p.recipes : [], articles: Array.isArray(p.articles) ? p.articles : [] }; state = { ...state }; emit() }
function merge<T extends { id: string }>(...lists: T[][]): T[] { const m = new Map<string, T>(); for (const l of lists) for (const x of l) m.set(x.id, x); return [...m.values()] }
export const allRecipes = (s: State) => merge(RECIPES, pack.recipes, s.recipes).filter(r => !s.hiddenRecipes.includes(r.id))
const DRAFTS = import.meta.env.VITE_DRAFTS ? HEALTH_DRAFTS : []
/** Für Leser: Gesundheitsartikel erscheinen erst nach der Endprüfung. */
export const publicArticles = (s: State) => allArticles(s).filter(a => !a.health || a.reviewed || !!import.meta.env.VITE_DRAFTS)
export const allArticles = (s: State) => merge(ARTICLES, DRAFTS, pack.articles, s.articles)
export const isBuiltIn = (id: string) => RECIPES.some(r => r.id === id) || pack.recipes.some(r => r.id === id)

export interface Toast { id: string; text: string; undo?: () => void }
let toasts: Toast[] = []
const tsubs = new Set<() => void>()
export const dropToast = (id: string) => { toasts = toasts.filter(t => t.id !== id); tsubs.forEach(f => f()) }
export function toast(text: string, undo?: () => void) {
  const id = uid(); toasts = [...toasts.filter(x => x.undo).slice(-1), { id, text, undo }]; tsubs.forEach(f => f())
  setTimeout(() => dropToast(id), undo ? 8000 : 5000)
}
export const useToasts = () => useSyncExternalStore(f => { tsubs.add(f); return () => { tsubs.delete(f) } }, () => toasts)

export function newStarter(p: Partial<Starter> = {}): Starter {
  return { id: uid(), name: '', born: '', kind: 'dinkel', flour: 'Dinkel', flourType: '630', amount: 50, hydration: 100, location: 'raum', temp: state.settings.roomTemp, lastFed: null, ratioFlour: 2, ratioWater: 2, nextFeed: null, intervalH: 24, notes: '', gallery: [], remind: true, ...p }
}
export function logFeeding(st: Starter, f: Omit<Feeding, 'id' | 'starterId'>) {
  const latest = !st.lastFed || f.at >= st.lastFed
  set(s => ({
    feedings: [...s.feedings, { ...f, id: uid(), starterId: st.id }],
    starters: s.starters.map(x => x.id !== st.id || !latest ? x : { ...x, amount: Math.round(f.total), hydration: Math.round(f.hydration), temp: f.temp, lastFed: f.at, ratioFlour: f.flour / f.seed, ratioWater: f.water / f.seed, nextFeed: f.at + x.intervalH * HOUR }),
  }))
}
