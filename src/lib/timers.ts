import type { Timer } from './types'

/** Restzeit ergibt sich immer aus der Zielzeit, nie aus einem mitlaufenden Zähler. */
export const left = (t: Timer, now = Date.now()) => t.pausedLeft ?? t.endAt - now
export const isPaused = (t: Timer) => t.pausedLeft !== undefined
export const isOver = (t: Timer, now = Date.now()) => !isPaused(t) && t.endAt <= now
export const pause = (t: Timer, now = Date.now()): Timer => (isPaused(t) ? t : { ...t, pausedLeft: Math.max(0, t.endAt - now) })
export function resume(t: Timer, now = Date.now()): Timer {
  if (!isPaused(t)) return t
  const { pausedLeft, ...rest } = t
  return { ...rest, endAt: now + pausedLeft!, notified: false }
}
export const extend = (t: Timer, ms: number, now = Date.now()): Timer =>
  isPaused(t) ? { ...t, pausedLeft: t.pausedLeft! + ms } : { ...t, endAt: Math.max(t.endAt, now) + ms, notified: false }
export const due = (list: Timer[], now = Date.now()) => list.filter(t => isOver(t, now) && !t.notified)
export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), p = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}` : `${p(Math.floor(s / 60))}:${p(s % 60)}`
}
