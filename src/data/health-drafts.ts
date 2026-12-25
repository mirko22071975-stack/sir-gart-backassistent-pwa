import { HEALTH, S, a } from './articles'
import type { Article } from '../lib/types'

/**
 * Gesundheitsartikel, deren fachliche Endprüfung noch aussteht. Sie sind nicht Teil der gebauten App.
 * Zum Lesen lokal mit `VITE_DRAFTS=1 npm run dev` starten.
 * Nach der Prüfung: Artikel nach articles.ts verschieben und dort als `{ ...a(…), reviewed: true }` eintragen.
 */
export const HEALTH_DRAFTS: Article[] = [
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
]
