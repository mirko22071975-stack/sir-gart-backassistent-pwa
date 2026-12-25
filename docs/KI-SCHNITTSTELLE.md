# KI-Backanalyse: vorbereiteter Anschluss

Status: nicht verbunden. Die regelbasierte Problemhilfe arbeitet ohne KI.

Die App spricht ausschließlich mit einem eigenen Server. **Ein API-Schlüssel darf nie in die App**, weil dort jeder ihn auslesen kann. Aktiviert wird der Anschluss beim Bauen mit `VITE_AI_ENDPOINT=https://…/analyse`. Vertrag und Aufruf stehen in `src/lib/ai.ts`.

**Anfrage:** `POST`, `multipart/form-data` mit `question` (Text), `photo` (JPEG, optional), `context` (JSON mit Rezept und Tagebucheintrag).

**Antwort:** JSON mit `summary`, `causes[]` (`title`, `why`, `suggestion`, `confidence`: niedrig oder mittel) und `disclaimer`. Status 429 bedeutet: Kontingent aufgebraucht.

## Pflichten des Servers

- Anmeldung und Tarif prüfen, Nutzung je Konto begrenzen
- Bildgröße und Dateityp prüfen, Metadaten entfernen, Bild nach der Analyse löschen
- Antwortformat erzwingen, Einschätzung nie als sichere Diagnose formulieren
- Fragen zur Essbarkeit oder zu Schimmel nicht anhand des Fotos beantworten, sondern auf Entsorgen im Zweifel verweisen
- Einwilligung vor dem ersten Hochladen, Auftragsverarbeitung mit dem KI-Anbieter
