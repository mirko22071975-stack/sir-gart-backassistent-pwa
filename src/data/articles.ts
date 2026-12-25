import type { Article } from '../lib/types'

const S = {
  ribet: { title: 'Ribet et al. (2023): Nutritional benefits of sourdoughs: A systematic review. Advances in Nutrition', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10103004/' },
  glyc: { title: 'Consumption of sourdough bread and changes in the glycemic control and satiety: A systematic review. Critical Reviews in Food Science and Nutrition', url: 'https://pubmed.ncbi.nlm.nih.gov/35943419/' },
  stam: { title: 'Stamataki et al. (2017): Bread making technology influences postprandial glucose response: a review of the clinical evidence. British Journal of Nutrition', url: 'https://agris.fao.org/search/ru/records/65df3eb00f3e94b9e5d680e6' },
  lopez: { title: 'Prolonged fermentation of whole wheat sourdough reduces phytate level and increases soluble magnesium (2001)', url: 'https://agris.fao.org/search/en/records/65df60230f3e94b9e5d7d4be' },
  foods: { title: 'Exploring the Nutritional Impact of Sourdough Fermentation: Its Mechanisms and Functional Potential. Foods (2024)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11172170/' },
  ibs: { title: 'Pilot Study: Comparison of Sourdough Wheat Bread and Yeast-Fermented Wheat Bread in Individuals with Wheat Sensitivity and Irritable Bowel Syndrome. Nutrients (2017)', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5707687/' },
  spelt: { title: 'No Difference in Tolerance between Wheat and Spelt Bread in Patients with Suspected Non-Celiac Wheat Sensitivity (2022)', url: 'https://pubmed.ncbi.nlm.nih.gov/35889757/' },
  dge: { title: 'Deutsche Gesellschaft für Ernährung: FAQ Ballaststoffe', url: 'https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Ballaststoffe-2021.pdf' },
  reyn: { title: 'Reynolds et al. (2019): Carbohydrate quality and human health: a series of systematic reviews and meta-analyses. The Lancet', url: 'https://pubmed.ncbi.nlm.nih.gov/30638909/' },
  bfrg: { title: 'Bundesinstitut für Risikobewertung: Gluten und glutenhaltige Getreide', url: 'https://www.bfr.bund.de/mitteilung/gluten-und-glutenhaltige-getreide-vorkommen-und-gesundheitliche-relevanz/' },
  bfrm: { title: 'Bundesinstitut für Risikobewertung: Escherichia coli in Mehl und Teig', url: 'https://www.bfr.bund.de/fragen-und-antworten/thema/escherichia-coli-in-mehl-und-teig-was-ist-wichtig-fuer-einen-genuss-ohne-reue' },
  bfrs: { title: 'Bundesinstitut für Risikobewertung: Schimmelpilze in Lebensmitteln', url: 'https://www.bfr.bund.de/fragen-und-antworten/thema/schimmelpilze-in-lebensmitteln-gesundheitliche-risiken-und-wie-sie-sich-vermeiden-lassen/' },
}
export const HEALTH = 'Ernährung und Gesundheit'
const a = (id: string, topic: string, title: string, summary: string, body: string, sources: Article['sources'] = []): Article =>
  ({ id, topic, title, summary, body, sources, health: topic === HEALTH, reviewed: topic !== HEALTH })

const G = 'Sauerteig-Grundlagen', M = 'Mehlkunde'
export const TOPICS = [G, M, HEALTH, 'Sicherheit']

export const ARTICLES: Article[] = [
  a('was-ist-sauerteig', G, 'Was ist Sauerteig?', 'Mehl, Wasser und eine Lebensgemeinschaft aus Hefen und Milchsäurebakterien.', `Ein Sauerteigstarter ist eine lebendige Kultur aus Mehl und Wasser. Darin leben wilde Hefen und Milchsäurebakterien, die natürlicherweise vor allem aus dem Mehl stammen.

Die Hefen bilden Gas und lockern den Teig. Die Milchsäurebakterien bilden Säuren, die für Aroma sorgen und das Brot länger frisch halten.

## Warum füttern?
Mit jeder Fütterung bekommt die Kultur frische Nährstoffe. Ein Teil wird entnommen, der Rest mit neuem Mehl und Wasser gemischt. Ohne Nachschub wird der Starter sauer und träge.

## Wie alt muss er sein?
Das Alter allein sagt wenig. Entscheidend ist, ob er nach dem Füttern verlässlich aufgeht.`),
  a('fermentation', G, 'Wie funktioniert Fermentation?', 'Hefen lockern, Bakterien säuern. Temperatur und Zeit bestimmen das Tempo.', `Enzyme im Mehl zerlegen einen Teil der Stärke in Zucker. Hefen verwandeln Zucker in Kohlendioxid und Alkohol. Milchsäurebakterien bilden vor allem Milchsäure und Essigsäure.

## Temperatur
Wärme beschleunigt die Gärung. Als Faustregel verdoppelt sich das Tempo grob bei 8 °C mehr. Mit dieser Annahme rechnet auch der Backplaner.

- Eher warm (26 bis 28 °C): schneller, milder
- Eher kühl (unter 22 °C): langsamer, tendenziell kräftiger

## Warum Zeiten nur Schätzungen sind
Mehl, Starter, Teigtemperatur und Salz wirken zusammen. Deshalb gilt: Teig beobachten, nicht nur die Uhr.`),
  a('hydration', G, 'Was bedeutet Hydration?', 'Das Verhältnis von Wasser zu Mehl, und zwar inklusive Starter.', `Hydration ist die gesamte Wassermenge geteilt durch die gesamte Mehlmenge, in Prozent.

## Der Starter zählt mit
Ein Starter mit 100 % Hydration besteht je zur Hälfte aus Mehl und Wasser. Beispiel Sir Gärts Dinkel-Sauerteigbrot:

- Mehl: 500 g + 57,5 g aus dem Starter = 557,5 g
- Wasser: 325 g + 57,5 g aus dem Starter = 382,5 g
- Hydration: 382,5 ÷ 557,5 = rund 69 %

Ohne Starter gerechnet käme man auf 65 %. Das ist ein spürbarer Unterschied.

## Orientierung
- Dinkel hell: etwa 60 bis 70 %
- Weizen: etwa 65 bis 78 %
- Vollkorn: etwa 70 bis 85 %
- Reiner Roggen: etwa 75 bis 90 %`),
  a('autolyse', G, 'Was ist Autolyse?', 'Mehl und Wasser dürfen vorab ruhen, das macht den Teig dehnbarer.', `Bei der Autolyse werden nur Mehl und Wasser gemischt und 20 bis 60 Minuten stehen gelassen. Starter und Salz kommen erst danach dazu.

Das Mehl quillt vollständig, und das Klebergerüst beginnt sich ohne Kneten zu bilden. Der Teig lässt sich danach leichter dehnen.

## Wann lohnt es sich?
Vor allem bei Weizenbroten mit offener Krume. Bei Dinkel reicht oft eine kurze Quellzeit, bei reinem Roggen bringt Autolyse wenig.`),
  a('stockgare-stueckgare', G, 'Stockgare und Stückgare', 'Erst reift der ganze Teig, dann der geformte Teigling.', `## Stockgare
Der Teig reift am Stück in der Schüssel. Hier entstehen Gas, Aroma und Struktur. In dieser Phase wird auch gedehnt und gefaltet.

## Stückgare
Nach dem Formen geht der Teigling noch einmal auf. Das dauert kürzer und entscheidet über den Ofentrieb.

## Im Kühlschrank
Die Stückgare lässt sich bei 4 bis 6 °C verlangsamen. Das schafft Freiraum im Tagesablauf. Der Teig reift anfangs noch weiter, bis er durchgekühlt ist.`),
  a('untergare-uebergare', G, 'Untergare und Übergare', 'Mit der Fingerprobe erkennst du, wo dein Teig steht.', `## Fingerprobe
Einen bemehlten Finger etwa einen Zentimeter tief eindrücken.

- Springt sofort zurück: noch zu früh
- Kommt langsam und nicht ganz zurück: guter Zeitpunkt
- Bleibt stehen oder der Teig sackt ein: zu spät, sofort backen

## Im fertigen Brot
Untergare zeigt sich oft durch dichte Krume mit einzelnen großen Löchern und wilde Risse. Bei Übergare bleibt das Brot flach, die Kruste blass und die Krume eher feinporig.

Bei kaltem Teig aus dem Kühlschrank ist die Fingerprobe weniger zuverlässig.`),
  a('dehnen-falten', G, 'Dehnen und Falten', 'Sanfte Alternative zum Kneten, ideal für weiche Teige.', `Mit nassen Händen eine Seite des Teigs greifen, hochziehen und zur Mitte legen. Schüssel drehen und viermal wiederholen. Das ist ein Durchgang.

Meist reichen zwei bis vier Durchgänge im Abstand von 30 Minuten in der ersten Hälfte der Stockgare.

Bei Dinkel lieber weniger und sanfter. Reiner Roggenteig wird nicht gefaltet, weil er kein dehnbares Klebergerüst bildet.`),
  a('dinkel', M, 'Dinkel', 'Nussig und dehnbar, aber empfindlicher als Weizen.', `Dinkel ist eine Weizenart. Sein Kleber ist dehnbar, aber weniger elastisch. Dinkelteige werden deshalb leichter überknetet und laufen schneller breit.

- Kurz und langsam kneten
- Wasser eher vorsichtig dosieren
- Gare etwas früher prüfen als bei Weizen

Gängige Typen in Deutschland sind 630, 812 und 1050 sowie Vollkorn. Dinkel enthält Gluten und ist bei Zöliakie nicht geeignet.`, [S.bfrg]),
  a('dinkelvollkorn', M, 'Dinkelvollkorn', 'Aromatisch und durstig, mit kurzer Geduld bei der Gare.', `Dinkelvollkornmehl enthält das ganze Dinkelkorn mit Schale und Keimling. Es schmeckt kräftig nussig und liefert mehr Ballaststoffe als helles Dinkelmehl.

## Im Teig
- Es bindet mehr Wasser: oft 70 bis 80 % Hydration, bei hellem Dinkel eher 60 bis 70 %
- Es quillt langsam: 10 bis 30 Minuten Ruhe nach dem Mischen helfen
- Es gärt meist schneller: Gare früher prüfen
- Die Krume wird dichter: Eine Kastenform gibt Halt

## Helles Dinkelmehl ersetzen
Beginne mit 20 bis 30 % Dinkelvollkorn. Gib pro 100 g ausgetauschtem Mehl etwa 5 bis 10 g Wasser zusätzlich dazu und beobachte den Teig. Das sind Richtwerte, jedes Mehl verhält sich etwas anders.

## Im Starter
Auch ein Starter lässt sich damit füttern. Er wird oft lebhafter und reift schneller. Beim Wechsel das neue Mehl über einige Fütterungen einschleichen.

Dinkelvollkorn enthält Gluten und ist bei Zöliakie nicht geeignet.`, [S.bfrg]),
  a('weizen', M, 'Weizen', 'Der Allrounder mit starkem Klebergerüst.', `Weizen bildet ein kräftiges, elastisches Klebergerüst. Damit gelingen offene Krumen und hohe Brote.

- Type 405: feines Gebäck
- Type 550: Brötchen, helle Brote, Pizza
- Type 812 und 1050: kräftigere Brote

Wichtig für lange Führung ist ein höherer Eiweißgehalt. Er steht in der Nährwerttabelle, für lange Kühlschrankgare sind etwa 12 g pro 100 g oder mehr hilfreich.`),
  a('roggen', M, 'Roggen', 'Kräftig, saftig und auf Säure angewiesen.', `Roggenteig wird nicht vom Kleber getragen, sondern vor allem von Schleimstoffen und Stärke. Er bleibt klebrig und wird nur gemischt, nicht ausgeknetet.

Bei hohem Roggenanteil hilft Säuerung, weil sie stärkeabbauende Enzyme bremst. Sonst droht eine klitschige Krume.

Gängige Typen sind 815, 997, 1150 und 1370 sowie Vollkorn. Roggenmehl ist auch ein sehr guter Start für einen neuen Sauerteig.`),
  a('vollkorn', M, 'Vollkorn', 'Das ganze Korn mit Schale und Keimling.', `Vollkornmehl enthält alle Bestandteile des Korns und trägt deshalb keine Typenzahl. Es bindet mehr Wasser und gärt meist schneller.

- Mehr Wasser und etwas Quellzeit einplanen
- Gare früher prüfen
- Für den Einstieg 20 bis 30 % Vollkorn untermischen

Vollkorn kann fein oder grob gemahlen sein. Dunkle Farbe allein ist kein Beweis für Vollkorn.`),
  a('hartweizen', M, 'Hartweizen', 'Goldgelb und eiweißreich, bekannt aus Pasta.', `Hartweizen enthält viel Eiweiß, sein Kleber ist aber eher fest und wenig elastisch. Fein gemahlen heißt er Semola rimacinata.

Ein Anteil von 10 bis 30 % gibt Brot und Pizza Farbe, Biss und eine knusprige Kruste. Grober Grieß eignet sich gut zum Bestreuen der Arbeitsfläche.`),
  a('pizzamehl', M, 'Italienisches Pizzamehl', 'Tipo 00 beschreibt den Ausmahlgrad, nicht die Stärke.', `Die italienische Bezeichnung Tipo 00 steht für helles Mehl mit wenig Schalenanteil. Sie sagt nichts darüber aus, wie stark der Kleber ist.

Dafür gibt es den W-Wert, der auf manchen Packungen steht:

- W 180 bis 220: kurze Führung
- W 240 bis 280: etwa 24 Stunden
- ab W 300: lange Führung von 48 Stunden und mehr

Die Werte sind Orientierung. Für den Haushaltsofen funktioniert auch Weizenmehl Type 550 gut.`),
  a('mehltypen', M, 'Was die Mehltype verrät', 'Die Zahl steht für Mineralstoffe, nicht für Feinheit.', `Die Typenzahl gibt an, wie viele Milligramm Mineralstoffe in 100 g Mehl (Trockenmasse) enthalten sind. Je höher die Zahl, desto mehr Randschichten sind enthalten.

Für Weizen, Dinkel und Roggen sind die Typen in Deutschland in der Norm DIN 10355 festgelegt.

- Niedrige Type: heller, milder, nimmt weniger Wasser auf
- Hohe Type: dunkler, kräftiger, nimmt mehr Wasser auf

In Österreich, der Schweiz und Italien gelten andere Bezeichnungen.`, [{ title: 'Bayerisches Landesamt für Gesundheit und Lebensmittelsicherheit: Getreideprodukte', url: 'https://www.lgl.bayern.de/lebensmittel/warengruppen/wc_16_getreideprodukte/index.htm' }]),
  a('ballaststoffe', HEALTH, 'Ballaststoffe', 'Mindestens 30 g am Tag empfiehlt die DGE. Vollkorn hilft dabei.', `Ballaststoffe sind weitgehend unverdauliche Pflanzenbestandteile. Die Deutsche Gesellschaft für Ernährung nennt für Erwachsene einen Richtwert von mindestens 30 g am Tag. Viele Menschen liegen darunter.

## Gut belegt
In großen Übersichtsarbeiten war eine höhere Ballaststoffzufuhr mit einem geringeren Risiko für mehrere chronische Krankheiten verbunden. Ein großer Teil der Daten stammt aus Beobachtungsstudien. Sie zeigen Zusammenhänge, beweisen aber für sich genommen keine Ursache.

## Praktisch
Eine Scheibe Vollkornbrot (50 g) liefert etwa 4 g Ballaststoffe. Entscheidend ist das Mehl, nicht der Sauerteig: Helles Sauerteigbrot bleibt ballaststoffärmer als Vollkornbrot. Menge langsam steigern und ausreichend trinken.`, [S.dge, S.reyn]),
  a('fermentation-gesundheit', HEALTH, 'Fermentation und Gesundheit', 'Interessante Ansätze, aber kein klares Gesamtbild.', `Bei der Fermentation verändern sich Säuregehalt, Aromen und einige Inhaltsstoffe.

## Was wir wissen
Eine systematische Übersichtsarbeit zu klinischen Studien kommt zu dem Schluss, dass sich derzeit kein eindeutiger gesundheitlicher Nutzen von Sauerteigbrot insgesamt ableiten lässt. Einzelne Kulturen und Verfahren zeigten Vorteile, die sich nicht einfach übertragen lassen.

## Häufiges Missverständnis
Beim Backen werden die Mikroorganismen durch die Hitze weitgehend abgetötet. Gebackenes Sauerteigbrot ist deshalb nicht mit Lebensmitteln gleichzusetzen, die lebende Kulturen enthalten.`, [S.ribet, S.foods]),
  a('staerke', HEALTH, 'Stärke und Kohlenhydrate', 'Auf die Qualität kommt es an.', `Brot besteht zu einem großen Teil aus Stärke. Der Körper zerlegt sie in Glukose und nutzt sie als Energiequelle.

Während der Gärung verbrauchen Hefen und Bakterien nur einen kleinen Teil der Kohlenhydrate. Sauerteigbrot ist also kein kohlenhydratarmes Lebensmittel.

## Resistente Stärke
Beim Abkühlen wird ein Teil der Stärke schwerer verdaulich. Der Effekt ist bei Brot eher klein.

## Einordnung
Übersichtsarbeiten sprechen dafür, vor allem auf Vollkorn und Ballaststoffe zu achten.`, [S.reyn]),
  a('vollkornprodukte', HEALTH, 'Vollkornprodukte', 'Mehr Ballaststoffe, Mineralstoffe und Sättigung.', `Im vollen Korn bleiben Randschichten und Keimling erhalten. Dort stecken die meisten Ballaststoffe, Mineralstoffe und B-Vitamine.

In Meta-Analysen war ein höherer Vollkornverzehr mit einem niedrigeren Risiko für Herz-Kreislauf-Erkrankungen, Typ-2-Diabetes und Darmkrebs verbunden. Die Autorinnen und Autoren bewerteten die Sicherheit dieser Belege als niedrig bis mittel.

## Verträglichkeit
Wer Vollkorn nicht gewohnt ist, startet am besten mit kleinen Mengen und fein gemahlenem Mehl. Bei Beschwerden ist eine individuelle Beratung sinnvoll.`, [S.reyn, S.dge]),
  a('mineralstoffe', HEALTH, 'Mineralstoffe', 'Enthalten ist nicht gleich aufgenommen.', `Getreide liefert unter anderem Magnesium, Eisen, Zink und Phosphor, Vollkorn deutlich mehr als helles Mehl.

Wie viel davon der Körper aufnimmt, hängt von weiteren Faktoren ab, zum Beispiel von Phytinsäure und der übrigen Mahlzeit. Vitamin-C-reiche Lebensmittel verbessern die Aufnahme von pflanzlichem Eisen.

## Wichtig
Ein Mangel lässt sich nur ärztlich feststellen. Brot, auch Sauerteigbrot, ersetzt keine Behandlung eines nachgewiesenen Mangels.`, [S.foods]),
  a('phytinsaeure', HEALTH, 'Phytinsäure', 'Sauerteig baut sie ab. Was das im Alltag bringt, ist weniger klar.', `Phytinsäure steckt vor allem in den Randschichten des Korns. Sie bindet Mineralstoffe wie Eisen und Zink und kann deren Aufnahme verringern.

## Laborbefunde
In einer Untersuchung mit Weizenvollkornbrot sank der Phytatgehalt mit Sauerteig um etwa 62 %, mit Hefe um etwa 38 %. Das saure Milieu unterstützt das Enzym Phytase.

## Offene Frage
Weniger Phytat bedeutet nicht automatisch eine bessere Mineralstoffversorgung. Viele Ergebnisse stammen aus Labor- oder Tierversuchen, aussagekräftige Langzeitstudien am Menschen fehlen.`, [S.lopez, S.foods]),
  a('verdauung', HEALTH, 'Sauerteig und Verdauung', 'Manche vertragen es besser. Studien zeigen kein einheitliches Bild.', `Sauerteigführung kann bestimmte vergärbare Kohlenhydrate (FODMAP) und einige Weizeneiweiße verringern.

## Was Studien zeigen
In einer kleinen, doppelt verblindeten Pilotstudie mit Reizdarm-Betroffenen wurde Weizen-Sauerteigbrot nicht besser vertragen als Hefebrot, obwohl es weniger dieser Stoffe enthielt. Auch zwischen Weizen- und Dinkelbrot fand eine Studie bei vermuteter Weizensensitivität keinen Unterschied.

## Zöliakie
Dinkel, Weizen und Roggen enthalten Gluten. Selbst gebackenes Sauerteigbrot daraus ist **nicht glutenfrei** und bei Zöliakie nicht geeignet.

Anhaltende Beschwerden bitte ärztlich abklären lassen, möglichst bevor Gluten weggelassen wird. Sonst kann die Zöliakie-Diagnostik verfälscht werden.`, [S.ibs, S.spelt, S.bfrg]),
  a('blutzucker', HEALTH, 'Sauerteig und Blutzuckerreaktion', 'Hinweise auf einen flacheren Anstieg, aber große Unterschiede zwischen Studien.', `Eine Auswertung von 18 Studien fand nach Sauerteigbrot im Mittel einen geringeren Blutzuckeranstieg nach 60 Minuten als nach industriell hergestelltem Brot oder Glukose.

## Einschränkungen
Eine weitere systematische Übersichtsarbeit sieht noch keinen klaren Konsens. Mehlsorte, Vollkornanteil, Portionsgröße und Herstellung unterscheiden sich stark. Kurzfristige Messungen sagen zudem wenig über langfristige Gesundheit aus.

## Für Menschen mit Diabetes
Auch Sauerteigbrot enthält Kohlenhydrate und muss entsprechend berücksichtigt werden. Änderungen an Ernährung oder Medikation bitte mit dem Behandlungsteam besprechen.`, [S.glyc, S.ribet, S.stam]),
  a('sicherheit', 'Sicherheit', 'Wann der Starter in den Müll gehört', 'Schimmel und rosa Verfärbungen sind ein klares Aus.', `## Sofort entsorgen
- Pelziger oder farbiger Belag (grün, schwarz, weiß-pelzig)
- Rosa, rote oder orange Streifen und Flecken
- Fauliger Geruch

Nicht abschöpfen, nicht retten: Schimmel kann unsichtbar tiefer reichen, und Schimmelpilzgifte werden beim Backen nicht zuverlässig zerstört. Glas heiß reinigen und mit einer Sicherung oder neu beginnen.

## Meist harmlos
Graue Flüssigkeit und ein stechend saurer Geruch zeigen oft nur Hunger. Im Zweifel gilt trotzdem: wegwerfen.

## Rohes Mehl
Mehl ist nicht keimfrei. Rohen Teig nicht probieren, besonders nicht mit Kindern, in der Schwangerschaft oder bei geschwächtem Immunsystem. Hände und Arbeitsflächen nach dem Backen reinigen.

Ein Foto reicht nie aus, um die Sicherheit eines Lebensmittels zu beurteilen.`, [S.bfrs, S.bfrm]),
]
