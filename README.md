# Sir Gärt

Digitaler Sauerteig- und Backassistent als installierbare Web-App (PWA). React, TypeScript, Vite. Alle Daten bleiben im Browser des Nutzers.

## Starten

```bash
npm install
npm run dev        # Entwicklung
npm run build      # fertige App in dist/
npm run preview    # dist/ lokal ansehen
npm test           # Rechen- und Planungslogik
npm run e2e        # Abläufe im echten Browser (vorher bauen, braucht Playwright)
```

Jeder Push auf `main` testet und baut die App und stellt sie über GitHub Pages online: https://mirko22071975-stack.github.io/sir-gart-backassistent-pwa/. Dafür muss einmalig unter *Settings > Pages > Source* „GitHub Actions“ gewählt sein.

`dist/` ist eine reine Dateisammlung und läuft auf jedem Webspace mit HTTPS, auch in einem Unterordner. HTTPS ist Pflicht für Installation, Offline-Betrieb und Benachrichtigungen. `sw.js` und `index.html` sollte der Server nicht lange zwischenspeichern.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/lib` | Rechenlogik ohne Oberfläche: Fütterung, Bäckerprozente, Backplaner, Timer, Kalender, Problemhilfe |
| `src/data` | Rezepte, Wissensartikel, Kurse, Sprüche von Sir Gärt |
| `src/pages`, `src/ui` | Oberfläche |
| `src/store.ts` | Datenhaltung (localStorage), Fotos in IndexedDB (`src/lib/photos.ts`) |
| `src/data/legal.ts` | Anschrift und Kontakt für Impressum und Datenschutzerklärung. Beide Seiten erscheinen erst, wenn die Angaben vollständig sind |
| `public/content.json` | Zusätzliche Rezepte und Artikel des Betreibers |
| `docs` | Benachrichtigungen, KI-Schnittstelle, Fahrplan |

## Inhalte ergänzen, ohne zu programmieren

Im Betreiberbereich Artikel schreiben, eigene Rezepte im Rezeptbuch anlegen, dann „content.json speichern“ und die Datei auf dem Webserver ersetzen.

## Wie der Backplaner schätzt

Diese Annahmen sind Faustregeln und stehen in `src/lib/planner.ts` und `src/lib/feeding.ts`:

- 8 °C wärmer bedeutet doppelt so schnelle Gärung, Bezugspunkt 24 °C.
- Mehr Starter verkürzt die Gare, halbierter Anteil verlängert sie um etwa 37 %.
- Dinkel, Roggen und Vollkorn gären schneller als heller Weizen.
- Aus Fütterungsverhältnis, Kühlschrankzeit und Puffer wird die Variante gewählt, die Sperrzeiten am besten meidet.

Die Werte sollten in der Pilotphase mit echten Backergebnissen abgeglichen werden.

## Weitere Sprachen

`src/lib/i18n.ts` nutzt den deutschen Text als Schlüssel. Titel, Schaltflächen und Feldnamen laufen bereits darüber. Freie Texte in den Seiten sowie Rezepte und Artikel müssen für eine Übersetzung noch ergänzt werden.
