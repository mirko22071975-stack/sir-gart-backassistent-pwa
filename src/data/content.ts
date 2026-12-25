/** Sprüche des Maskottchens, nach Situation. */
export const SAYINGS = {
  hungrig: ['Zeit für mein Frühstück! Du solltest mich füttern.', 'Mein Magen blubbert nicht mehr. Ein Löffel Mehl wäre jetzt nobel.', 'Ein Gentleman bettelt nicht. Aber hungrig bin ich schon.'],
  backen: ['Heute wird gebacken!', 'Schürze an, wir haben etwas vor.', 'Der Ofen und ich, wir verstehen uns.'],
  warten: ['Gut Ding will Weile haben – lass deinem Teig etwas Zeit.', 'Bitte nicht stören, hier wird gearbeitet.', 'Geduld ist auch eine Zutat.'],
  ruhe: ['Mehl, Wasser und Geduld. Mehr braucht es manchmal nicht.', 'Mir geht es prächtig. Und dir?', 'Schau auf den Teig, nicht auf die Uhr.', 'Jedes flache Brot ist ein ehrliches Brot.'],
  fest: ['Heute wird gefeiert! Ich nehme Vollkorn, bitte.'],
}
export const say = (k: keyof typeof SAYINGS, seed: number) => SAYINGS[k][Math.abs(Math.floor(seed)) % SAYINGS[k].length]!

export const STARTER_KINDS = {
  dinkel: { name: 'Dinkelsauerteig', flour: 'Dinkel', type: '630', hydration: 100 },
  dinkelvollkorn: { name: 'Dinkelvollkornsauerteig', flour: 'Dinkel', type: 'Vollkorn', hydration: 100 },
  roggen: { name: 'Roggensauerteig', flour: 'Roggen', type: '1150', hydration: 100 },
  weizen: { name: 'Weizensauerteig', flour: 'Weizen', type: '550', hydration: 100 },
  vollkorn: { name: 'Vollkornsauerteig', flour: 'Dinkel', type: 'Vollkorn', hydration: 100 },
  madre: { name: 'Lievito Madre', flour: 'Weizen', type: '550', hydration: 50 },
  individuell: { name: 'Individueller Starter', flour: '', type: '', hydration: 100 },
} as const

/** Auswahlvorschläge für alle Mehlfelder. Freie Eingabe bleibt möglich. */
export const FLOURS = ['Dinkelvollkornmehl', 'Dinkelmehl Type 630', 'Dinkelmehl Type 812', 'Dinkelmehl Type 1050', 'Weizenvollkornmehl', 'Weizenmehl Type 550', 'Weizenmehl Type 1050', 'Roggenvollkornmehl', 'Roggenmehl Type 1150', 'Pizzamehl Tipo 00', 'Hartweizenmehl (Semola)', 'Emmervollkornmehl', 'Einkornvollkornmehl']

/** Leitet aus dem Mehl im Einsteigerkurs die Angaben für den fertigen Starter ab. */
export function starterFromFlour(name: string): { kind: keyof typeof STARTER_KINDS; flour: string; flourType: string } {
  const [, raw = name.trim(), whole, rest = ''] = /^(.+?)(vollkorn)?mehl\b\s*(.*)$/i.exec(name.trim()) ?? []
  const flour = raw === 'Pizza' ? 'Weizen' : raw, flourType = whole ? 'Vollkorn' : rest.replace(/^Type\s+|[()]/g, '')
  const kind = flour === 'Dinkel' ? (whole ? 'dinkelvollkorn' : 'dinkel') : flour === 'Roggen' ? 'roggen' : flour === 'Weizen' ? 'weizen' : whole ? 'vollkorn' : 'individuell'
  return { kind, flour, flourType }
}

export interface CourseStep { id: string; day: number; title: string; text: string }
export const COURSE: CourseStep[] = [
  { id: 'k1', day: 1, title: 'Ansetzen', text: '50 g Mehl deiner Wahl mit 50 g lauwarmem Wasser (etwa 28 °C) in einem sauberen, hohen Glas verrühren. Deckel nur auflegen. An einen Platz mit 24 bis 26 °C stellen.' },
  { id: 'k2', day: 2, title: 'Beobachten', text: 'Einmal kräftig umrühren. Noch nicht füttern. Erste Blasen sind möglich, aber kein Muss.' },
  { id: 'k3', day: 3, title: 'Erste Fütterung', text: '50 g vom Ansatz behalten, mit 50 g Mehl und 50 g Wasser verrühren. Den Rest entsorgen, denn in den ersten Tagen ist er noch nicht zum Verzehr geeignet.' },
  { id: 'k4', day: 4, title: 'Dranbleiben', text: 'Wieder 50 g behalten, mit je 50 g Mehl und Wasser füttern. Oft wird es jetzt ruhiger als am Anfang. Das ist normal: Die Bakteriengemeinschaft stellt sich um.' },
  { id: 'k5', day: 5, title: 'Täglich füttern', text: 'Gleiche Fütterung. Markiere den Füllstand mit einem Gummiband und notiere, wie weit der Starter steigt.' },
  { id: 'k6', day: 6, title: 'Täglich füttern', text: 'Gleiche Fütterung. Der Geruch sollte allmählich angenehm säuerlich werden.' },
  { id: 'k7', day: 7, title: 'Zweimal am Tag', text: 'Wenn er innerhalb von 8 Stunden sichtbar steigt, morgens und abends füttern. Tut sich wenig, bleib bei einmal täglich und wähle einen wärmeren Platz.' },
  { id: 'k8', day: 8, title: 'Kraft aufbauen', text: 'Weiter füttern, bis der Aktivitäts-Check unten grün ist. Das kann ein paar Tage oder auch zwei bis drei Wochen dauern.' },
]
export const READY_RULES = 'Backbereit ist dein Starter vermutlich, wenn er sich an drei Einträgen in Folge mindestens verdoppelt hat (100 % Anstieg), deutliche Blasen zeigt und angenehm riecht. Das Alter allein zählt nicht.'

export const REVIVE = {
  reaktivieren: { title: 'Sir Gärt reaktivieren', intro: 'Aus trockenen Flocken wird wieder ein munterer Starter. Rechne mit drei bis sieben Tagen.', steps: [
    { title: 'Einweichen', text: '10 g getrockneten Starter mit 20 g lauwarmem Wasser (etwa 28 °C) verrühren und 30 bis 60 Minuten quellen lassen.', next: 1 },
    { title: 'Erstes Futter', text: '20 g Dinkelmehl einrühren, locker abdecken und bei 24 bis 26 °C stehen lassen.', next: 24 },
    { title: 'Zweite Fütterung', text: '25 g davon mit 25 g Mehl und 25 g Wasser mischen.', next: 24 },
    { title: 'Dritte Fütterung', text: '25 g davon mit 50 g Mehl und 50 g Wasser mischen. Jetzt sollten deutliche Blasen zu sehen sein.', next: 12 },
    { title: 'Aufbauen', text: 'Alle 12 bis 24 Stunden 1:2:2 füttern, bis er sich nach jeder Fütterung in 4 bis 8 Stunden verdoppelt. Bleibt er ruhig, wärmer stellen und weiter füttern.', next: 12 },
  ] },
  trocknen: { title: 'Eigenen Starter trocknen', intro: 'Eine leichte, haltbare Reserve für Reisen oder zum Verschenken.', steps: [
    { title: 'Füttern', text: 'Den Starter 1:2:2 füttern und bis kurz vor dem Höhepunkt reifen lassen.', next: 5 },
    { title: 'Ausstreichen', text: 'Hauchdünn (1 bis 2 mm) auf Backpapier streichen.', next: 0 },
    { title: 'Trocknen', text: 'Bei Raumtemperatur 24 bis 48 Stunden offen, vor Staub geschützt trocknen. Nicht über 35 bis 40 °C erwärmen, sonst leiden die Mikroorganismen.', next: 24 },
    { title: 'Prüfen und zerbröseln', text: 'Er muss glashart sein und brechen, nicht biegen. Restfeuchte führt zu Schimmel.', next: 0 },
    { title: 'Lagern', text: 'Luftdicht, dunkel und trocken aufbewahren, mit Datum und Mehlsorte beschriften. Für die Weitergabe Allergene angeben (enthält Gluten).', next: 0 },
  ] },
  sicherung: { title: 'Sauerteigsicherung anlegen', intro: 'Damit ein zerbrochenes Glas nicht das Ende bedeutet. Am besten zwei Wege kombinieren.', steps: [
    { title: 'Frisch füttern', text: 'Nur einen gesunden, aktiven Starter ohne Auffälligkeiten sichern.', next: 5 },
    { title: 'Kühlschrank-Reserve', text: '50 g frisch gefüttert in ein zweites Glas geben und kühlen. Etwa alle ein bis zwei Wochen füttern.', next: 0 },
    { title: 'Krümelsauer', text: '20 g Starter mit etwa 100 g Mehl zu trockenen Krümeln verreiben und im Glas kühl lagern. Hält einige Wochen.', next: 0 },
    { title: 'Trockenreserve', text: 'Eine kleine Menge trocknen (siehe „Eigenen Starter trocknen“).', next: 0 },
    { title: 'Probelauf', text: 'Nach etwa drei Monaten prüfen, ob sich die Reserve reaktivieren lässt, und sie danach erneuern.', next: 0 },
  ] },
}
export const SHOP = ['Getrockneter Sir-Gärt-Sauerteigstarter', 'Digitale Rezeptbücher', 'Backanleitungen', 'Einsteigerpakete', 'Zubehör', 'Gutscheine']
export const PLANS = [
  { id: 'free', name: 'Sir Gärt Free', price: 'kostenlos', items: ['Einen Sauerteigstarter verwalten', 'Fütterungsrechner', 'Grundlegende Backtimer', 'Ausgewählte Rezepte', 'Einfaches Backtagebuch', 'Grundlegendes Sauerteigwissen'] },
  { id: 'plus', name: 'Sir Gärt Plus', price: '4,99 € im Monat', items: ['Unbegrenzte Sauerteigstarter', 'Intelligenter Backplaner', 'Erweiterter Sauerteigrechner', 'Pizza-Assistent', 'Vollständiges Rezeptbuch', 'Unbegrenztes Backtagebuch', 'Vorrat, Einkaufsliste und Kostenrechner', 'Erweiterte Erinnerungen'] },
  { id: 'premium', name: 'Sir Gärt Premium', price: '7,99 € im Monat', items: ['Alle Plus-Funktionen', 'KI-gestützte Backanalyse mit Nutzungslimit', 'Persönliche Rezeptentwicklung', 'Erweiterte Auswertungen', 'Cloud-Synchronisation', 'Exklusive Rezeptkollektionen'] },
]
