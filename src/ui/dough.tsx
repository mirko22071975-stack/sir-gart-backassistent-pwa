import { useEffect, useId, useRef, useState } from 'react'
import type { DoughPose, DoughShot } from '../lib/film'
import { Player } from './glass'

const F = 236, KEYS = ['w', 'h', 'dent', 'tipX', 'tipY', 'flap', 'finger', 'brown', 'gas'] as const
/** Lässt alle Werte weich ineinander übergehen. Pfade per CSS zu verformen kann Safari nicht. */
function useTween(to: DoughPose, ms: number) {
  const [v, setV] = useState(to), cur = useRef(to)
  useEffect(() => {
    const from = cur.current; if (KEYS.every(k => from[k] === to[k])) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cur.current = to; setV(to); return }
    let raf = 0; const t0 = performance.now()
    const tick = (t: number) => { const x = Math.min(1, Math.max(0, (t - t0) / ms)), e = x * x * (3 - 2 * x), n = { ...to }; for (const k of KEYS) n[k] = from[k] + (to[k] - from[k]) * e; cur.current = n; setV(n); if (x < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return v
}
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i]! - x) * t)).join(' ')})`
const HOLES = [[-0.5, 0.3, 4], [0.1, 0.25, 5], [0.45, 0.4, 4], [-0.2, 0.55, 6], [0.3, 0.65, 5], [-0.6, 0.62, 3], [0.6, 0.2, 3], [-0.05, 0.78, 4], [-0.35, 0.15, 3]] as const

function Dough({ shot, label }: { shot: DoughShot; label: string }) {
  const p = useTween(shot.pose, shot.slow ? 2600 : 1100), id = useId(), { w, h, dent } = p, T = F - h, d = `M${120 - w + 14} ${F}Q${120 - w - 4} ${F} ${120 - w} ${F - h * 0.35}C${120 - w} ${T + h * 0.12} ${120 - w * 0.6} ${T} 98 ${T}C110 ${T} 110 ${T + dent} 120 ${T + dent}S130 ${T} 142 ${T}C${120 + w * 0.6} ${T} ${120 + w} ${T + h * 0.12} ${120 + w} ${F - h * 0.35}Q${120 + w + 4} ${F} ${120 + w - 14} ${F}Z`
  const fill = mix([236, 211, 164], [178, 106, 52], p.brown), line = mix([184, 145, 90], [110, 58, 24], p.brown)
  const bx = 120 + w * 0.72, by = F - h * 0.55, flap = `M${bx} ${by}Q${(bx + p.tipX) / 2 + 22} ${Math.min(by, p.tipY) - 8} ${p.tipX} ${p.tipY}`, fy = T + dent - (1 - p.finger) * 90
  return <svg className="glass wide" viewBox="0 0 240 262" role="img" aria-label={label}>
    <defs><clipPath id={id}><path d={d} /></clipPath></defs>
    {shot.oven && <g><rect x="14" y="98" width="212" height="152" rx="12" fill="#3a2a20" /><rect x="24" y="108" width="192" height="132" rx="8" fill="#e08a3a" opacity=".45" /></g>}
    <rect x="16" y={F} width="208" height="9" rx="4" fill="#b98a5a" />
    <path d={d} fill={fill} stroke={line} strokeWidth="3" />
    <g clipPath={`url(#${id})`} fill="#fbeccb" stroke={line} strokeWidth="1" opacity={p.gas}>{HOLES.map(([x, y, r], i) => <circle key={i} cx={120 + x * w} cy={F - h + y * h + dent * 0.5} r={r * (0.6 + p.gas * 0.6)} />)}</g>
    <path d={`M94 ${T + 13}q26 -13 52 0M100 ${T + 25}q20 -10 40 0`} fill="none" stroke="#f0d6a4" strokeWidth="5" strokeLinecap="round" opacity={p.brown} />
    {p.flap > 0.02 && <g fill="none" strokeLinecap="round" opacity={Math.min(1, p.flap * 3)}><path d={flap} stroke={line} strokeWidth="30" /><path d={flap} stroke={fill} strokeWidth="24" /><g fill="#e7b796" stroke="#8a5a40" strokeWidth="2"><rect x={p.tipX - 17} y={p.tipY - 28} width="13" height="34" rx="6.5" /><rect x={p.tipX + 3} y={p.tipY - 28} width="13" height="34" rx="6.5" /></g></g>}
    {shot.bowl && <path d="M26 158q4 78 46 78h96q42 0 46-78" fill="#cfe0dc" fillOpacity=".28" stroke="#7d9488" strokeWidth="4" strokeLinecap="round" />}
    <g opacity={Math.min(1, p.finger * 2)}><rect x="111" y={fy - 96} width="18" height="96" rx="9" fill="#e7b796" stroke="#8a5a40" strokeWidth="2" /><rect x="115" y={fy - 16} width="10" height="11" rx="4" fill="#f7dccb" /></g>
    {shot.turn && <g className="turn" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"><path d="M70 126q50-34 100 0" /><path d="m170 126-3-15M170 126l-15-1" /></g>}
    {shot.tag && <text className="gtext tag" x="120" y="34" textAnchor="middle">{shot.tag}</text>}
  </svg>
}
export const DoughFilm = ({ shots }: { shots: DoughShot[] }) => <Player shots={shots} note="Schematische Darstellung" render={s => <Dough shot={s} label={`${s.title}: ${s.text}`} />} />
