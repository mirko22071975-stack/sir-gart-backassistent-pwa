import { Component, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/young-serif/latin-400.css'
import './styles.css'
import { App } from './app'
import { getState, setPack, storageOk } from './store'
import { sweepPhotos } from './lib/photos'
import { exportBackup, isPreview } from './lib/platform'

/** Fängt Darstellungsfehler ab, damit Daten in jedem Fall gesichert werden können. */
class Guard extends Component<{ children: ReactNode }, { err: boolean }> {
  override state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  override render() {
    return this.state.err ? <main className="page"><h1>Da ist etwas zusammengefallen</h1><p>Deine Daten sind noch da. Lade die Seite neu oder speichere vorsichtshalber eine Sicherung.</p><div className="row"><button className="btn primary" onClick={() => { location.hash = 'start'; location.reload() }}>Neu laden</button><button className="btn second" onClick={() => void exportBackup()}>Sicherung speichern</button></div></main> : this.props.children
  }
}
createRoot(document.getElementById('root')!).render(<Guard><App /></Guard>)
if (storageOk) void sweepPhotos(JSON.stringify(getState()))
if (!isPreview() && location.protocol.startsWith('http')) {
  void fetch('./content.json').then(r => (r.ok ? r.json() : null)).then(p => p && setPack(p)).catch(() => { /* offline oder keine Zusatzinhalte */ })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(() => { /* App läuft auch ohne */ })
}
