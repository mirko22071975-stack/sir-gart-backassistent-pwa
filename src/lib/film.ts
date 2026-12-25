/** Bilderfolge für das animierte Starterglas im Einsteigerkurs. Füllhöhen: 1 = randvoll, 100 g Ansatz = 0,2. */
export interface Shot {
  title: string; text: string; ms: number
  dough: number; flour?: number; water?: number
  pour?: 'flour' | 'water'; tool?: 'stir' | 'scoop'
  band?: number; lid?: boolean; bubbles: number; clock?: string; happy?: boolean
}
/** Beispielhafter Anstieg in Prozent je Kurstag. An Tag 4 wird es oft ruhiger. */
export const RISE = [0, 5, 30, 50, 15, 40, 70, 100, 110]
const HALF = 0.1, FIRST = 0.2, FED = 0.3
const lift = (base: number, pct: number) => base * (1 + pct / 100)

export function film(day: number, flour: string): Shot[] {
  const d = Math.min(8, Math.max(1, Math.round(day)))
  const fed = (from: number, base: number): Shot[] => [
    { title: 'Mehl dazu', text: `50 g ${flour} ins Glas geben.`, ms: 2600, dough: from, flour: from + 0.1, pour: 'flour', bubbles: 0 },
    { title: 'Wasser dazu', text: d === 1 ? '50 g lauwarmes Wasser (etwa 28 °C) dazugießen.' : '50 g Wasser dazugießen.', ms: 2600, dough: from, flour: from + 0.1, water: base + 0.03, pour: 'water', bubbles: 0 },
    { title: 'Umrühren', text: 'Verrühren, bis kein trockenes Mehl mehr zu sehen ist. Die Oberfläche glatt streichen.', ms: 3200, dough: base, tool: 'stir', bubbles: 0 },
    { title: 'Markierung setzen', text: 'Ein Gummiband genau auf Höhe der Oberfläche spannen. So siehst du später, wie weit er steigt.', ms: 3200, dough: base, band: base, bubbles: 0, clock: 'Start' },
  ]
  const grow = (base: number, pct: number, bubbles: number, clock: string, title: string, text: string): Shot => ({ title, text, ms: 4600, dough: lift(base, pct), band: base, lid: true, bubbles, clock })
  if (d === 1) return [
    { title: 'Glas bereitstellen', text: 'Ein sauberes, hohes Glas nehmen. Es sollte mindestens 500 ml fassen, damit der Starter Platz hat.', ms: 2400, dough: 0, bubbles: 0 },
    ...fed(0, FIRST),
    { title: 'Deckel auflegen', text: 'Den Deckel nur auflegen, nicht zudrehen, denn beim Gären entsteht Gas. Das Glas an einen Platz mit 24 bis 26 °C stellen.', ms: 3200, dough: FIRST, band: FIRST, lid: true, bubbles: 0, clock: 'Start' },
    grow(FIRST, RISE[1]!, 1, 'nach 24 Std.', 'Abwarten', 'Am ersten Tag passiert oft fast nichts. Das ist normal.'),
  ]
  if (d === 2) return [
    { title: 'Nachschauen', text: 'Den Stand mit dem Gummiband vergleichen. Vielleicht siehst du schon einzelne Blasen.', ms: 2800, dough: lift(FIRST, RISE[1]!), band: FIRST, lid: true, bubbles: 1, clock: 'nach 24 Std.' },
    { title: 'Kräftig umrühren', text: 'Einmal durchrühren, heute noch nicht füttern.', ms: 3200, dough: FIRST, band: FIRST, tool: 'stir', bubbles: 0 },
    grow(FIRST, RISE[2]!, 1, 'nach 48 Std.', 'Beobachten', 'Erste Bewegung ist möglich, aber kein Muss.'),
  ]
  const before = d === 3 ? FIRST : FED, start: Shot[] = [
    { title: 'Stand ablesen', text: 'Wie weit ist er über das Gummiband gestiegen? Trage den Wert unten ein.', ms: 2800, dough: lift(before, RISE[d - 1]!), band: before, lid: true, bubbles: d > 5 ? 2 : 1, clock: 'seit gestern' },
    { title: '50 g behalten', text: d < 7 ? '50 g bleiben im Glas. Den Rest entsorgen, er ist noch nicht zum Verzehr geeignet.' : '50 g bleiben im Glas, der Rest kommt weg.', ms: 3000, dough: HALF, tool: 'scoop', bubbles: 0 },
    ...fed(HALF, FED),
  ]
  const G: Record<number, Shot[]> = {
    3: [grow(FED, RISE[3]!, 2, 'nach 24 Std.', 'Wachsen lassen', 'Jetzt kann er überraschend stark steigen. Backbereit ist er damit noch nicht.')],
    4: [grow(FED, RISE[4]!, 1, 'nach 24 Std.', 'Ruhige Phase', 'Oft wächst er heute weniger als gestern. Das ist normal, einfach weiter füttern.')],
    5: [grow(FED, RISE[5]!, 1, 'nach 24 Std.', 'Es geht wieder los', 'Langsam steigt er wieder über die Markierung.')],
    6: [grow(FED, RISE[6]!, 2, 'nach 12 Std.', 'Er gewinnt Kraft', 'Mehr Blasen und ein angenehm säuerlicher Geruch sind gute Zeichen.'), grow(FED, 45, 1, 'nach 24 Std.', 'Er sinkt wieder', 'Nach dem Höchststand fällt er zusammen. Dann hat er Hunger.')],
    7: [grow(FED, RISE[7]!, 3, 'nach 8 Std.', 'Verdoppelt', 'Steigt er innerhalb von 8 Stunden sichtbar, fütterst du ab jetzt morgens und abends. Sonst bleibt es bei einmal täglich.')],
    8: [grow(FED, RISE[8]!, 3, 'nach 8 Std.', 'Voller Kraft', 'Mindestens verdoppelt und voller Blasen. Das sollte dreimal hintereinander klappen.'), { ...grow(FED, RISE[8]!, 3, 'bereit', 'Backbereit', 'Riecht er dazu angenehm säuerlich, ist er bereit für sein erstes Brot.'), happy: true }],
  }
  return [...start, ...G[d]!]
}
/** Zeigt die eigene Beobachtung im Glas: Anstieg über der Markierung. */
export const observed = (day: number, rise: number, bubbles: number): Shot => {
  const base = day < 3 ? FIRST : FED
  return { title: '', text: '', ms: 0, dough: Math.min(0.96, lift(base, rise)), band: base, bubbles, clock: 'heute' }
}
