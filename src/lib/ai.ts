import type { JournalEntry, Recipe } from './types'
/**
 * Vertrag für die spätere KI-Backanalyse. Der Browser spricht nur mit dem eigenen Server,
 * API-Schlüssel gehören niemals in diese App. Details: docs/KI-SCHNITTSTELLE.md
 */
export interface AnalysisRequest { question: string; photo?: Blob; recipe?: Recipe; entry?: JournalEntry }
export interface AnalysisAnswer { summary: string; causes: { title: string; why: string; suggestion: string; confidence: 'niedrig' | 'mittel' }[]; disclaimer: string }
/** Solange kein Endpunkt gesetzt ist, bleibt die KI aus und die regelbasierte Hilfe übernimmt. */
const ENDPOINT: string | undefined = import.meta.env.VITE_AI_ENDPOINT
export const aiAvailable = () => !!ENDPOINT
export async function askAI(r: AnalysisRequest): Promise<AnalysisAnswer> {
  if (!ENDPOINT) throw new Error('KI-Analyse ist nicht verbunden.')
  const f = new FormData()
  f.set('question', r.question)
  if (r.photo) f.set('photo', r.photo)
  f.set('context', JSON.stringify({ recipe: r.recipe, entry: r.entry }))
  const res = await fetch(ENDPOINT, { method: 'POST', body: f, credentials: 'include' })
  if (!res.ok) throw new Error(res.status === 429 ? 'Dein Kontingent für heute ist aufgebraucht.' : 'Die Analyse ist gerade nicht erreichbar.')
  return res.json() as Promise<AnalysisAnswer>
}
