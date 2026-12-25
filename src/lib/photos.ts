import { useEffect, useState } from 'react'
import { uid } from './util'
/** Fotos liegen verkleinert in IndexedDB, nur ihre Kennungen im Hauptzustand. */
let dbp: Promise<IDBDatabase> | null = null
const mem = new Map<string, Blob>()
function db(): Promise<IDBDatabase> {
  return (dbp ??= new Promise((ok, no) => {
    const r = indexedDB.open('sirgaert', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('photos')
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error)
  }))
}
async function tx<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const t = (await db()).transaction('photos', mode), q = f(t.objectStore('photos'))
  return new Promise((ok, no) => { t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error) })
}
export async function putPhoto(b: Blob, id = uid()): Promise<string> {
  try { await tx('readwrite', s => s.put(b, id)) } catch { mem.set(id, b) }
  return id
}
export async function getPhoto(id: string): Promise<Blob | undefined> {
  if (mem.has(id)) return mem.get(id)
  try { return (await tx('readonly', s => s.get(id))) as Blob | undefined } catch { return undefined }
}
export async function allPhotos(): Promise<Record<string, Blob>> {
  const out: Record<string, Blob> = Object.fromEntries(mem)
  try { for (const k of await tx('readonly', s => s.getAllKeys())) { const b = await getPhoto(String(k)); if (b) out[String(k)] = b } } catch { /* nur Speicherbestand */ }
  return out
}
export const clearPhotos = async () => { mem.clear(); try { await tx('readwrite', s => s.clear()) } catch { /* nichts gespeichert */ } }
export async function shrink(file: Blob, max = 1400): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image(); img.src = url; await img.decode()
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('Bild konnte nicht verarbeitet werden'))), 'image/jpeg', 0.82))
  } finally { URL.revokeObjectURL(url) }
}
export function usePhoto(id?: string): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!id) { setUrl(null); return }
    let u: string | null = null, live = true
    void getPhoto(id).then(b => { if (b && live) { u = URL.createObjectURL(b); setUrl(u) } })
    return () => { live = false; if (u) URL.revokeObjectURL(u) }
  }, [id])
  return url
}
/** Entfernt beim Start Fotos, die seit über einem Tag nirgends mehr verwendet werden. */
export async function sweepPhotos(stateJson: string) {
  try {
    for (const k of await tx('readonly', s => s.getAllKeys())) {
      const id = String(k), made = parseInt(id.slice(0, 8), 36)
      if (!stateJson.includes(`"${id}"`) && Date.now() - made > 864e5) await tx('readwrite', s => s.delete(k))
    }
  } catch { /* ohne IndexedDB gibt es nichts aufzuräumen */ }
}
