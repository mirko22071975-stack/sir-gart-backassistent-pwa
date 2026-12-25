/**
 * Gettext-Prinzip: der deutsche Text ist der Schlüssel. Fehlt eine Übersetzung, erscheint Deutsch.
 * Neue Sprache: Wörterbuch in DICTS ergänzen und `lang` in den Einstellungen anbieten.
 */
const DICTS: Record<string, Record<string, string>> = {}
let lang = 'de'
export const setLang = (l: string) => { lang = l }
export const t = (s: string): string => DICTS[lang]?.[s] ?? s
