import { allPhotos, clearPhotos, putPhoto } from './photos'
import { getState, hydrate, replaceState, toast, type State } from '../store'
import { isoDate } from './util'

interface Hosted { use(n: 'downloads'): Promise<null | { save(o: { filename: string; data: Blob }): Promise<unknown> }> }
const hosted = (): Hosted | undefined => (window as unknown as { claude?: Hosted }).claude
export const isPreview = () => !!hosted()
export async function saveFile(name: string, text: string, type: string) {
  const data = new Blob([text], { type })
  const h = hosted()
  if (h) {
    try { const d = await h.use('downloads'); if (!d) { toast('Herunterladen ist in dieser Vorschau nicht möglich.'); return } await d.save({ filename: name, data }) }
    catch { toast('Die Datei wurde nicht gespeichert.') }
    return
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = name; document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
}
export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); toast('In die Zwischenablage kopiert') } catch { toast('Kopieren hat nicht geklappt') }
}
const toB64 = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(r.error); r.readAsDataURL(b) })
function fromB64(s: string): Blob {
  const [head, body] = s.split(','), bin = atob(body ?? ''), a = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i)
  return new Blob([a], { type: /data:(image\/[\w.+-]+)/.exec(head ?? '')?.[1] ?? 'image/jpeg' })
}
export async function exportBackup() {
  const photos: Record<string, string> = {}
  for (const [k, b] of Object.entries(await allPhotos())) photos[k] = await toB64(b)
  await saveFile(`sir-gaert-sicherung-${isoDate()}.json`, JSON.stringify({ app: 'sir-gaert', exportedAt: new Date().toISOString(), state: getState(), photos }), 'application/json')
}
export async function importBackup(file: File) {
  const d = JSON.parse(await file.text()) as { app?: string; state?: State; photos?: Record<string, string> }
  if (d.app !== 'sir-gaert' || !d.state) throw new Error('Das ist keine Sir-Gärt-Sicherung.')
  const next = hydrate(d.state), blobs = Object.entries(d.photos ?? {}).map(([k, v]) => [k, fromB64(v)] as const)
  await clearPhotos()
  for (const [k, b] of blobs) await putPhoto(b, k)
  replaceState(next)
}
export const canNotify = () => 'Notification' in window && !isPreview()
export async function askNotify(): Promise<boolean> {
  if (!canNotify()) return false
  try { return (await Notification.requestPermission()) === 'granted' } catch { return false }
}
export async function notify(title: string, body: string, tag: string) {
  if (!canNotify() || Notification.permission !== 'granted') return
  const o = { body, tag, icon: './icon-192.png', badge: './icon-192.png', lang: 'de' }
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg) await reg.showNotification(title, o); else new Notification(title, o)
  } catch { /* Android-Chrome erlaubt nur den Weg über den Service Worker */ }
}
let ctx: AudioContext | null = null
export const unlockAudio = () => { try { ctx ??= new AudioContext(); void ctx.resume() } catch { /* ohne Ton */ } }
export function chime() {
  if (!ctx || ctx.state !== 'running') return
  ;[660, 880, 660, 880].forEach((f, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain(), at = ctx!.currentTime + i * 0.28
    o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.25, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.26)
    o.connect(g).connect(ctx!.destination); o.start(at); o.stop(at + 0.27)
  })
}
