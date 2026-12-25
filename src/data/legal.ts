/**
 * Angaben des Betreibers für Impressum und Datenschutzerklärung. Alles hier ist öffentlich sichtbar.
 * Beide Seiten erscheinen online erst, wenn Straße, Ort und E-Mail eingetragen sind.
 * Entwurf ansehen: `VITE_DRAFTS=1 npm run dev`
 */
export const OPERATOR = { name: 'Mirko Niederprüm', street: 'Knüllstraße 22a', city: '37671 Höxter', email: 'gesundmitmirko@gmx.de', phone: '' }
export const LEGAL_DATE = 'Dezember 2026'
const complete = (o: typeof OPERATOR) => !!(o.name && o.street && o.city && o.email)
export const LEGAL_READY = complete(OPERATOR)
export const SHOW_LEGAL = LEGAL_READY || !!import.meta.env.VITE_DRAFTS
