import type { Grain, Ingredient, Kind, Recipe, Unit } from '../lib/types'

export const CATEGORIES = ['Sauerteigbrote', 'Dinkelbrote', 'Vollkornbrote', 'Saatenbrote', 'Rustikale Brote', 'Brötchen', 'Pizza', 'Focaccia', 'Pancakes', 'Resteverwertung', 'Süßes Gebäck']
let n = 0
const ing = (name: string, amount: number, unit: Unit, kind: Kind, x: Partial<Ingredient> = {}): Ingredient => ({ id: `z${n++}`, name, amount, unit, kind, ...x })
const fl = (name: string, g: number, grain: Grain, whole = false) => ing(name, g, 'g', 'flour', { grain, whole })
const D630 = 'Dinkelmehl Type 630', DV = 'Dinkelvollkornmehl', W550 = 'Weizenmehl Type 550', WV = 'Weizenvollkornmehl'
const water = (g: number, x: Partial<Ingredient> = {}) => ing('Wasser', g, 'g', 'water', x)
const st = (g: number, name = 'Aktiver Sauerteigstarter') => ing(name, g, 'g', 'starter')
const salt = (g: number, max?: number) => ing('Salz', g, 'g', 'salt', max ? { amountMax: max } : {})
const REST = 'Überschüssiger Starter'

const BAKE_BREAD = 'Ofen mit Topf oder Stein auf 250 °C vorheizen. Brot einschneiden, mit Dampf oder im geschlossenen Topf 20 Minuten anbacken.'
const base = { starterHydration: 100, autolyseMin: 0, difficulty: 2 as const, status: 'ungetestet' as const, pieces: 1, piece: 'Brot' }

export const RECIPES: Recipe[] = [
  {
    ...base, id: 'dinkel-sauerteigbrot', name: 'Sir Gärts Dinkel-Sauerteigbrot', category: 'Dinkelbrote', product: 'dinkelbrot', status: 'original', difficulty: 1,
    intro: 'Das Hausbrot von Sir Gärt: mild, saftig und mit nur vier Zutaten.',
    ingredients: [st(115), fl('Dinkelmehl Type 630 (oder 640)', 500, 'dinkel'), water(325), salt(12, 15)],
    ovenTemp: '250 °C, nach 20 Min. 220 °C Ober-/Unterhitze', bakeMin: 45,
    steps: ['Starter im Wasser verrühren, Mehl zugeben und zu einem weichen Teig mischen. Salz einarbeiten. Dinkel nur kurz und sanft kneten.', 'Abgedeckt gehen lassen und in den ersten 90 Minuten dreimal sanft dehnen und falten.', 'Wenn der Teig sichtbar luftiger ist, rund oder länglich formen und in einen bemehlten Gärkorb legen.', 'Gehen lassen, bis die Fingerprobe passt, oder über Nacht in den Kühlschrank stellen.', BAKE_BREAD, 'Temperatur auf 220 °C senken und weitere 25 Minuten backen. Auf einem Gitter mindestens 90 Minuten auskühlen lassen.'],
    tips: '12 g Salz entsprechen etwa 2,2 %, 15 g etwa 2,7 % vom Gesamtmehl. Für den Alltag ist das untere Ende eine gute Wahl.',
  },
  {
    ...base, id: 'dinkel-vollkornbrot', name: 'Sir Gärts Dinkel-Vollkornbrot', category: 'Vollkornbrote', product: 'dinkelbrot', status: 'original',
    intro: 'Kerniger als das Hausbrot, auf Wunsch mit Saaten.',
    ingredients: [st(115), fl(D630, 400, 'dinkel'), fl(DV, 100, 'dinkel', true), water(300), salt(12, 15), ing('Saaten nach Wahl', 100, 'g', 'seed', { optional: true })],
    ovenTemp: '250 °C, nach 20 Min. 220 °C Ober-/Unterhitze', bakeMin: 45,
    steps: ['Starter im Wasser verrühren, beide Mehle zugeben und mischen. Salz und nach Wunsch eingeweichte Saaten einarbeiten.', 'Abgedeckt gehen lassen und in den ersten 90 Minuten dreimal sanft dehnen und falten.', 'Formen und in einen bemehlten Gärkorb oder eine Kastenform legen.', 'Gehen lassen, bis die Fingerprobe passt, oder über Nacht in den Kühlschrank stellen.', BAKE_BREAD, 'Temperatur auf 220 °C senken und weitere 25 Minuten backen. Mindestens 2 Stunden auskühlen lassen.'],
    tips: 'Trockene Saaten ziehen dem Teig Wasser. Weiche sie vorher mit etwa 100 g zusätzlichem Wasser mindestens 2 Stunden ein. Mit 20 % Vollkornanteil ist dies genau genommen ein Dinkelbrot mit Vollkorn.',
  },
  {
    ...base, id: 'sauerteig-pancakes', name: 'Sir Gärts Sauerteig-Pancakes', category: 'Pancakes', product: 'pancakes', status: 'original', difficulty: 1, pieces: 8, piece: 'Pancake',
    intro: 'Fluffig, leicht säuerlich und in einer halben Stunde auf dem Tisch.',
    ingredients: [st(100), fl('Dinkelmehl Type 630', 150, 'dinkel'), ing('Milch', 150, 'ml', 'liquid'), ing('Ei', 1, 'Stück', 'egg'), ing('Zucker', 25, 'g', 'sugar'), ing('Vanillezucker', 1, 'TL', 'sugar'), ing('Backpulver', 1, 'TL', 'other'), ing('Salz', 0.5, 'TL', 'salt'), ing('Butter (geschmolzen)', 30, 'g', 'fat')],
    ovenTemp: 'Pfanne, mittlere Hitze', bakeMin: 20,
    steps: ['Starter, Milch, Ei und geschmolzene, leicht abgekühlte Butter verquirlen.', 'Mehl, Zucker, Vanillezucker, Backpulver und Salz mischen und nur kurz unterrühren.', '15 Minuten ruhen lassen.', 'Portionsweise bei mittlerer Hitze backen. Wenden, sobald die Oberfläche Blasen wirft. Vollständig durchbacken.'],
    tips: 'Mit frisch gefüttertem Starter milder, mit älterem Starter kräftiger im Geschmack.',
  },
  {
    ...base, id: 'weizen-landbrot', name: 'Weizen-Landbrot', category: 'Sauerteigbrote', product: 'sauerteigbrot', autolyseMin: 45, intro: 'Offene Krume, kräftige Kruste. Mit Autolyse für einen dehnbaren Teig.',
    ingredients: [fl(W550, 400, 'weizen'), fl(WV, 100, 'weizen', true), water(350), st(100), salt(11)], ovenTemp: '250 °C, nach 20 Min. 220 °C Ober-/Unterhitze', bakeMin: 45,
    steps: ['Mehle und Wasser mischen und 45 Minuten ruhen lassen (Autolyse).', 'Starter einarbeiten, 20 Minuten warten, dann das Salz einkneten.', 'Während der Stockgare viermal dehnen und falten.', 'Vorformen, 15 Minuten entspannen lassen, straff formen und in den Gärkorb legen.', BAKE_BREAD, 'Bei 220 °C weitere 25 Minuten kräftig ausbacken.'],
  },
  {
    ...base, id: 'roggenbrot', name: 'Reines Roggenbrot', category: 'Rustikale Brote', product: 'roggenbrot', intro: 'Herzhaft und lange frisch. Gebacken in der Kastenform.',
    ingredients: [fl('Roggenmehl Type 1150', 500, 'roggen'), water(400), st(200, 'Aktiver Roggensauerteig'), salt(12)], ovenTemp: '250 °C, nach 15 Min. 200 °C Ober-/Unterhitze', bakeMin: 60,
    steps: ['Alle Zutaten gründlich mischen. Der Teig bleibt klebrig, das ist bei Roggen normal.', 'Zugedeckt ruhen lassen.', 'Mit nassen Händen in eine gefettete Kastenform (30 cm) geben und glatt streichen.', 'Gehen lassen, bis die bemehlte Oberfläche feine Risse zeigt.', 'Bei 250 °C 15 Minuten anbacken, dann bei 200 °C etwa 45 Minuten fertig backen.', 'Erst am nächsten Tag anschneiden.'],
  },
  {
    ...base, id: 'dinkel-saatenbrot', name: 'Dinkel-Saatenbrot', category: 'Saatenbrote', product: 'dinkelbrot', intro: 'Mit Quellstück, damit das Brot trotz vieler Saaten saftig bleibt.',
    ingredients: [fl(D630, 400, 'dinkel'), fl('Dinkelmehl Type 1050', 100, 'dinkel'), water(310), st(115), salt(12), ing('Sonnenblumenkerne', 50, 'g', 'seed'), ing('Leinsamen', 30, 'g', 'seed'), ing('Sesam', 20, 'g', 'seed'), ing('Wasser fürs Quellstück', 100, 'g', 'other')], ovenTemp: '250 °C, nach 20 Min. 220 °C Ober-/Unterhitze', bakeMin: 50,
    steps: ['Saaten mit dem Quellwasser übergießen und mindestens 2 Stunden quellen lassen.', 'Starter, Wasser und Mehle mischen, Salz und Quellstück einarbeiten.', 'Während der Stockgare dreimal sanft dehnen und falten.', 'In eine Kastenform geben oder formen und gehen lassen.', BAKE_BREAD, 'Bei 220 °C weitere 30 Minuten backen.'],
    tips: 'Das Wasser im Quellstück ist in den Saaten gebunden und zählt hier nicht zur Hydration.',
  },
  {
    ...base, id: 'vollkorn-dinkelbrot', name: 'Volles Korn: Dinkel 100 %', category: 'Vollkornbrote', product: 'vollkornbrot', intro: 'Ausschließlich Vollkorn, am besten in der Kastenform.',
    ingredients: [fl(DV, 500, 'dinkel', true), water(380), st(100), salt(11)], ovenTemp: '240 °C, nach 15 Min. 200 °C Ober-/Unterhitze', bakeMin: 55,
    steps: ['Alles zu einem weichen Teig mischen und 10 Minuten quellen lassen, dann kurz nachmischen.', 'Während der Stockgare zweimal sanft falten.', 'In eine gefettete Kastenform geben.', 'Gehen lassen, bis der Teig etwa ein Drittel höher steht.', 'Bei 240 °C 15 Minuten anbacken, bei 200 °C 40 Minuten fertig backen.'],
  },
  {
    ...base, id: 'dinkelbroetchen', name: 'Dinkel-Frühstücksbrötchen', category: 'Brötchen', product: 'broetchen', pieces: 10, piece: 'Brötchen', intro: 'Abends vorbereiten, morgens frisch backen.',
    ingredients: [fl(D630, 450, 'dinkel'), fl(DV, 50, 'dinkel', true), water(290), st(100), salt(11), ing('Butter (weich)', 15, 'g', 'fat')], ovenTemp: '230 °C Ober-/Unterhitze mit Dampf', bakeMin: 20,
    steps: ['Starter, Wasser und Mehle mischen, Salz und Butter kurz einkneten.', 'Während der Stockgare zweimal dehnen und falten.', 'In 10 Stücke teilen, rund schleifen und aufs Blech setzen.', 'Gehen lassen oder abgedeckt über Nacht kühlen.', 'Einschneiden und bei 230 °C mit Dampf 18 bis 22 Minuten backen.'],
  },
  {
    ...base, id: 'baguette', name: 'Sauerteig-Baguette', category: 'Sauerteigbrote', product: 'baguette', pieces: 3, piece: 'Baguette', difficulty: 3, autolyseMin: 30, intro: 'Dünne Kruste und wilde Krume. Etwas für geübte Hände.',
    ingredients: [fl(W550, 500, 'weizen'), water(325), st(100), salt(11)], ovenTemp: '250 °C Ober-/Unterhitze mit Dampf', bakeMin: 24,
    steps: ['Mehl und Wasser mischen, 30 Minuten Autolyse.', 'Starter einarbeiten, nach 20 Minuten das Salz.', 'Dreimal dehnen und falten, Stockgare abwarten.', 'In drei Teile teilen, vorformen, 15 Minuten ruhen lassen, lang rollen.', 'In einem Leinentuch gehen lassen.', 'Schräg einschneiden und mit viel Dampf 22 bis 25 Minuten backen.'],
  },
  {
    ...base, id: 'ciabatta', name: 'Ciabatta', category: 'Sauerteigbrote', product: 'ciabatta', pieces: 3, piece: 'Ciabatta', difficulty: 3, intro: 'Sehr weicher Teig, wird gefaltet statt geformt.',
    ingredients: [fl(W550, 500, 'weizen'), water(375), st(100), ing('Olivenöl', 20, 'g', 'fat'), salt(11)], ovenTemp: '240 °C Ober-/Unterhitze mit Dampf', bakeMin: 25,
    steps: ['Starter, Wasser und Mehl mischen, dann Salz und Öl einarbeiten.', 'Viermal in der Schüssel dehnen und falten.', 'Nach der Stockgare auf eine gut bemehlte Fläche kippen, in drei Stücke teilen und nicht entgasen.', 'Kurz gehen lassen, vorsichtig aufs heiße Blech ziehen.', 'Bei 240 °C mit Dampf 22 bis 27 Minuten backen.'],
  },
  {
    ...base, id: 'sauerteigpizza', name: 'Sauerteigpizza', category: 'Pizza', product: 'pizza', pieces: 4, piece: 'Teigling', intro: 'Vier Teiglinge zu rund 250 g für den Haushaltsofen.',
    ingredients: [fl('Pizzamehl Tipo 00', 560, 'weizen'), water(335), st(85), salt(16)], ovenTemp: '250 °C oder höchste Stufe', bakeMin: 10,
    steps: ['Starter im Wasser lösen, Mehl einarbeiten, zuletzt das Salz.', 'Zweimal dehnen und falten.', 'Warm anspringen lassen, dann je nach Plan kalt führen.', 'Vier Teiglinge formen und abgedeckt entspannen lassen.', 'Von der Mitte nach außen ausziehen, belegen und so heiß wie möglich backen.'],
  },
  {
    ...base, id: 'dinkel-blechpizza', name: 'Dinkel-Blechpizza', category: 'Pizza', product: 'pizza', pieces: 1, piece: 'Blech', intro: 'Ein Familienblech mit Dinkelmehl.',
    ingredients: [fl(D630, 500, 'dinkel'), water(300), st(100), ing('Olivenöl', 15, 'g', 'fat'), salt(12)], ovenTemp: '225 °C Ober-/Unterhitze', bakeMin: 22,
    steps: ['Alle Zutaten sanft verkneten.', 'Zweimal dehnen und falten.', 'Auf ein geöltes Blech geben, mit den Fingern verteilen und nochmals gehen lassen.', 'Belegen und bei 225 °C 20 bis 25 Minuten backen.'],
  },
  {
    ...base, id: 'focaccia', name: 'Rosmarin-Focaccia', category: 'Focaccia', product: 'focaccia', pieces: 1, piece: 'Blech', difficulty: 1, intro: 'Weicher Teig, viel Olivenöl, wenig Arbeit.',
    ingredients: [fl(W550, 500, 'weizen'), water(375), st(100), ing('Olivenöl', 50, 'g', 'fat'), salt(11), ing('Rosmarin', 2, 'TL', 'other', { optional: true })], ovenTemp: '220 °C Ober-/Unterhitze', bakeMin: 25,
    steps: ['Starter, Wasser und Mehl mischen, Salz und 20 g Öl einarbeiten.', 'Dreimal dehnen und falten.', 'Restliches Öl aufs Blech geben, Teig darauf verteilen.', 'Gehen lassen, bis der Teig wackelt, mit den Fingern Mulden drücken.', 'Mit Rosmarin bestreuen und 22 bis 27 Minuten backen.'],
  },
  {
    ...base, id: 'zimtschnecken', name: 'Sauerteig-Zimtschnecken', category: 'Süßes Gebäck', product: 'suess', pieces: 12, piece: 'Schnecke', intro: 'Langsam gegangen und ohne Hefe.',
    ingredients: [fl(D630, 430, 'dinkel'), ing('Milch', 200, 'ml', 'liquid'), st(110), ing('Ei', 1, 'Stück', 'egg'), ing('Butter (weich)', 60, 'g', 'fat'), ing('Zucker', 50, 'g', 'sugar'), salt(6), ing('Butter für die Füllung', 60, 'g', 'fat'), ing('Zucker für die Füllung', 80, 'g', 'sugar'), ing('Zimt', 2, 'TL', 'other')], ovenTemp: '180 °C Ober-/Unterhitze', bakeMin: 25,
    steps: ['Milch, Starter, Ei, Mehl und Zucker mischen, Salz und Butter einkneten.', 'Einmal falten und gehen lassen. Süßer Teig braucht deutlich länger als Brotteig.', 'Ausrollen, mit Butter, Zucker und Zimt bestreichen, aufrollen und in 12 Scheiben schneiden.', 'In einer Form gehen lassen, bis sich die Schnecken berühren.', 'Bei 180 °C 23 bis 27 Minuten backen.'],
  },
  {
    ...base, id: 'rest-pancakes', discard: true, name: 'Schnelle Rest-Pancakes', category: 'Resteverwertung', product: 'pancakes', difficulty: 1, pieces: 6, piece: 'Pancake', intro: 'Mit Starter direkt aus dem Kühlschrank.',
    ingredients: [st(150, REST), fl(D630, 75, 'dinkel'), ing('Milch', 80, 'ml', 'liquid'), ing('Ei', 1, 'Stück', 'egg'), ing('Zucker', 15, 'g', 'sugar'), ing('Backpulver', 1, 'TL', 'other'), ing('Salz', 1, 'Prise', 'salt')], ovenTemp: 'Pfanne, mittlere Hitze', bakeMin: 15,
    steps: ['Alles glatt rühren und 10 Minuten ruhen lassen.', 'In etwas Fett von beiden Seiten vollständig durchbacken.'],
  },
  {
    ...base, id: 'rest-waffeln', discard: true, name: 'Sauerteig-Waffeln', category: 'Resteverwertung', product: 'pancakes', difficulty: 1, pieces: 6, piece: 'Waffel', intro: 'Außen knusprig, innen weich.',
    ingredients: [st(150, REST), fl(D630, 150, 'dinkel'), ing('Milch', 180, 'ml', 'liquid'), ing('Ei', 2, 'Stück', 'egg'), ing('Butter (geschmolzen)', 60, 'g', 'fat'), ing('Zucker', 40, 'g', 'sugar'), ing('Backpulver', 1, 'TL', 'other'), ing('Salz', 1, 'Prise', 'salt')], ovenTemp: 'Waffeleisen, mittlere bis hohe Stufe', bakeMin: 25,
    steps: ['Eier, Butter, Milch und Starter verquirlen.', 'Trockene Zutaten unterrühren, 10 Minuten ruhen lassen.', 'Im heißen Waffeleisen goldbraun backen.'],
  },
  {
    ...base, id: 'rest-cracker', discard: true, name: 'Kräuter-Cracker', category: 'Resteverwertung', product: 'pancakes', difficulty: 1, pieces: 2, piece: 'Blech', intro: 'Der einfachste Weg, viel Starter zu verbrauchen.',
    ingredients: [st(200, REST), fl(D630, 60, 'dinkel'), ing('Olivenöl', 40, 'g', 'fat'), salt(4), ing('Sesam', 20, 'g', 'seed'), ing('Getrocknete Kräuter', 2, 'TL', 'other')], ovenTemp: '170 °C Ober-/Unterhitze', bakeMin: 25,
    steps: ['Alles verkneten und 30 Minuten ruhen lassen.', 'Auf Backpapier sehr dünn ausrollen (etwa 2 mm) und in Quadrate schneiden.', 'Bei 170 °C 20 bis 25 Minuten backen, bis die Cracker trocken und goldgelb sind. Zu dunkles Bräunen vermeiden.'],
  },
  {
    ...base, id: 'rest-fladenbrot', discard: true, name: 'Pfannen-Fladenbrot', category: 'Resteverwertung', product: 'pancakes', difficulty: 1, pieces: 4, piece: 'Fladen', intro: 'Weiche Fladen ohne Ofen.',
    ingredients: [st(150, REST), fl(D630, 170, 'dinkel'), water(65), ing('Olivenöl', 10, 'g', 'fat'), salt(4)], ovenTemp: 'Pfanne, mittlere bis hohe Hitze', bakeMin: 15,
    steps: ['Zu einem weichen Teig verkneten und 30 Minuten ruhen lassen.', 'In vier Stücke teilen und dünn ausrollen.', 'In einer heißen Pfanne ohne Fett je Seite 2 bis 3 Minuten durchbacken.'],
  },
  {
    ...base, id: 'rest-kekse', discard: true, name: 'Schoko-Kekse', category: 'Resteverwertung', product: 'pancakes', difficulty: 1, pieces: 18, piece: 'Keks', intro: 'Leicht säuerlich, schön mürbe.',
    ingredients: [st(100, REST), fl(D630, 180, 'dinkel'), ing('Butter (weich)', 100, 'g', 'fat'), ing('Zucker', 90, 'g', 'sugar'), ing('Backpulver', 1, 'TL', 'other'), ing('Schokolade (gehackt)', 100, 'g', 'other'), ing('Salz', 1, 'Prise', 'salt')], ovenTemp: '175 °C Ober-/Unterhitze', bakeMin: 14,
    steps: ['Butter und Zucker cremig rühren, Starter unterrühren.', 'Mehl, Backpulver, Salz und Schokolade zugeben. 30 Minuten kühlen.', 'Häufchen aufs Blech setzen, leicht flach drücken und 13 bis 15 Minuten backen.'],
  },
  {
    ...base, id: 'rest-broetchen', discard: true, name: 'Rest-Brötchen mit Hefe', category: 'Resteverwertung', product: 'broetchen', difficulty: 1, pieces: 8, piece: 'Brötchen', intro: 'Hefe sorgt für den Trieb, der Starter für Geschmack.',
    ingredients: [st(150, REST), fl(W550, 350, 'weizen'), water(180), ing('Frischhefe', 7, 'g', 'yeast'), salt(8)], ovenTemp: '220 °C Ober-/Unterhitze mit Dampf', bakeMin: 20,
    steps: ['Alles 8 Minuten verkneten.', 'Etwa 90 Minuten gehen lassen, bis sich der Teig verdoppelt hat.', 'Acht Brötchen formen und 40 Minuten gehen lassen.', 'Bei 220 °C mit Dampf 18 bis 22 Minuten backen.'],
  },
  {
    ...base, id: 'rest-grissini', discard: true, name: 'Grissini', category: 'Resteverwertung', product: 'pancakes', difficulty: 1, pieces: 24, piece: 'Stange', intro: 'Knusprige Stangen zum Dippen.',
    ingredients: [st(150, REST), fl(W550, 200, 'weizen'), water(65), ing('Olivenöl', 25, 'g', 'fat'), salt(6)], ovenTemp: '190 °C Ober-/Unterhitze', bakeMin: 19,
    steps: ['Glatt verkneten und 60 Minuten ruhen lassen.', 'Dünn ausrollen, in schmale Streifen schneiden und verdrehen.', 'Bei 190 °C 17 bis 21 Minuten backen, bis die Stangen ganz trocken sind.'],
  },
]
