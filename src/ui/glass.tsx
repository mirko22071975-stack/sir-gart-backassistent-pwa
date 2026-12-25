import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { film, type Shot } from '../lib/film'
import { fmt } from '../lib/util'
import { Btn, Card } from './kit'

const FLOOR = 262, H = 184, y = (l: number) => FLOOR - H * l
const DOTS = [[82, 14, 4], [150, 20, 5], [112, 32, 3.5], [96, 46, 5], [138, 50, 4], [160, 40, 3], [76, 34, 3], [122, 12, 3], [88, 64, 4], [146, 70, 5], [116, 62, 6], [160, 60, 3.5], [104, 20, 5], [132, 30, 6], [74, 52, 4], [118, 80, 4], [92, 84, 5], [154, 88, 4]] as const
const COUNT = [0, 4, 10, 18]
const tint = (flour: string) => /Roggen/i.test(flour) ? ['#cdbba3', '#a98d6c'] : /vollkorn/i.test(flour) ? ['#dcc39a', '#bd935c'] : /Hartweizen/i.test(flour) ? ['#f2dc9a', '#dfbd68'] : ['#f3e7cf', '#e2c793']

/** Das Glas selbst. Alle Übergänge laufen über CSS und entfallen bei „Bewegung reduzieren“. */
export function Glass({ shot: s, flour, label }: { shot: Shot; flour: string; label: string }) {
  const clip = useId(), [dry, wet] = tint(flour), pct = s.band ? Math.round((s.dough / s.band - 1) * 100) : 0, show = !!s.band && !!s.clock && s.clock !== 'Start'
  const at = (l: number) => ({ transform: `translateY(${y(l)}px)` })
  return <svg className="glass" viewBox="-16 0 272 290" role="img" aria-label={label}>
    <defs><clipPath id={clip}><path d="M61 66h118v180q0 16-16 16H77q-16 0-16-16z" /></clipPath></defs>
    <ellipse cx="120" cy="270" rx="76" ry="8" fill="#0002" />
    <path d="M61 66h118v180q0 16-16 16H77q-16 0-16-16z" fill="#eef4ee" />
    <g clipPath={`url(#${clip})`}>
      <g className="mv" style={{ ...at(s.water ?? s.dough), opacity: s.water ? 1 : 0 }}><rect x="60" width="120" height="280" fill="#a9cbd3" /></g>
      <g className="mv" style={{ ...at(s.flour ?? s.dough), opacity: s.flour ? 1 : 0 }}><path d="M60 6q60-14 120 0v280H60z" fill={dry} /></g>
      <g className={`mv${s.lid ? ' slow' : ''}`} style={at(s.dough)}><path d="M60 2q30-4 60-2t60 1v290H60z" fill={wet} />
        {DOTS.map(([x, d, r], i) => <circle key={i} className="bub" cx={x} cy={d} r={r} style={{ opacity: i < COUNT[Math.min(3, s.bubbles)]! && !(s.happy && d < 56) ? 1 : 0, animationDelay: `${(i % 6) * -0.5}s` }} />)}
        <g className="face" transform="translate(0 -15)" style={{ opacity: s.happy ? 1 : 0 }}><circle cx="102" cy="38" r="4" /><circle cx="138" cy="38" r="4" /><circle cx="138" cy="38" r="12" fill="none" stroke="#c08a2d" strokeWidth="3" /><path d="M120 58c-7-9-19-6-26 3 8 4 20 5 26-1 6 6 18 5 26 1-7-9-19-12-26-3z" /></g></g>
      {s.pour === 'flour' && <g fill={dry} stroke={wet} strokeWidth=".6">{Array.from({ length: 14 }, (_, i) => <circle key={i} className="fall" cx={96 + (i * 37) % 50} cy="60" r={3 + (i % 3)} style={{ animationDelay: `${i * 0.11}s` }} />)}</g>}
      {s.pour === 'water' && <rect className="stream" x="115" y="60" width="9" height="205" rx="4" fill="#8fbac5" />}
    </g>
    {s.tool && <g className={s.tool}><rect x="116" y="18" width="8" height={s.tool === 'stir' ? 190 : 150} rx="4" fill="#b98a5a" /><ellipse cx="120" cy={s.tool === 'stir' ? 214 : 176} rx="13" ry="19" fill="#a57747" />{s.tool === 'scoop' && <ellipse cx="120" cy="168" rx="17" ry="13" fill={wet} />}</g>}
    <path d="M61 66h118v180q0 16-16 16H77q-16 0-16-16z" fill="none" stroke="#7d9488" strokeWidth="4" /><path d="M72 84v138" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
    <g className="mv" style={{ ...at(s.band ?? 0.5), opacity: s.band ? 1 : 0 }}><rect x="55" y="-4" width="130" height="8" rx="4" fill="#b14a2b" /><path d="M185 0h10" stroke="#b14a2b" strokeWidth="3" /></g>
    <g className="lid" style={{ opacity: s.lid ? 1 : 0, transform: s.lid ? 'none' : 'translateY(-34px)' }}><rect x="53" y="52" width="134" height="16" rx="5" fill="#b98a5a" /><rect x="104" y="42" width="32" height="12" rx="5" fill="#8d6239" /></g>
    {show && pct !== 0 && <g className="gtext"><path d={`M210 ${y(s.band!)}V${y(s.dough)}`} stroke="currentColor" strokeWidth="3" /><text x="219" y={Math.min(y(s.band!), y(s.dough)) - 9} textAnchor="middle">{pct > 0 ? '+' : ''}{fmt(pct)} %</text></g>}
    {s.clock && <text className="gtext clock" x="120" y="28" textAnchor="middle">{s.clock}</text>}
  </svg>
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
interface Basic { title: string; text: string; ms: number }

/** Abspielgerät für alle Bilderfolgen: startet einmal, sobald es zu sehen ist, und lässt sich anhalten und Schritt für Schritt durchgehen. */
export function Player<S extends Basic>({ shots, render, note, head, id = 0, auto = true }: { shots: S[]; render: (s: S) => ReactNode; note?: string; head?: ReactNode; id?: number; auto?: boolean }) {
  const [seen, setSeen] = useState(id), [i, setI] = useState(0), [on, setOn] = useState(false), box = useRef<HTMLDivElement>(null), n = Math.min(i, shots.length - 1), s = shots[n]!, last = n >= shots.length - 1
  if (seen !== id) { setSeen(id); setI(0); setOn(!still()) }
  useEffect(() => { if (!auto || still() || !box.current) return; const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { setOn(true); o.disconnect() } }, { threshold: 0.6 }); o.observe(box.current); return () => o.disconnect() }, [auto])
  useEffect(() => { if (!on) return; const t = setTimeout(() => { if (last) setOn(false); else setI(n + 1) }, s.ms); return () => clearTimeout(t) }, [on, n, id, last, s.ms])
  const step = (k: number) => { setOn(false); setI(k) }
  return <div className={`film${on ? ' playing' : ''}`}><div ref={box}>{render(s)}</div>
    <div className="film-txt">{head}
      <div className="shot" aria-live={on ? 'off' : 'polite'}><h3>{n + 1}. {s.title}</h3><p>{s.text}</p></div>
      <div className="dots" aria-hidden="true">{shots.map((_, k) => <i key={k} className={k <= n ? 'on' : ''} />)}</div>
      <div className="row"><Btn small onClick={() => step(Math.max(0, n - 1))}>Zurück</Btn><Btn small kind="primary" onClick={() => { if (on) setOn(false); else { if (last) setI(0); setOn(true) } }}>{on ? 'Pause' : last ? 'Noch einmal' : 'Abspielen'}</Btn><Btn small onClick={() => step(Math.min(shots.length - 1, n + 1))}>Weiter</Btn></div>
      {note && <small>{note}</small>}
    </div></div>
}
const NAMES = ['Ansetzen', 'Umrühren', 'Erste Fütterung', 'Dranbleiben', 'Füttern', 'Füttern', 'Zweimal am Tag', 'Kraft aufbauen']
export function GlassFilm({ day, flour }: { day: number; flour: string }) {
  const [d, setD] = useState(Math.min(8, Math.max(1, day)))
  return <Card title="So geht’s im Glas"><Player id={d} shots={film(d, flour)} note="Beispielhafter Verlauf. Dein Starter kann schneller oder langsamer sein."
    render={s => <Glass shot={s} flour={flour} label={`Tag ${d}, ${s.title}: ${s.text}`} />}
    head={<><div className="days" role="group" aria-label="Kurstag">{NAMES.map((n, k) => <button key={k} type="button" aria-label={`Tag ${k + 1}: ${n}`} aria-pressed={d === k + 1} onClick={() => setD(k + 1)}>{k + 1}</button>)}</div><p className="film-day">Tag {d}: {NAMES[d - 1]}</p></>} /></Card>
}
