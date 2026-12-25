import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { t } from '../lib/i18n'
import { fmt, parseNum } from '../lib/util'
import { putPhoto, shrink, usePhoto } from '../lib/photos'
import { toast } from '../store'
import { FLOURS } from '../data/content'

const P: Record<string, string> = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6', plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h4M8 17h7', timer: 'M12 8v5l3 2M9 2h6M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', more: 'M4 6h16M4 12h16M4 18h16', jar: 'M8 3h8v3H8zM7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9zM6 13h12',
  calc: 'M5 3h14v18H5zM8 7h8M8 12h2M12 12h2M8 16h2M12 16h2M16 12v4', pizza: 'M12 21 3 6c6-4 12-4 18 0zM9 9h.01M14 10h.01M12 15h.01', diary: 'M6 3h12v18H6zM9 3v18M12 8h3M12 12h3',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01', learn: 'M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14',
  leaf: 'M5 19c0-9 5-14 15-14 0 10-5 15-13 14M5 19c2-5 5-7 9-9', pantry: 'M4 4h16v16H4zM4 12h16M8 8h3M8 16h3', cart: 'M3 4h3l2 11h10l2-8H7M9 19h.01M17 19h.01', euro: 'M17 7a6 6 0 1 0 0 10M4 10.5h9M4 13.5h9',
  wake: 'M12 21a7 7 0 1 0 0-14 7 7 0 0 0 0 14M12 11v3l2 1M4 6l3-2M20 6l-3-2', week: 'M4 5h16v15H4zM4 9h16M9 9v11M15 9v11', people: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2.5 20c0-4 2-6 5.5-6s5.5 2 5.5 6M16 11a3 3 0 1 0-1-5.8M16 14c3.5 0 5.5 2 5.5 6',
  star: 'm12 3 2.7 5.8 6.3.800-4.6 4.4 1.2 6.2L12 17.1 6.4 20.2l1.2-6.2L3 9.6l6.3-.8z', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  tool: 'M14 6a4 4 0 0 0-5 5l-6 6 4 4 6-6a4 4 0 0 0 5-5l-3 3-3-1-1-3z', plus: 'M12 5v14M5 12h14', check: 'm5 12 5 5 9-10', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', edit: 'm4 20 1-5L16 4l4 4L9 19z', down: 'M12 4v11M7 11l5 5 5-5M5 20h14', back: 'M15 5l-7 7 7 7',
  camera: 'M4 7h4l2-3h4l2 3h4v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8', sprout: 'M12 21v-9M12 12c0-4-3-6-8-6 0 4 3 6 8 6M12 14c0-3 3-6 8-6 0 4-3 6-8 6', copy: 'M8 8h12v12H8zM4 16V4h12', x: 'M6 6l12 12M18 6 6 18',
}
export const Icon = ({ n, size = 22 }: { n: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>
)
export function Page({ title, lead, back, actions, children }: { title: string; lead?: string; back?: string; actions?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => { document.title = `${title} · Sir Gärt` }, [title])
  return (
    <main id="inhalt" className="page">
      {back && <a className="back" href={`#${back}`}><Icon n="back" size={18} />Zurück</a>}
      <header className="page-head"><div><h1 ref={ref}>{t(title)}</h1>{lead && <p className="lead">{t(lead)}</p>}</div>{actions && <div className="row">{actions}</div>}</header>
      {children}
    </main>
  )
}
type BtnP = { children?: ReactNode; label?: string; icon?: string; kind?: 'primary' | 'second' | 'plain' | 'danger'; onClick?: () => void; href?: string; disabled?: boolean; small?: boolean; type?: 'submit' }
export function Btn({ children, label, icon, kind = 'second', onClick, href, disabled, small, type }: BtnP) {
  const cls = `btn ${kind}${small ? ' small' : ''}${!children ? ' icon-only' : ''}`
  const inner = <>{icon && <Icon n={icon} size={small ? 18 : 20} />}{typeof children === 'string' ? t(children) : children}</>
  return href ? <a className={cls} href={href} aria-label={label}>{inner}</a> : <button type={type ?? 'button'} className={cls} onClick={onClick} disabled={disabled} aria-label={label} title={!children ? label : undefined}>{inner}</button>
}
export const Card = ({ title, children, tone, actions }: { title?: string; children: ReactNode; tone?: 'sage' | 'clay' | 'paper'; actions?: ReactNode }) => (
  <section className={`card ${tone ?? ''}`}>{(title || actions) && <div className="card-head">{title && <h2>{t(title)}</h2>}{actions}</div>}{children}</section>
)
export function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return <div className="field"><label htmlFor={id}>{t(label)}</label>{children(id)}{hint && <small>{hint}</small>}</div>
}
export const Text = ({ label, value, onChange, hint, type = 'text', placeholder, list }: { label: string; value: string; onChange: (v: string) => void; hint?: string; type?: string; placeholder?: string; list?: string[] }) => (
  <Field label={label} hint={hint}>{id => <><input id={id} type={type} value={value} placeholder={placeholder} list={list ? id + 'l' : undefined} onChange={e => onChange(e.target.value)} />{list && <datalist id={id + 'l'}>{list.map(x => <option key={x} value={x} />)}</datalist>}</>}</Field>
)
/** Gemeinsame Vorschlagsliste, einmal in der App eingebunden. */
export const FlourList = () => <datalist id="mehle">{FLOURS.map(f => <option key={f} value={f} />)}</datalist>
export const Area = ({ label, value, onChange, rows = 3, hint }: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string }) => (
  <Field label={label} hint={hint}>{id => <textarea id={id} rows={rows} value={value} onChange={e => onChange(e.target.value)} />}</Field>
)
/** Zahlenfeld mit deutschem Komma. Ungültige Eingaben werden gemeldet und nicht übernommen. */
export function Num({ label, value, onChange, unit, min = 0, max = 99999, hint, optional, digits = 2 }: { label: string; value: number | undefined; onChange: (n: number) => void; unit?: string; min?: number; max?: number; hint?: string; optional?: boolean; digits?: number }) {
  const show = (v: number | undefined) => (v === undefined || !Number.isFinite(v) ? '' : v.toLocaleString('de-DE', { maximumFractionDigits: digits, useGrouping: false }))
  const [txt, setTxt] = useState(show(value)), [err, setErr] = useState(''), focus = useRef(false)
  useEffect(() => { if (!focus.current) { setTxt(show(value)); setErr('') } }, [value])
  const change = (s: string) => {
    setTxt(s)
    if (optional && s.trim() === '') { setErr(''); onChange(NaN); return }
    const n = parseNum(s)
    if (Number.isNaN(n)) setErr('Bitte eine Zahl eingeben')
    else if (n < min || n > max) setErr(`Erlaubt: ${fmt(min, 2)} bis ${fmt(max, 2)}`)
    else { setErr(''); onChange(n) }
  }
  return <Field label={label} hint={err ? undefined : hint}>{id => <><div className={`num${err ? ' bad' : ''}`}><input id={id} inputMode="decimal" value={txt} aria-invalid={!!err} onFocus={() => { focus.current = true }} onBlur={() => { focus.current = false; if (err) { setTxt(show(value)); setErr('') } }} onChange={e => change(e.target.value)} />{unit && <span>{unit}</span>}</div>{err && <small className="err" role="alert">{err}</small>}</>}</Field>
}
export const Select = ({ label, value, onChange, options, hint }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; hint?: string }) => (
  <Field label={label} hint={hint}>{id => <select id={id} value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>}</Field>
)
export function Seg<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return <div className="field"><span className="flabel" id={useId()}>{t(label)}</span><div className="seg" role="group" aria-label={label}>{options.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{t(l)}</button>)}</div></div>
}
export const Check = ({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) => (
  <label className="check"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} /><span>{t(label)}{hint && <small>{hint}</small>}</span></label>
)
export function Stars({ label, value, onChange }: { label: string; value: number; onChange?: (n: number) => void }) {
  if (!onChange) return <span className="stars" role="img" aria-label={`${label}: ${value} von 5`}>{[1, 2, 3, 4, 5].map(n => <i key={n} className={n <= value ? 'on' : ''}><Icon n="star" size={16} /></i>)}</span>
  return <div className="field"><span className="flabel">{label}</span><div className="stars big" role="group" aria-label={label}>{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" className={n <= value ? 'on' : ''} aria-label={`${n} von 5`} aria-pressed={n === value} onClick={() => onChange(n === value ? 0 : n)}><Icon n="star" /></button>)}</div></div>
}
export function Photo({ id, alt, fallback }: { id?: string; alt: string; fallback?: ReactNode }) {
  const url = usePhoto(id)
  return url ? <img className="photo" src={url} alt={alt} /> : <>{fallback ?? null}</>
}
export function PhotoBtn({ onPhoto, children = 'Foto hinzufügen' }: { onPhoto: (id: string) => void; children?: string }) {
  const [busy, setBusy] = useState(false)
  return <label className="btn second"><Icon n="camera" size={20} />{busy ? 'Wird gespeichert …' : children}<input className="sr" type="file" accept="image/*" onChange={async e => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    setBusy(true)
    try { onPhoto(await putPhoto(await shrink(f))) } catch { toast('Dieses Bild konnte nicht gelesen werden. Versuche es mit JPG oder PNG.') } finally { setBusy(false) }
  }} /></label>
}
export const Note = ({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' }) => <div className={`note ${tone}`} role={tone === 'warn' ? 'alert' : undefined}>{children}</div>
export const Empty = ({ children }: { children: ReactNode }) => <div className="empty">{children}</div>
export const Stat = ({ k, v }: { k: string; v: ReactNode }) => <div className="stat"><strong>{v}</strong><span>{t(k)}</span></div>
export function useNow(ms = 30_000) { const [n, s] = useState(Date.now); useEffect(() => { const i = setInterval(() => s(Date.now()), ms); return () => clearInterval(i) }, [ms]); return n }
