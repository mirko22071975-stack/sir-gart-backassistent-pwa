# Benachrichtigungen: was geht und was nicht

Timer speichern ihre Zielzeit. Nach dem Schließen, Neustart oder Offline-Betrieb stimmt die Restzeit deshalb immer. Ob das Telefon klingelt, ist eine andere Frage:

| Situation | Android (Chrome) | iPhone/iPad |
|---|---|---|
| App offen im Vordergrund | Ton, Hinweis, Vibration | Ton, Hinweis, keine Vibration |
| App im Hintergrund | unzuverlässig, das System friert sie nach kurzer Zeit ein | in der Regel nicht |
| App geschlossen | nicht möglich ohne Server | nicht möglich ohne Server |
| Kalenderexport (.ics) | zuverlässig über den Kalender | zuverlässig über den Kalender |

## Hintergründe

- Eine Schnittstelle, mit der Web-Apps Benachrichtigungen ohne Server vorplanen können, ist nie allgemein verfügbar geworden ([Chrome: Notification Triggers](https://developer.chrome.com/docs/web-platform/notification-triggers)).
- Echte Push-Nachrichten brauchen einen Server, der sie zur richtigen Zeit verschickt. Auf iPhone und iPad funktioniert das ab Version 16.4 und nur, wenn die App zum Home-Bildschirm hinzugefügt wurde ([WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)).
- Ton ist erst nach der ersten Berührung der Seite erlaubt, auf dem iPhone zusätzlich abhängig vom Stummschalter.

## Nächster Ausbauschritt

1. **Web-Push:** Server speichert Push-Abo und Zielzeiten. Der Empfang ist in `sw.template.js` vorbereitet, das Abonnieren und der Server fehlen noch.
2. **Store-App:** Mit Capacitor lassen sich lokale Benachrichtigungen planen, die auch bei geschlossener App auslösen. Das ist für einen Backtimer der verlässlichste Weg.
