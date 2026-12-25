import type { ReactNode } from 'react'
import { LEGAL_DATE, LEGAL_READY, OPERATOR as O } from '../data/legal'
import { Note, Page } from '../ui/kit'

const Draft = () => LEGAL_READY ? null : <Note tone="warn">Entwurf: Es fehlen noch Angaben des Betreibers. Diese Seite ist nicht online.</Note>
const Ext = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
const Address = () => <p>{O.name}<br />{O.street || '[Straße und Hausnummer]'}<br />{O.city || '[Postleitzahl und Ort]'}</p>
const Contact = () => <p>E-Mail: {O.email ? <a href={`mailto:${O.email}`}>{O.email}</a> : '[E-Mail-Adresse]'}{O.phone && <><br />Telefon: <a href={`tel:${O.phone.replace(/[^+\d]/g, '')}`}>{O.phone}</a></>}</p>

export const Imprint = () => <Page title="Impressum" back="ueber" lead="Wer für Sir Gärt verantwortlich ist."><Draft /><article className="read">
  <h2>Angaben gemäß § 5 DDG</h2><Address />
  <h2>Kontakt</h2><Contact />
  <h2>Verantwortlich für die Inhalte nach § 18 Abs. 2 MStV</h2><Address />
  <h2>Hinweis zu den Inhalten</h2><p>Die Inhalte dienen der allgemeinen Information. Sie ersetzen keine ärztliche Behandlung und keine individuelle Ernährungsberatung.</p>
</article></Page>

export const Privacy = () => <Page title="Datenschutzerklärung" back="ueber" lead="Kurz gesagt: Deine Einträge bleiben auf deinem Gerät. Nur beim Laden der App fallen technische Daten beim Hoster an."><Draft /><article className="read">
  <h2>Verantwortlich</h2><Address /><Contact />
  <h2>Aufruf der App (Hosting)</h2>
  <p>Die App liegt bei GitHub Pages, einem Dienst der GitHub, Inc., USA. In Europa ist die GitHub B.V., Niederlande, Ansprechpartnerin. Beim Laden der App erhält GitHub technisch notwendige Daten, insbesondere deine IP-Adresse. GitHub protokolliert und speichert sie nach eigenen Angaben aus Sicherheitsgründen. Wir haben auf diese Protokolle keinen Zugriff.</p>
  <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist, die App sicher und zuverlässig bereitzustellen.</p>
  <p>Dabei können Daten in die USA übertragen werden. GitHub gibt an, nach dem EU-US Data Privacy Framework zertifiziert zu sein, und stützt weitere Übermittlungen in der Regel auf Standardvertragsklauseln der EU-Kommission. Wie lange GitHub Daten speichert, legt GitHub fest. Einzelheiten stehen in der <Ext href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</Ext>.</p>
  <h2>Deine Einträge in der App</h2>
  <p>Starter, Fütterungen, Rezepte, Tagebuch, Fotos, Vorrat und Einstellungen speichert die App nur im Browser auf deinem Gerät (localStorage und IndexedDB). Außerdem legt sie ihre eigenen Programmdateien dort ab, damit sie ohne Internet startet. Wir erhalten diese Daten nicht und können sie nicht einsehen.</p>
  <p>Diese Speicherung ist nötig, damit die App so funktioniert, wie du sie nutzt (§ 25 Abs. 2 Nr. 2 TDDDG). Die Daten bleiben, bis du sie löschst: in der App unter <a href="#einstellungen">Einstellungen</a> mit „Alle Daten löschen“ oder über die Browserdaten.</p>
  <h2>Sicherung, Kalender und Benachrichtigungen</h2>
  <p>Sicherungs- und Kalenderdateien entstehen auf deinem Gerät. Du entscheidest, wo du sie speicherst oder an wen du sie weitergibst. Benachrichtigungen erzeugt die App ebenfalls direkt auf dem Gerät und nur, wenn du sie erlaubst. Das kannst du jederzeit in den Einstellungen des Browsers ändern.</p>
  <h2>Was wir nicht einsetzen</h2>
  <p>Es gibt kein Benutzerkonto, keine Werbung, keine Tracking-Cookies und keine Auswertung deines Verhaltens durch uns. Schriften und Bilder werden zusammen mit der App geladen, nicht von weiteren Anbietern. Es findet keine automatisierte Entscheidungsfindung statt.</p>
  <h2>Links zu anderen Websites</h2>
  <p>Einige Artikel verlinken auf Quellen. Erst wenn du einen Link antippst, werden Daten an die jeweilige Website übertragen. Dort gelten deren Datenschutzhinweise.</p>
  <h2>Wenn du uns schreibst</h2>
  <p>Wir verwenden deine Angaben nur, um deine Nachricht zu beantworten (Art. 6 Abs. 1 lit. f DSGVO, bei Anfragen zu einem Vertrag lit. b). Wir löschen sie, sobald sie nicht mehr gebraucht werden und keine gesetzlichen Aufbewahrungspflichten bestehen.</p>
  <h2>Deine Rechte</h2>
  <ul><li>Auskunft, Berichtigung und Löschung (Art. 15 bis 17 DSGVO)</li><li>Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 18 und 20 DSGVO)</li></ul>
  <p><strong>Widerspruchsrecht:</strong> Du kannst einer Verarbeitung, die auf Art. 6 Abs. 1 lit. f DSGVO beruht, jederzeit aus Gründen widersprechen, die sich aus deiner besonderen Situation ergeben (Art. 21 DSGVO).</p>
  <p>Du kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel an deinem Wohnort (Art. 77 DSGVO).</p>
  <p><small>Stand: {LEGAL_DATE}</small></p>
</article></Page>
