# Fahrplan

## Enthalten
Starter, Fütterung, Kurs, Backplaner, Projekte, Timer, Kalenderexport, Rechner, Pizza, Rezeptbuch, Tagebuch mit Vergleich, Problemhilfe, Wissen, Reste, Vorrat, Einkauf, Kosten, Reaktivierung, Wochenplan, Sicherung, Betreiberbereich ohne Login.

## Nur vorbereitet
- **KI-Analyse:** Vertrag und Oberfläche, kein Server
- **Tarife:** Freigaben in `src/lib/plans.ts`, `PILOT = true` schaltet alles frei. Vor dem Umstellen müssen die Seiten `can(...)` abfragen und der Server den Tarif prüfen.
- **Shop und Community:** nur Ausblick, keine Bestellung, keine Beiträge

## Phase 2: Konten
Server mit Anmeldung, Cloud-Synchronisation, geschützter Betreiberbereich, Web-Push. Erst damit ist der Betreiberbereich wirklich geschützt.

## Phase 3: Stores und Bezahlung
Verpackung mit Capacitor. Abos für digitale Inhalte über die Bezahlsysteme der Stores, im Web zum Beispiel über einen Zahlungsdienst.

## Phase 4: Community
Meldefunktion, Moderation, Sperren, Ratenbegrenzung gegen Spam, Einwilligungen, Löschkonzept.

## Vor der Veröffentlichung zu klären
- Impressum, Datenschutzerklärung, Barrierefreiheit und Verbraucherrecht
- Endprüfung der acht Gesundheitsartikel. Bis dahin liegen sie in `src/data/health-drafts.ts` und fehlen in der gebauten App
- Probebacken der als „noch nicht praktisch erprobt“ gekennzeichneten Rezepte
- Eigene Fotos: In jedem Rezept hinterlegbar, bis dahin zeigt die App Illustrationen
- Vor dem Verkauf von getrocknetem Starter: Registrierung als Lebensmittelunternehmen, Hygiene, Kennzeichnung inklusive Allergen Gluten, Verpackungsrecht
