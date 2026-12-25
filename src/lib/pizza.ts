import type { Recipe } from './types'
import { buildDough } from './baker'
import { tempFactor } from './feeding'

export type PizzaStyle = 'neapolitanisch' | 'romana' | 'blech' | 'sauerteig' | 'focaccia' | 'individuell'
export type Oven = 'haushalt' | 'stein' | 'stahl' | 'elektro' | 'gas' | 'holz'
export const STYLES: Record<PizzaStyle, { name: string; hydration: number; ball: number; salt: number; oil: number; flour: string; note: string; tray: boolean }> = {
  neapolitanisch: { name: 'Neapolitanisch', hydration: 62, ball: 250, salt: 2.8, oil: 0, flour: 'Pizzamehl Tipo 00', note: 'Weicher, luftiger Rand. Braucht sehr hohe Hitze, im Haushaltsofen wird sie knuspriger als das Original.', tray: false },
  romana: { name: 'Romana', hydration: 58, ball: 180, salt: 2.5, oil: 3, flour: 'Pizzamehl Tipo 00', note: 'Dünn ausgerollt und knusprig, mit etwas Olivenöl.', tray: false },
  blech: { name: 'Blechpizza', hydration: 70, ball: 900, salt: 2.3, oil: 3, flour: 'Weizenmehl Type 550', note: 'Ein Teigling füllt ein Haushaltsblech (etwa 40 × 30 cm).', tray: true },
  sauerteig: { name: 'Sauerteigpizza', hydration: 65, ball: 260, salt: 2.5, oil: 1, flour: 'Weizenmehl Type 550', note: 'Alltagstauglicher Allrounder für den Haushaltsofen.', tray: false },
  focaccia: { name: 'Focaccia', hydration: 75, ball: 950, salt: 2.2, oil: 5, flour: 'Weizenmehl Type 550', note: 'Hoch und luftig, mit zusätzlichem Öl auf dem Blech.', tray: true },
  individuell: { name: 'Individuell', hydration: 65, ball: 250, salt: 2.5, oil: 0, flour: 'Weizenmehl Type 550', note: 'Alle Werte frei wählbar.', tray: false },
}
export const PIZZA_FLOURS = ['Pizzamehl Tipo 00', 'Weizenmehl Type 550', 'Dinkelmehl Type 630', 'Dinkelmehl Type 1050', 'Dinkelvollkornmehl', 'Hartweizenmehl (Semola)']
export interface OvenInfo { name: string; round: { temp: string; min: number; max: number }; tray: { temp: string; min: number; max: number }; preheat: number; tips: string[]; safety: string }
export const OVENS: Record<Oven, OvenInfo> = {
  haushalt: { name: 'Haushaltsbackofen', round: { temp: '250 °C oder höchste Stufe, Ober-/Unterhitze', min: 8, max: 12 }, tray: { temp: '220–230 °C Ober-/Unterhitze', min: 18, max: 25 }, preheat: 30, tips: ['Ein umgedrehtes Blech mit vorheizen und die Pizza darauf ziehen.', 'Käse erst zur Halbzeit auflegen, dann bleibt er saftig.'], safety: 'Backpapier nur bis zur aufgedruckten Höchsttemperatur verwenden (häufig 220 °C).' },
  stein: { name: 'Pizzastein', round: { temp: '250 °C oder höchste Stufe', min: 6, max: 9 }, tray: { temp: '220–230 °C, Blech auf den Stein', min: 16, max: 22 }, preheat: 60, tips: ['Den Stein im kalten Ofen einsetzen und mit aufheizen.', 'Zwischen zwei Pizzen 5 bis 10 Minuten nachheizen lassen.'], safety: 'Den heißen Stein nie mit kaltem Wasser abschrecken, er kann springen. Vollständig auskühlen lassen.' },
  stahl: { name: 'Pizzastahl', round: { temp: '250 °C oder höchste Stufe, am Ende Grill', min: 4, max: 7 }, tray: { temp: '220 °C, Blech auf den Stahl', min: 15, max: 20 }, preheat: 50, tips: ['Im oberen Drittel einsetzen und zum Schluss kurz den Grill zuschalten.', 'Stahl leitet Hitze schnell, den Boden früh kontrollieren.'], safety: 'Pizzastahl ist sehr schwer. Tragfähigkeit des Rosts prüfen und nur kalt bewegen.' },
  elektro: { name: 'Elektrischer Pizzaofen', round: { temp: '350–450 °C, je nach Gerät', min: 1.5, max: 4 }, tray: { temp: '250–300 °C, nur falls die Form passt', min: 10, max: 15 }, preheat: 25, tips: ['Ober- und Unterhitze getrennt einstellen, falls möglich.', 'Bei Zuckerzusatz im Teig niedriger backen.'], safety: 'Mindestabstände und Aufstellort laut Hersteller einhalten. Kein Backpapier verwenden.' },
  gas: { name: 'Gas-Pizzaofen', round: { temp: '400–450 °C am Stein', min: 1, max: 2.5 }, tray: { temp: '250–300 °C, kleine Flamme', min: 10, max: 15 }, preheat: 25, tips: ['Steintemperatur mit einem Infrarotthermometer messen.', 'Pizza alle 15 bis 20 Sekunden drehen.'], safety: 'Nur im Freien betreiben: Erstickungs- und Vergiftungsgefahr durch Kohlenmonoxid. Gasanschluss auf Dichtheit prüfen, Herstellerangaben beachten.' },
  holz: { name: 'Holz-Pizzaofen', round: { temp: '400–480 °C am Stein', min: 1, max: 2 }, tray: { temp: '250–300 °C bei fallender Hitze', min: 10, max: 15 }, preheat: 60, tips: ['Trockenes, unbehandeltes Hartholz verwenden.', 'Glut zur Seite schieben und den Boden vor dem Einschießen kehren.'], safety: 'Nur im Freien oder mit geeignetem Abzug betreiben (Kohlenmonoxid, Brandgefahr). Löschmittel bereithalten, Kinder fernhalten, Herstellerangaben beachten.' },
}
/** Starteranteil, mit dem der Teig grob in der gewünschten Zeit reif wird. */
export function suggestStarter(hours: number, temp: number): number {
  if (hours >= 20) return 14
  const warm = hours / tempFactor(temp) // auf 24 °C umgerechnet
  return Math.round(Math.min(35, Math.max(5, 15 * Math.pow(9 / Math.max(3, warm), 1 / 0.45))))
}
export interface PizzaInput { style: PizzaStyle; count: number; ball: number; hydration: number; starterPct: number; salt: number; oil: number; flour: string; oven: Oven }
export function pizzaRecipe(i: PizzaInput): Recipe {
  const st = STYLES[i.style], ov = OVENS[i.oven], bake = st.tray ? ov.tray : ov.round
  const d = buildDough({ basis: 'dough', amount: i.count * i.ball, hydration: i.hydration, starterPct: i.starterPct, starterHydration: 100, saltPct: i.salt, extras: i.oil ? [{ name: 'Olivenöl', pct: i.oil }] : [] })
  const g = (n: number) => (n < 20 ? Math.round(n * 10) / 10 : Math.round(n))
  const spelt = /Dinkel/.test(i.flour)
  return {
    id: '', name: `${st.name} mit Sauerteig`, category: i.style === 'focaccia' ? 'Focaccia' : 'Pizza', product: i.style === 'focaccia' ? 'focaccia' : 'pizza', status: 'ungetestet',
    intro: st.note, pieces: i.count, piece: st.tray ? 'Blech' : 'Teigling', difficulty: 2, starterHydration: 100, autolyseMin: 0,
    ingredients: [
      { id: 'f', name: i.flour, amount: g(d.flour), unit: 'g', kind: 'flour', grain: spelt ? 'dinkel' : /Hart/.test(i.flour) ? 'hartweizen' : 'weizen', whole: /vollkorn/i.test(i.flour) },
      { id: 'w', name: 'Wasser', amount: g(d.water), unit: 'g', kind: 'water' },
      { id: 's', name: 'Aktiver Sauerteigstarter', amount: g(d.starter), unit: 'g', kind: 'starter' },
      { id: 'z', name: 'Salz', amount: g(d.salt), unit: 'g', kind: 'salt' },
      ...(i.oil ? [{ id: 'o', name: 'Olivenöl', amount: g(d.extras[0]!.grams), unit: 'g' as const, kind: 'fat' as const }] : []),
    ],
    ovenTemp: bake.temp, bakeMin: Math.ceil((bake.min + bake.max) / 2),
    steps: ['Starter im Wasser auflösen, Mehl zugeben und mischen, bis keine trockenen Stellen bleiben. Salz und gegebenenfalls Öl einarbeiten.',
      'Während der Stockgare zweimal sanft dehnen und falten.', st.tray ? 'Teig auf ein geöltes Blech geben und mit den Fingern vorsichtig verteilen.' : `Teiglinge zu je ${i.ball} g abstechen, rund formen und abgedeckt gehen lassen.`,
      `Ofen vorheizen (${ov.name}, etwa ${ov.preheat} Minuten).`, `Belegen und backen: ${bake.temp}, etwa ${String(bake.min).replace('.', ',')}–${String(bake.max).replace('.', ',')} Minuten.`],
    tips: `${ov.tips.join(' ')} ${ov.safety}`, custom: true,
  }
}
