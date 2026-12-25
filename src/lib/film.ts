import type { Product } from './types'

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

/** Glasfolge für den Fütterungsrechner mit den echten Mengen in Gramm. */
export function feedFilm(m: { seed: number; flour: number; water: number; total: number }, flour: string, hours: string, g: (n: number) => string): Shot[] {
  const k = m.total > 0 ? FED / m.total : 0, a = k * m.seed, b = a + k * m.flour, c = b + k * m.water
  return [
    { title: 'Deine Mengen', text: `${g(m.seed)} g Starter, ${g(m.flour)} g ${flour} und ${g(m.water)} g Wasser.`, ms: 2600, dough: a, flour: b, water: c, bubbles: 0 },
    { title: 'Starter abwiegen', text: `${g(m.seed)} g Starter ins saubere Glas geben.`, ms: 2400, dough: a, bubbles: 1 },
    { title: 'Mehl dazu', text: `${g(m.flour)} g ${flour}.`, ms: 2600, dough: a, flour: b, pour: 'flour', bubbles: 0 },
    { title: 'Wasser dazu', text: `${g(m.water)} g Wasser.`, ms: 2600, dough: a, flour: b, water: c, pour: 'water', bubbles: 0 },
    { title: 'Umrühren', text: 'Verrühren, bis kein trockenes Mehl mehr zu sehen ist.', ms: 3000, dough: FED, tool: 'stir', bubbles: 0 },
    { title: 'Markieren', text: 'Gummiband auf Höhe der Oberfläche setzen, Deckel nur auflegen.', ms: 2800, dough: FED, band: FED, lid: true, bubbles: 0, clock: 'Start' },
    { title: 'Reifen lassen', text: `Ein kräftiger Starter verdoppelt sich etwa. Der Höhepunkt ist geschätzt nach ${hours} erreicht.`, ms: 4600, dough: FED * 2, band: FED, lid: true, bubbles: 3, clock: `ca. ${hours}` },
  ]
}

/** Teigszene von der Seite. Alle Zahlen gleiten von Bild zu Bild. */
export interface DoughPose { w: number; h: number; dent: number; tipX: number; tipY: number; flap: number; finger: number; brown: number; gas: number }
export interface DoughShot { title: string; text: string; ms: number; pose: DoughPose; slow?: boolean; bowl?: boolean; turn?: boolean; oven?: boolean; tag?: string }
const P: DoughPose = { w: 76, h: 62, dent: 0, tipX: 176, tipY: 196, flap: 0, finger: 0, brown: 0, gas: 0.3 }

export const FOLD_FILM: DoughShot[] = [
  { title: 'Hände anfeuchten', text: 'Mit nassen Händen klebt der Teig weniger.', ms: 2400, bowl: true, pose: { ...P, w: 80, h: 50 } },
  { title: 'Seite greifen und hochziehen', text: 'Eine Seite des Teigs greifen und sanft nach oben dehnen. Nur so weit, dass er nicht reißt.', ms: 3200, bowl: true, pose: { ...P, w: 78, h: 50, flap: 1, tipX: 196, tipY: 88 } },
  { title: 'Zur Mitte falten', text: 'Den gedehnten Teig über die Mitte legen.', ms: 3200, bowl: true, pose: { ...P, w: 74, h: 54, flap: 1, tipX: 92, tipY: 190 } },
  { title: 'Schüssel drehen', text: 'Um eine Vierteldrehung weiterdrehen und wiederholen, bis alle vier Seiten gefaltet sind.', ms: 3200, bowl: true, turn: true, pose: { ...P, w: 72, h: 62 } },
  { title: 'Ruhen lassen', text: 'Abdecken und etwa 30 Minuten warten. Meist reichen zwei bis vier Durchgänge. Dinkel lieber sanfter, reinen Roggenteig gar nicht falten.', ms: 4200, bowl: true, slow: true, pose: { ...P, w: 80, h: 58, gas: 0.6 } },
]
const press = { finger: 1, dent: 26 }
export const FINGER_FILM: DoughShot[] = [
  { title: 'Finger eindrücken', text: 'Finger bemehlen und etwa einen Zentimeter tief in den Teigling drücken.', ms: 2800, pose: { ...P, w: 70, h: 62, ...press } },
  { title: 'Springt sofort zurück', text: 'Die Delle ist gleich wieder weg: noch zu früh. Weiter gehen lassen.', ms: 3400, tag: 'zu früh', pose: { ...P, w: 70, h: 62 } },
  { title: 'Später noch einmal', text: 'Der Teigling ist größer geworden. Wieder vorsichtig eindrücken.', ms: 3000, pose: { ...P, w: 78, h: 78, gas: 0.7, ...press } },
  { title: 'Kommt langsam zurück', text: 'Die Delle schließt sich langsam und nicht ganz: guter Zeitpunkt zum Backen.', ms: 4600, slow: true, tag: 'bereit', pose: { ...P, w: 78, h: 78, gas: 0.7, dent: 9 } },
  { title: 'Zu lange gewartet', text: 'Der Teigling wirkt schlaff und läuft breit.', ms: 3000, pose: { ...P, w: 92, h: 62, gas: 1, ...press } },
  { title: 'Die Delle bleibt', text: 'Der Teig bleibt eingedrückt oder sackt ein: zu spät, sofort backen.', ms: 4000, slow: true, tag: 'zu spät', pose: { ...P, w: 96, h: 54, gas: 1, dent: 25 } },
]
export const GARE_FILM: DoughShot[] = [
  { title: 'Teig ist gemischt', text: 'Die Stockgare beginnt. Der ganze Teig reift am Stück in der Schüssel.', ms: 2800, bowl: true, pose: { ...P, w: 68, h: 44, gas: 0 } },
  { title: 'Stockgare', text: 'Gas, Aroma und Struktur entstehen. Der Teig wird größer und luftiger.', ms: 4600, bowl: true, slow: true, pose: { ...P, w: 84, h: 72, gas: 0.8 } },
  { title: 'Formen', text: 'Den Teig aus der Schüssel nehmen und mit etwas Spannung rund oder länglich formen.', ms: 3000, pose: { ...P, w: 58, h: 60, gas: 0.4 } },
  { title: 'Stückgare', text: 'Der Teigling geht noch einmal auf. Im Kühlschrank läuft das langsamer.', ms: 4400, slow: true, pose: { ...P, w: 70, h: 70, gas: 0.8 } },
  { title: 'Backen', text: 'In der Hitze geht der Teigling noch einmal kräftig auf. Das ist der Ofentrieb.', ms: 4800, slow: true, oven: true, pose: { ...P, w: 74, h: 88, gas: 0, brown: 1 } },
]
export const ARTICLE_FILMS: Record<string, { title: string; shots: DoughShot[] }> = {
  'dehnen-falten': { title: 'So wird gefaltet', shots: FOLD_FILM },
  'untergare-uebergare': { title: 'Die Fingerprobe', shots: FINGER_FILM },
  'stockgare-stueckgare': { title: 'Vom Teig zum Brot', shots: GARE_FILM },
}
const FINGER: Product[] = ['sauerteigbrot', 'dinkelbrot', 'vollkornbrot', 'broetchen', 'baguette', 'suess']
export const stepFilm = (key: string, product: Product) => key === 'fold' ? FOLD_FILM : key === 'proof' && FINGER.includes(product) ? FINGER_FILM : null
