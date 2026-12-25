import type { JournalEntry } from './types'
import { fmt } from './util'

export type Cause = 'unter' | 'ueber' | 'starterschwach' | 'zunass' | 'zutrocken' | 'formung' | 'kleber' | 'ofenkalt' | 'keindampf' | 'warmgeschnitten' | 'kurzgebacken' | 'einschneiden' | 'salz' | 'lufteinschluss' | 'zukalt' | 'hungrig' | 'mehl' | 'reif' | 'nochnicht' | 'sauerlang'
export const CAUSES: Record<Cause, { title: string; why: string; todo: string }> = {
  unter: { title: 'Untergare', why: 'Der Teig hatte zu wenig Zeit oder Wärme. Es ist zu wenig Gas entstanden, die Krume bleibt dicht, oft mit einzelnen großen Löchern.', todo: 'Stockgare verlängern und nach Volumen statt nach Uhr beenden. Teig in ein gerades Gefäß geben und den Anfangsstand markieren.' },
  ueber: { title: 'Übergare', why: 'Der Teig stand zu lange oder zu warm. Das Klebergerüst wird durch Säure und Enzyme schwächer und hält das Gas nicht mehr.', todo: 'Stockgare um 30 bis 60 Minuten kürzen oder kühler führen. Akut: den Teig in einer Kastenform backen.' },
  starterschwach: { title: 'Starter noch nicht kräftig genug', why: 'Ein träger Starter bringt wenig Triebkraft mit, egal wie gut der Rest war.', todo: 'Vor dem Backen zwei bis drei Fütterungen bei 24 bis 26 °C einplanen. Erst backen, wenn sich der Starter verlässlich verdoppelt.' },
  zunass: { title: 'Teig zu weich für dieses Mehl', why: 'Dinkel und Mehle mit niedriger Klebermenge halten weniger Wasser als backstarker Weizen.', todo: 'Beim nächsten Mal 20 bis 30 g Wasser pro 500 g Mehl weniger verwenden oder das Wasser in zwei Portionen zugeben.' },
  zutrocken: { title: 'Teig zu fest', why: 'Zu wenig Wasser bremst Gärung und Ofentrieb, die Krume wird dicht. Vollkorn und Saaten binden besonders viel.', todo: 'Wasser in Schritten von 10 bis 15 g pro 500 g Mehl erhöhen. Saaten vorher einweichen.' },
  formung: { title: 'Zu wenig Spannung beim Formen', why: 'Ohne gespannte Oberfläche läuft der Teigling zur Seite statt nach oben.', todo: 'Vorformen, 15 Minuten entspannen lassen, dann straff formen. Ein Gärkorb stützt zusätzlich.' },
  kleber: { title: 'Klebergerüst zu schwach oder überknetet', why: 'Dinkelkleber ist dehnbar, aber wenig elastisch und wird schneller überknetet als Weizen.', todo: 'Dinkel kurz und langsam kneten, dafür zwei- bis dreimal sanft dehnen und falten.' },
  ofenkalt: { title: 'Ofen nicht heiß genug', why: 'Ohne kräftige Unterhitze setzt die Kruste an, bevor das Brot aufgehen kann.', todo: '45 Minuten mit Stein, Stahl oder Topf vorheizen und die Temperatur mit einem Ofenthermometer prüfen.' },
  keindampf: { title: 'Zu wenig Dampf', why: 'Eine trockene Oberfläche verkrustet früh und reißt dort auf, wo sie am schwächsten ist.', todo: 'In den ersten 15 Minuten im geschlossenen Topf backen oder mit Dampf arbeiten. Vorsicht, heißer Dampf verbrüht.' },
  warmgeschnitten: { title: 'Zu früh angeschnitten', why: 'Beim Auskühlen festigt sich die Stärke. Warm wirkt die Krume feucht und klebrig.', todo: 'Mindestens 1 bis 2 Stunden auskühlen lassen, Roggenbrot besser bis zum nächsten Tag.' },
  kurzgebacken: { title: 'Nicht lange genug gebacken', why: 'Im Kern war noch zu viel Wasser, die Stärke ist nicht vollständig verkleistert.', todo: 'Kerntemperatur messen: etwa 96 bis 98 °C. Notfalls bei etwas niedrigerer Temperatur 10 Minuten länger backen.' },
  einschneiden: { title: 'Einschnitt zu flach oder fehlend', why: 'Das Gas sucht sich selbst einen Weg nach außen.', todo: 'Mit einer scharfen Klinge zügig etwa 1 cm tief einschneiden.' },
  salz: { title: 'Zu wenig Salz', why: 'Salz strafft den Kleber und bremst die Gärung. Fehlt es, wird der Teig weich, klebrig und reift schneller.', todo: 'Üblich sind rund 1,8 bis 2,2 % vom Gesamtmehl.' },
  lufteinschluss: { title: 'Luft beim Formen eingeschlossen', why: 'Große Blasen direkt unter der Kruste entstehen oft beim Einrollen oder durch viel Streumehl.', todo: 'Große Blasen beim Vorformen sanft ausstreichen, Streumehl sparsam verwenden.' },
  zukalt: { title: 'Zu kühler Standort', why: 'Bei 18 °C dauert die Gärung grob geschätzt anderthalb- bis zweimal so lange wie bei 24 °C.', todo: 'Einen Platz mit 24 bis 26 °C suchen, zum Beispiel den Ofen nur mit eingeschalteter Lampe. Temperatur vorher messen.' },
  hungrig: { title: 'Starter überreif', why: 'Flüssigkeit an der Oberfläche und stechender Geruch zeigen, dass die Nährstoffe verbraucht sind. Das ist meist kein Verderb.', todo: 'Höher füttern (1:3:3 bis 1:5:5) oder häufiger füttern.' },
  mehl: { title: 'Mehl passt nicht zum Rezept', why: 'Mehle nehmen unterschiedlich viel Wasser auf, auch innerhalb derselben Type.', todo: 'Beim gewohnten Mehl bleiben und jeweils nur eine Sache verändern.' },
  reif: { title: 'Vermutlich backbereit', why: 'Mehrere Aktivitätsmerkmale sprechen dafür, dass genug Triebkraft vorhanden ist.', todo: 'Zügig verwenden, solange der Starter oben steht. Fällt er ein, noch einmal füttern.' },
  nochnicht: { title: 'Vermutlich noch nicht backbereit', why: 'Es fehlen wichtige Aktivitätsmerkmale wie verlässliches Aufgehen.', todo: 'Weiter füttern und wärmer stellen. Backbereit ist er, wenn er sich an mehreren Tagen hintereinander in 4 bis 8 Stunden verdoppelt.' },
  sauerlang: { title: 'Lange, eher kühle Führung', why: 'Lange kühle Gare und reifer Starter betonen die kräftige Essigsäure.', todo: 'Starter jünger verwenden, wärmer (26 bis 28 °C) und kürzer führen, Kühlschrankgare verkürzen.' },
}
type W = Partial<Record<Cause, number>>
export interface Symptom { id: string; q: string; base: W; obs: { id: string; label: string; w: W }[] }
const o = (id: string, label: string, w: W) => ({ id, label, w })
const DELLE = [o('d1', 'Die Fingerdelle sprang sofort zurück', { unter: 3, ueber: -2 }), o('d2', 'Die Fingerdelle blieb stehen', { ueber: 3, unter: -2 })]
const LOCH = o('l', 'Dichte Krume mit einzelnen großen Löchern', { unter: 3, ueber: -1 })
const SCHW = o('s', 'Der Starter hat sich vorher nicht verdoppelt', { starterschwach: 4, unter: 1 })
export const SYMPTOMS: Symptom[] = [
  { id: 'flach', q: 'Warum ist mein Brot so flach?', base: { ueber: 2, formung: 2, unter: 1, zunass: 1, ofenkalt: 1 }, obs: [...DELLE, SCHW, o('a', 'Der Teig fiel beim Stürzen oder Einschneiden zusammen', { ueber: 4 }), o('b', 'Der Teigling hatte kaum Oberflächenspannung', { formung: 3 }), o('c', 'Ich habe weniger als 30 Minuten vorgeheizt', { ofenkalt: 3 })] },
  { id: 'kompakt', q: 'Warum ist die Krume so kompakt?', base: { unter: 3, starterschwach: 2, zutrocken: 1 }, obs: [...DELLE, SCHW, LOCH, o('a', 'Der Teig war fest und wenig dehnbar', { zutrocken: 3 }), o('b', 'Meine Küche war kühler als 21 °C', { zukalt: 3, unter: 1 })] },
  { id: 'untergare', q: 'War mein Teig möglicherweise unterfermentiert?', base: { unter: 2, starterschwach: 1, ueber: 1 }, obs: [...DELLE, SCHW, LOCH, o('a', 'Das Volumen hat kaum zugenommen', { unter: 3, zukalt: 1 }), o('b', 'Die Kruste ist seitlich oder unten wild aufgerissen', { unter: 2, einschneiden: 1 }), o('c', 'Der Teig war sehr luftig und schwabbelig', { ueber: 2, unter: -2 })] },
  { id: 'loecher', q: 'Warum hat mein Brot große Hohlräume?', base: { unter: 2, lufteinschluss: 2 }, obs: [...DELLE, SCHW, o('a', 'Der Hohlraum sitzt direkt unter der Kruste', { lufteinschluss: 3, ofenkalt: 1 }), o('b', 'Rund um die Löcher ist die Krume dicht', { unter: 3 }), o('c', 'Ich habe viel Mehl beim Formen benutzt', { lufteinschluss: 2 })] },
  { id: 'klebt', q: 'Warum klebt mein Teig?', base: { zunass: 2, kleber: 1, ueber: 1 }, obs: [o('a', 'Er enthält viel Roggen (dann ist Kleben normal)', { mehl: 3, zunass: -1 }), o('b', 'Er klebte schon direkt nach dem Mischen', { zunass: 3 }), o('c', 'Er wurde erst nach vielen Stunden klebrig', { ueber: 4 }), o('d', 'Ich habe lange oder kräftig geknetet', { kleber: 3 }), o('e', 'Ich habe das Salz reduziert oder vergessen', { salz: 5 })] },
  { id: 'breit', q: 'Warum ist mein Dinkelbrot breitgelaufen?', base: { zunass: 2, ueber: 2, formung: 2, kleber: 2 }, obs: [...DELLE, o('a', 'Ich habe lange oder kräftig geknetet', { kleber: 3 }), o('b', 'Ich habe ohne Gärkorb oder Form gebacken', { formung: 2 }), o('c', 'Der Teig war sehr weich', { zunass: 3 })] },
  { id: 'reif', q: 'Ist mein Sauerteig vermutlich schon backbereit?', base: { nochnicht: 4 }, obs: [o('a', 'Er verdoppelt sich nach dem Füttern in 4 bis 8 Stunden', { reif: 5, nochnicht: -2 }), o('b', 'Das klappt seit mindestens drei Fütterungen in Folge', { reif: 3, nochnicht: -2 }), o('c', 'Die Oberfläche ist gewölbt und voller Bläschen', { reif: 2, nochnicht: -1 }), o('d', 'Er riecht angenehm säuerlich', { reif: 1 }), o('e', 'Er ist schon wieder eingefallen', { hungrig: 4, reif: -2 }), o('f', 'Oben steht graue Flüssigkeit', { hungrig: 4 })] },
  { id: 'klitschig', q: 'Warum ist die Krume feucht oder klitschig?', base: { warmgeschnitten: 2, kurzgebacken: 2, unter: 1 }, obs: [o('a', 'Ich habe das Brot warm angeschnitten', { warmgeschnitten: 5 }), o('b', 'Die Kruste ist hell geblieben', { kurzgebacken: 3, ofenkalt: 1 }), o('c', 'Es ist ein Roggenbrot', { warmgeschnitten: 2 }), LOCH] },
  { id: 'kruste', q: 'Warum ist die Kruste blass, zäh oder gerissen?', base: { keindampf: 2, ofenkalt: 2, einschneiden: 1 }, obs: [o('a', 'Ich habe ohne Dampf oder Topf gebacken', { keindampf: 4 }), o('b', 'Sie ist seitlich aufgerissen', { einschneiden: 3, unter: 2 }), o('c', 'Sie ist hell geblieben', { ofenkalt: 3, ueber: 2, kurzgebacken: 2 })] },
  { id: 'sauer', q: 'Warum schmeckt mein Brot zu sauer?', base: { sauerlang: 3, hungrig: 2 }, obs: [o('a', 'Es war länger als 16 Stunden im Kühlschrank', { sauerlang: 3 }), o('b', 'Der Starter roch stechend nach Essig oder Nagellackentferner', { hungrig: 4 })] },
  { id: 'starter', q: 'Warum geht mein Starter nicht auf?', base: { zukalt: 2, starterschwach: 2, hungrig: 1 }, obs: [o('a', 'Er steht kühler als 21 °C', { zukalt: 4 }), o('b', 'Er ist jünger als zwei Wochen (dann ist eine ruhige Phase normal)', { nochnicht: 4 }), o('c', 'Oben steht Flüssigkeit', { hungrig: 4 }), o('d', 'Er ist sehr flüssig angerührt und wirft trotzdem Blasen', { zunass: 3 })] },
]
export interface Finding { cause: Cause; score: number; reasons: string[]; level: 'eher wahrscheinlich' | 'möglich' }
/** Punktesystem statt Black Box: jede Bewertung ist über ihre Gründe nachvollziehbar. */
export function diagnose(symptomId: string, obsIds: string[], entry?: JournalEntry): Finding[] {
  const s = SYMPTOMS.find(x => x.id === symptomId)
  if (!s) return []
  const score = new Map<Cause, number>(), why = new Map<Cause, string[]>()
  const add = (w: W, reason?: string) => {
    for (const [k, v] of Object.entries(w) as [Cause, number][]) {
      score.set(k, (score.get(k) ?? 0) + v)
      if (reason && v > 0) why.set(k, [...(why.get(k) ?? []), reason])
    }
  }
  add(s.base)
  for (const ob of s.obs) if (obsIds.includes(ob.id)) add(ob.w, `Deine Beobachtung: ${ob.label}`)
  if (entry && symptomId !== 'reif' && symptomId !== 'starter') {
    const e = entry, spelt = /dinkel/i.test(e.flour), whole = /vollkorn/i.test(e.flour), rye = /roggen/i.test(e.flour)
    if (e.bulkH && e.estBulkH) {
      if (e.bulkH < e.estBulkH * 0.75) add({ unter: 3, ueber: -1 }, `Stockgare ${fmt(e.bulkH, 1)} Std., geschätzt waren ${fmt(e.estBulkH, 1)} Std.`)
      if (e.bulkH > e.estBulkH * 1.35) add({ ueber: 3, unter: -1 }, `Stockgare ${fmt(e.bulkH, 1)} Std., geschätzt waren ${fmt(e.estBulkH, 1)} Std.`)
    }
    const t = e.doughTemp ?? e.roomTemp
    if (t !== undefined && t < 21) add({ zukalt: 2, unter: 1 }, `Temperatur nur ${fmt(t, 1)} °C`)
    if (t !== undefined && t > 28) add({ ueber: 2 }, `Temperatur ${fmt(t, 1)} °C`)
    const max = rye ? 95 : whole ? 80 : spelt ? 70 : 78
    if (e.hydration && e.hydration > max) add({ zunass: 3 }, `Hydration ${fmt(e.hydration)} % ist für dieses Mehl hoch`)
    if (e.hydration && e.hydration < 60) add({ zutrocken: 2 }, `Hydration nur ${fmt(e.hydration)} %`)
    if (e.saltPct !== undefined && e.saltPct < 1.4) add({ salz: 3 }, `Salz nur ${fmt(e.saltPct, 1)} %`)
    if (e.activity === 'träge') add({ starterschwach: 3 }, 'Starter war laut Tagebuch träge')
    if (e.bakeTemp && e.bakeTemp < 200) add({ ofenkalt: 2 }, `Backtemperatur ${e.bakeTemp} °C`)
    if ((e.coldH ?? 0) > 18 && symptomId === 'sauer') add({ sauerlang: 3 }, `Kühlschrankgare ${fmt(e.coldH!, 1)} Std.`)
  }
  return [...score].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([cause, v]) => ({ cause, score: v, reasons: why.get(cause) ?? [], level: v >= 5 ? 'eher wahrscheinlich' as const : 'möglich' as const }))
}
