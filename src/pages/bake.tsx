import { useMemo, useState } from 'react'
import { go } from '../lib/router'
import { DAY, HOUR, MIN, duration, fmt, fmtG, fromLocalInput, isoDate, round, time, toLocalInput, uid, when } from '../lib/util'
import { analyze, scaleRecipe } from '../lib/baker'
import { DEFAULT_WINDOWS, PRODUCT_NAMES, busyAt, moveStep, nextStep, planBake, type Plan } from '../lib/planner'
import { clock, extend, isOver, isPaused, left, pause, resume } from '../lib/timers'
import { OVENS, PIZZA_FLOURS, STYLES, pizzaRecipe, suggestStarter, type Oven, type PizzaStyle } from '../lib/pizza'
import { toICS } from '../lib/ics'
import { saveFile, unlockAudio } from '../lib/platform'
import type { Activity, BusyWindow, PlanStep, Product, Project, Recipe } from '../lib/types'
import { allRecipes, logFeeding, patch, put, remove, set, toast, useApp } from '../store'
import { DoughFilm } from '../ui/dough'
import { stepFilm } from '../lib/film'
import { Area, Btn, Card, Check, Empty, Note, Num, Page, Seg, Select, Stat, Text, useNow } from '../ui/kit'

const tone = (k: PlanStep['key']) => (k === 'cold' ? 'cold' : ['feed', 'refresh', 'ripen'].includes(k) ? 'star' : ['bake', 'preheat'].includes(k) ? 'hot' : k === 'cool' ? 'cool' : 'teig')
/** Zeitstrahl: Spuren je Phase, schraffiert sind die Sperrzeiten. */
export function Strip({ steps, windows, now }: { steps: PlanStep[]; windows: BusyWindow[]; now?: number }) {
  const a = Math.min(...steps.map(s => s.start)), b = Math.max(...steps.map(s => s.end)), len = b - a || 1, x = (t: number) => ((t - a) / len) * 100
  const busy: [number, number][] = []
  for (let t = Math.floor(a / (15 * MIN)) * 15 * MIN; t < b; t += 15 * MIN) if (busyAt(t, windows)) { const l = busy.at(-1); if (l && l[1] === t) l[1] = t + 15 * MIN; else busy.push([t, t + 15 * MIN]) }
  const ticks: number[] = [], every = len > 40 * HOUR ? 12 : len > 16 * HOUR ? 6 : 2, d = new Date(a); d.setMinutes(0, 0, 0); d.setHours(d.getHours() - (d.getHours() % every))
  for (; d.getTime() < b; d.setHours(d.getHours() + every)) if (d.getTime() > a && x(d.getTime()) < 93) ticks.push(d.getTime())
  const main = steps.filter(s => !['fold', 'salt', 'autolyse', 'preheat'].includes(s.key)), sub = steps.filter(s => ['fold', 'salt', 'autolyse', 'preheat'].includes(s.key))
  return <div className="strip" role="img" aria-label={`Zeitstrahl von ${when(a)} bis ${when(b)}`}><div className="lane">{busy.map(([s, e], i) => <i key={i} className="busy" style={{ left: `${Math.max(0, x(s))}%`, width: `${Math.min(100, x(e)) - Math.max(0, x(s))}%` }} />)}
    {main.map(s => <i key={s.id} className={`seg-b ${tone(s.key)}`} title={s.title} style={{ left: `${x(s.start)}%`, width: `${Math.max(0.6, ((s.end - s.start) / len) * 100)}%` }} />)}{sub.map(s => <i key={s.id} className="tick-b" title={s.title} style={{ left: `${x(s.start)}%`, width: `${Math.max(0.6, ((s.end - s.start) / len) * 100)}%` }} />)}{now && now > a && now < b && <i className="now-l" style={{ left: `${x(now)}%` }} />}</div>
    <div className="ticks">{ticks.map(t => <span key={t} style={{ left: `${x(t)}%` }}>{new Date(t).getHours() === 0 ? new Date(t).toLocaleDateString('de-DE', { weekday: 'short' }) : time(t)}</span>)}</div>
    <div className="legend">{([['star', 'Starter'], ['teig', 'Teig'], ['cold', 'Kühlschrank'], ['hot', 'Backen'], ['busy', 'Sperrzeit']] as const).filter(([k]) => k === 'busy' ? busy.length : steps.some(s => tone(s.key) === k)).map(([k, l]) => <span key={k}><i className={k} />{l}</span>)}</div></div>
}
const DN = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
export function Windows({ value, onChange }: { value: BusyWindow[]; onChange: (w: BusyWindow[]) => void }) {
  const up = (id: string, p: Partial<BusyWindow>) => onChange(value.map(w => (w.id === id ? { ...w, ...p } : w)))
  return <div className="windows">{value.map(w => <fieldset key={w.id}><legend>Sperrzeit: {w.label}</legend><div className="row"><input aria-label="Bezeichnung" value={w.label} onChange={e => up(w.id, { label: e.target.value })} /><input aria-label="Von" type="time" value={w.from} onChange={e => e.target.value && up(w.id, { from: e.target.value })} /><span>bis</span><input aria-label="Bis" type="time" value={w.to} onChange={e => e.target.value && up(w.id, { to: e.target.value })} /><Btn small icon="trash" label="Sperrzeit entfernen" onClick={() => onChange(value.filter(x => x.id !== w.id))} /></div><div className="chips">{[1, 2, 3, 4, 5, 6, 0].map(d => <button type="button" key={d} aria-pressed={w.days.includes(d)} onClick={() => up(w.id, { days: w.days.includes(d) ? w.days.filter(x => x !== d) : [...w.days, d] })}>{DN[d]}</button>)}</div></fieldset>)}
    <div className="row"><Btn small icon="plus" onClick={() => onChange([...value, { id: uid(), label: 'Arbeit', days: [1, 2, 3, 4, 5], from: '08:00', to: '16:30' }])}>Arbeitszeit</Btn><Btn small icon="plus" onClick={() => onChange([...value, { ...DEFAULT_WINDOWS[0]!, id: uid() }])}>Schlafenszeit</Btn></div></div>
}
const nextSat = () => { const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7)); d.setHours(18, 0, 0, 0); if (d.getTime() < Date.now() + 14 * HOUR) d.setDate(d.getDate() + 7); return d.getTime() }

function Planner({ recipe, preheat, cold, method: m0 = 'auto' }: { recipe: Recipe; preheat?: number; cold?: number; method?: 'auto' | 'direct' | 'cold' }) {
  const s = useApp(), [sid, setSid] = useState(s.starters[0]?.id ?? ''), st = s.starters.find(x => x.id === sid), now = useNow(60_000)
  const [mode, setMode] = useState<'backward' | 'forward'>('backward'), [kind, setKind] = useState<'ready' | 'bake'>('ready'), [target, setTarget] = useState(nextSat), [begin, setBegin] = useState<number | null>(null)
  const [temp, setTemp] = useState(s.settings.roomTemp), [activity, setActivity] = useState<Activity>(st?.location === 'kuehl' ? 'fridge' : 'recent'), [avail, setAvail] = useState(st?.amount ?? 50)
  const [method0, setMethod] = useState(m0), [fridge, setFridge] = useState(s.settings.fridge), [name, setName] = useState(''), [show, setShow] = useState(false)
  const method = cold !== undefined ? m0 : method0, minute = Math.floor(now / MIN) * MIN
  const res = useMemo((): Plan | string => {
    if (!analyze(recipe).starter) return 'Dieses Rezept enthält keinen Sauerteigstarter und kann nicht geplant werden.'
    if (!analyze(recipe).addedFlour) return 'Diesem Rezept fehlt eine Mehlangabe.'
    if (avail < 1) return 'Ohne vorhandenen Starter geht es nicht. Setze zuerst einen an oder reaktiviere deine Reserve.'
    return planBake({ recipe, mode, anchorKind: kind, anchor: mode === 'backward' ? target : Math.max(begin ?? round(minute + 5 * MIN, 5 * MIN), minute), roomTemp: temp, activity, starterAvail: avail, method, fridge, windows: s.settings.windows, now: minute, preheatMin: preheat, coldHours: cold })
  }, [recipe, mode, kind, target, begin, temp, activity, avail, method, fridge, s.settings.windows, minute, preheat, cold])
  const save = () => {
    if (typeof res === 'string') return
    const id = uid(), f = res.feed
    const p: Project = { id, name: name.trim() || recipe.name, recipeId: recipe.id, recipe, steps: res.steps, createdAt: Date.now(), roomTemp: temp, activity, status: 'aktiv', notes: '', anchorNote: res.notes.join(' '), ...(f ? { feedInfo: `${fmtG(f.seed)} g Starter + ${fmtG(f.flour)} g Mehl + ${fmtG(f.water)} g Wasser (${f.ratioText})`, feed: { seed: f.seed, flour: f.flour, water: f.water } } : {}), ...(st ? { starterId: st.id } : {}) }
    set(x => ({ projects: [...x.projects, p], settings: { ...x.settings, roomTemp: temp, fridge } })); toast('Backprojekt angelegt'); go(`projekt-${id}`)
  }
  return <div className="cols plan-cols"><div>
    <Card title="Wann?"><Seg label="Planen" value={mode} onChange={setMode} options={[['backward', 'Rückwärts vom Wunschtermin'], ['forward', 'Vorwärts ab Start']]} />
      {mode === 'backward' ? <><Text label={kind === 'ready' ? 'Fertig zum Essen' : 'In den Ofen um'} type="datetime-local" value={toLocalInput(target)} onChange={v => { const t = fromLocalInput(v); if (t) setTarget(t) }} /><Seg label="Der Zeitpunkt meint" value={kind} onChange={setKind} options={[['ready', 'Fertig'], ['bake', 'Backbeginn']]} /></> : <Text label="Ich kann anfangen (leer = jetzt)" type="datetime-local" value={begin ? toLocalInput(begin) : ''} onChange={v => setBegin(v ? fromLocalInput(v) : null)} />}</Card>
    <Card title="Starter und Umgebung">{s.starters.length > 1 && <Select label="Starter" value={sid} onChange={v => { setSid(v); const x = s.starters.find(y => y.id === v); if (x) { setAvail(x.amount); setActivity(x.location === 'kuehl' ? 'fridge' : 'recent') } }} options={s.starters.map(x => [x.id, x.name])} />}{st && Math.abs(st.hydration - recipe.starterHydration) > 10 && <Note>{st.name} hat {fmt(st.hydration)} % Hydration, das Rezept rechnet mit {fmt(recipe.starterHydration)} %. Passe die Wassermenge im Hauptteig an oder ändere die Starter-Hydration im Rezept.</Note>}<div className="fields"><Num label="Vorhandener Starter" unit="g" min={0} max={20000} value={avail} onChange={setAvail} /><Num label="Raumtemperatur" unit="°C" min={14} max={36} value={temp} onChange={setTemp} hint="Am besten dort messen, wo der Teig steht" /></div>
      <Select label="Aktivität des Starters" value={activity} onChange={v => setActivity(v as Activity)} options={[['recent', 'Aktiv, regelmäßig gefüttert'], ['peak', 'Jetzt auf dem Höhepunkt, direkt verwendbar'], ['fridge', 'Aus dem Kühlschrank, etwas träge'], ['neglected', 'Lange nicht gefüttert']]} />
      {cold === undefined && <Seg label="Teigführung" value={method} onChange={setMethod} options={[['auto', 'Passend zum Tag'], ['direct', 'Am selben Tag'], ['cold', 'Über Nacht kalt']]} />}<Check label="Platz im Kühlschrank vorhanden" checked={fridge} onChange={setFridge} /></Card>
    <Card title="Deine Zeitfenster" actions={<Btn small onClick={() => setShow(!show)}>{show ? 'Fertig' : 'Ändern'}</Btn>}>{show ? <Windows value={s.settings.windows} onChange={windows => set(x => ({ settings: { ...x.settings, windows } }))} /> : <p>{s.settings.windows.length ? s.settings.windows.map(w => `${w.label} ${w.from}–${w.to}`).join(' · ') : 'Keine Sperrzeiten'}</p>}</Card>
  </div>
    <Card title="Dein Ablaufplan" tone="paper">{typeof res === 'string' ? <Note tone="warn">{res}</Note> : <>
      {!res.feasible && <Note tone="warn">Bis dahin reicht die Zeit nicht: Der erste Schritt hätte schon {when(res.start, now)} beginnen müssen. {res.earliestReady && <>Frühestens fertig wärst du etwa <strong>{when(res.earliestReady, now)}</strong>. <button className="lnk" onClick={() => { setMode('backward'); setKind('ready'); setTarget(res.earliestReady!) }}>Diesen Termin übernehmen</button></>}</Note>}
      {res.conflicts.length > 0 && <Note tone="warn"><strong>Nicht ganz passend:</strong><ul>{res.conflicts.map(c => <li key={c}>{c}</li>)}</ul>Mit einer anderen Uhrzeit oder Teigführung klappt es vielleicht besser.</Note>}
      <div className="stats"><Stat k="Start" v={when(res.start, now)} /><Stat k="In den Ofen" v={when(res.bakeAt, now)} /><Stat k="Fertig" v={when(res.readyAt, now)} /></div><Strip steps={res.steps} windows={s.settings.windows} />
      {res.notes.map(n => <p key={n} className="hint">{n}</p>)}<ol className="steps">{res.steps.map(x => <li key={x.id} className={tone(x.key)}><time>{when(x.start, now)}</time><div><strong>{x.title}</strong> <span className="dur">{duration((x.end - x.start) / MIN)}</span>{(x.key === 'feed' || x.key === 'refresh') && <p>{x.hint}</p>}</div></li>)}</ol>
      <Note>Alle Gärzeiten sind Schätzungen. Entscheidend ist, wie dein Teig aussieht. Die Merkmale dazu stehen im Projekt bei jedem Schritt.</Note><Text label="Name des Projekts" value={name} onChange={setName} placeholder={recipe.name} /><Btn kind="primary" icon="check" disabled={!res.feasible} onClick={save}>Projekt anlegen</Btn></>}</Card></div>
}
const PRODS: Product[] = ['sauerteigbrot', 'dinkelbrot', 'roggenbrot', 'vollkornbrot', 'broetchen', 'baguette', 'pizza', 'focaccia', 'ciabatta', 'pancakes']
export function PlanPage({ id }: { id: string }) {
  const s = useApp(), all = allRecipes(s).filter(r => !r.discard), init = all.find(r => r.id === id)
  const [prod, setProd] = useState<Product | 'eigenes'>(init ? (PRODS.includes(init.product) ? init.product : 'eigenes') : 'dinkelbrot'), list = prod === 'eigenes' ? all : all.filter(r => r.product === prod)
  const [rid, setRid] = useState(init?.id ?? list[0]?.id ?? ''), base = list.find(r => r.id === rid) ?? list[0], [n, setN] = useState(base?.pieces ?? 1)
  const flours = [...new Set(all.flatMap(r => r.ingredients.filter(i => i.kind === 'flour').map(i => i.name)))], [flour, setFlour] = useState('')
  const recipe = useMemo(() => {
    if (!base) return null
    const r = scaleRecipe(base, n / base.pieces, n)
    if (!flour) return r
    const src = all.flatMap(x => x.ingredients).find(i => i.kind === 'flour' && i.name === flour)!, main = r.ingredients.filter(i => i.kind === 'flour').sort((a, b) => b.amount - a.amount)[0]
    return { ...r, status: 'ungetestet' as const, ingredients: r.ingredients.map(i => (i === main ? { ...src, id: i.id, amount: i.amount } : i)) }
  }, [base, n, flour])
  const choose = (p: Product | 'eigenes') => { setProd(p); const f = (p === 'eigenes' ? all.filter(r => r.custom) : all.filter(r => r.product === p))[0] ?? all[0]; if (f) { setRid(f.id); setN(f.pieces) } setFlour('') }
  return <Page title="Backplaner" lead="Sag, wann es fertig sein soll. Der Plan richtet sich nach Temperatur, Starter und deinem Tag.">
    <Card title="Was möchtest du backen?"><div className="chips">{PRODS.map(p => <button key={p} aria-pressed={prod === p} onClick={() => choose(p)}>{PRODUCT_NAMES[p]}</button>)}<button aria-pressed={prod === 'eigenes'} onClick={() => choose('eigenes')}>Eigenes Rezept</button></div>
      <div className="fields"><Select label="Rezept" value={base?.id ?? ''} onChange={v => { setRid(v); setN(all.find(r => r.id === v)?.pieces ?? 1); setFlour('') }} options={list.map(r => [r.id, r.name])} /><Num label={`Anzahl (${base?.piece ?? 'Stück'})`} min={1} max={200} digits={0} value={n} onChange={v => setN(Math.max(1, Math.round(v)))} /><Select label="Mehlsorte" value={flour} onChange={setFlour} options={[['', 'Wie im Rezept'], ...flours.map(f => [f, f] as [string, string])]} /></div>
      {flour && <p className="hint">Hauptmehl getauscht. Diese Variante gilt als noch nicht praktisch erprobt: Wassermenge vorsichtig anpassen.</p>}{recipe && <p className="hint">{recipe.ingredients.filter(i => !i.optional).map(i => `${fmtG(i.amount)}${i.amountMax ? `–${fmtG(i.amountMax)}` : ''} ${i.unit} ${i.name}`).join(' · ')}</p>}</Card>
    {recipe && <Planner key={recipe.product} recipe={recipe} />}</Page>
}
export function Projects() {
  const s = useApp(), now = useNow()
  const row = (p: Project) => { const n = nextStep(p.steps); return <a className="card link" key={p.id} href={`#projekt-${p.id}`}><h2>{p.name}</h2><p>{p.status === 'fertig' ? `Abgeschlossen` : n ? <>Als Nächstes: <strong>{n.title}</strong>, {when(n.start, now)}</> : 'Alle Schritte erledigt'}</p></a> }
  return <Page title="Backprojekte" actions={<Btn kind="primary" icon="plus" href="#plan">Neues Projekt</Btn>}>{s.projects.length ? <><div className="grid">{s.projects.filter(p => p.status === 'aktiv').map(row)}</div>{s.projects.some(p => p.status === 'fertig') && <><h2 className="sub">Abgeschlossen</h2><div className="grid">{s.projects.filter(p => p.status === 'fertig').reverse().map(row)}</div></>}</> : <Empty><p>Noch kein Projekt. Womit fangen wir an?</p><Btn kind="primary" href="#plan">Backprojekt planen</Btn></Empty>}</Page>
}
export function ProjectPage({ id }: { id: string }) {
  const s = useApp(), now = useNow(15_000), p = s.projects.find(x => x.id === id), [edit, setEdit] = useState<string | null>(null), [follow, setFollow] = useState(true)
  if (!p) return <Page title="Projekt nicht gefunden" back="projekte"><p>Dieses Projekt gibt es nicht mehr.</p></Page>
  const cur = nextStep(p.steps), upd = (steps: PlanStep[]) => patch('projects', id, { steps }), a = analyze(p.recipe)
  const finish = (x: PlanStep, shift: boolean) => {
    const t = Date.now(), { projects, starters, feedings } = s, stt = starters.find(y => y.id === p.starterId)
    let st = p.steps
    if (shift && t > x.start) st = moveStep(st, x.id, x.start, t, true)
    upd(st.map(y => (y.id === x.id ? { ...y, done: t } : y))); // Starterbestand mitführen: Fütterung eintragen, verbrauchten Starter abziehen.
    if (stt && x.key === 'feed' && p.feed) logFeeding(stt, { at: t, ...p.feed, total: p.feed.seed + p.feed.flour + p.feed.water, hydration: p.recipe.starterHydration, mix: [{ name: `${stt.flour} ${stt.flourType}`.trim(), pct: 100 }], temp: p.roomTemp, note: `Für ${p.name}` })
    if (stt && x.key === 'mix') patch('starters', stt.id, { amount: Math.max(0, Math.round(stt.amount - a.starter)) })
    toast(`„${x.title}“ erledigt${x.key === 'feed' && stt ? ', Fütterung eingetragen' : ''}`, () => set(() => ({ projects, starters, feedings })))
  }
  const cal = () => void saveFile(`backplan-${isoDate(p.steps[0]!.start)}.ics`, toICS(p.steps.filter(x => x.hands || x.key === 'cool').map(x => ({ uid: x.id, title: `${x.title} (${p.name})`, start: x.start, end: Math.min(x.end, x.start + Math.max(10, x.hands) * MIN), text: x.hint, alarmMin: s.settings.leadMin }))), 'text/calendar')
  const done = () => {
    const g = (k: PlanStep['key']) => p.steps.find(x => x.key === k), prevEnd = (k: PlanStep['key']) => { const x = g(k); return x ? Math.max(0.1, round(((x.done ?? x.end) - x.start) / HOUR, 0.1)) : undefined }
    const jid = uid()
    put('journal', { id: jid, date: isoDate(g('bake')?.start ?? now), title: p.name, recipeId: p.recipeId, flour: p.recipe.ingredients.filter(i => i.kind === 'flour').map(i => i.name).join(', '), activity: { peak: 'sehr aktiv', recent: 'aktiv', fridge: 'mittel', neglected: 'träge' }[p.activity], roomTemp: p.roomTemp, hydration: Math.round(a.hydration), saltPct: a.saltPct, starterPct: a.starterPct, bulkH: prevEnd('bulk'), estBulkH: g('bulk') ? round((g('bulk')!.end - g('bulk')!.start) / HOUR, 0.1) : undefined, proofH: prevEnd('proof'), coldH: prevEnd('cold'), bakeTemp: Number(/\d{3}/.exec(p.recipe.ovenTemp)?.[0]) || undefined, bakeMin: p.recipe.bakeMin, taste: 0, crust: 0, crumb: 0, volume: 0, rating: 0, ideas: '', notes: p.notes, photos: [] })
    patch('projects', id, { status: 'fertig' }); toast('Projekt abgeschlossen. Wie ist es geworden?'); go(`eintrag-${jid}`)
  }
  return <Page title={p.name} back="projekte" lead={`${fmtG(p.recipe.pieces)} × ${p.recipe.piece} · fertig ${when(Math.max(...p.steps.map(x => x.end)), now)}`} actions={<><Btn icon="week" onClick={cal}>In den Kalender</Btn>{p.status === 'aktiv' && <Btn kind="primary" icon="check" onClick={done}>Abschließen</Btn>}</>}>
    <Strip steps={p.steps} windows={s.settings.windows} now={now} />
    <div className="cols plan-cols"><Card title="Schritte"><Check label="Folgende Schritte mitverschieben" checked={follow} onChange={setFollow} hint="Gilt, wenn du Zeiten änderst oder später fertig wirst" /><ol className="steps big">{p.steps.map(x => <li key={x.id} className={`${tone(x.key)}${x.done ? ' done' : ''}${x === cur ? ' now' : ''}`}><time>{when(x.start, now)}</time><div><strong>{x.title}</strong> <span className="dur">bis {when(x.end, now)}, {duration((x.end - x.start) / MIN)}</span>{(x === cur || edit === x.id) && !x.done && <p>{x.hint}</p>}{x === cur && stepFilm(x.key, p.recipe.product) && <details className="show"><summary>{x.key === 'fold' ? 'Zeig mir das Falten' : 'Zeig mir die Fingerprobe'}</summary><DoughFilm shots={stepFilm(x.key, p.recipe.product)!} /></details>}
      {edit === x.id && <StepEdit x={x} onSave={(b, e) => { upd(moveStep(p.steps, x.id, b, e, follow)); setEdit(null) }} onCancel={() => setEdit(null)} />}
      <div className="row">{x.done ? <button className="lnk" onClick={() => upd(p.steps.map(y => { if (y.id !== x.id) return y; const { done: _d, ...r } = y; return r }))}>Doch nicht erledigt</button> : <><Btn small kind={x === cur ? 'primary' : 'second'} icon="check" onClick={() => finish(x, follow)}>Erledigt</Btn>{edit !== x.id && <Btn small icon="edit" label={`${x.title}: Zeiten ändern`} onClick={() => setEdit(x.id)} />}<Btn small icon="timer" label={`Timer für ${x.title}`} onClick={() => { unlockAudio(); const from = Math.max(Date.now(), x.start), end = from === x.start ? x.end : Math.max(x.end, Date.now() + MIN); put('timers', { id: uid(), label: `${x.title} (${p.name})`, endAt: end, durationMs: end - Date.now(), stepRef: x.id }); toast(`Timer bis ${when(end, now)} gestellt`) }} /></>}</div></div></li>)}</ol></Card>
      <div><Card title="Zutaten">{p.feedInfo && <p><strong>Fütterung:</strong> {p.feedInfo}</p>}<dl className="recipe-list">{p.recipe.ingredients.map(i => <div key={i.id}><dt>{i.name}{i.optional && ' (optional)'}</dt><dd>{fmtG(i.amount)}{i.amountMax && `–${fmtG(i.amountMax)}`} {i.unit}</dd></div>)}</dl><p>Hydration {fmt(a.hydration)} % · Backen: {p.recipe.ovenTemp}</p></Card><Card title="Anleitung"><ol className="num-steps">{p.recipe.steps.map((x, i) => <li key={i}>{x}</li>)}</ol>{p.recipe.tips && <p className="hint">{p.recipe.tips}</p>}</Card><Card title="Notizen"><Area label="Was ist dir aufgefallen?" value={p.notes} onChange={notes => patch('projects', id, { notes })} /></Card></div></div>
    <Btn kind="danger" icon="trash" onClick={() => { remove('projects', id, p.name); go('projekte') }}>Projekt löschen</Btn></Page>
}
function StepEdit({ x, onSave, onCancel }: { x: PlanStep; onSave: (a: number, b: number) => void; onCancel: () => void }) {
  const [a, setA] = useState(x.start), [m, setM] = useState(Math.round((x.end - x.start) / MIN))
  return <div className="step-edit"><Text label="Beginn" type="datetime-local" value={toLocalInput(a)} onChange={v => { const t = fromLocalInput(v); if (t) setA(t) }} /><Num label="Dauer" unit="Min." max={10000} digits={0} value={m} onChange={setM} /><div className="row"><Btn small kind="primary" onClick={() => onSave(a, a + m * MIN)}>Übernehmen</Btn><Btn small onClick={onCancel}>Abbrechen</Btn></div></div>
}
const PRE: [string, number][] = [['Autolyse', 45], ['Dehnen und Falten', 30], ['Stockgare', 300], ['Stückgare', 105], ['Backofen vorheizen', 45], ['Backzeit', 45], ['Sauerteig füttern', 720]]
export function Timers() {
  const s = useApp(), now = useNow(500), [label, setLabel] = useState(''), [h, setH] = useState(0), [m, setM] = useState(30)
  const add = (l: string, min: number) => { unlockAudio(); if (min <= 0) { toast('Bitte eine Dauer angeben.'); return } put('timers', { id: uid(), label: l, endAt: Date.now() + min * MIN, durationMs: min * MIN }) }
  const swap = (id: string, f: (t: (typeof s.timers)[number]) => (typeof s.timers)[number]) => { unlockAudio(); set(x => ({ timers: x.timers.map(t => (t.id === id ? f(t) : t)) })) }
  return <Page title="Backtimer" lead="Mehrere Timer laufen nebeneinander und überstehen auch das Schließen der App.">
    {s.timers.length > 0 && <div className="grid timers">{[...s.timers].sort((a, b) => left(a, now) - left(b, now)).map(t => { const over = isOver(t, now), l = left(t, now); return <section key={t.id} className={`card timer${over ? ' over' : ''}`}><h2>{t.label}</h2><p className="clock" role="timer">{over ? 'Fertig!' : clock(l)}</p><span className="bar"><i style={{ width: `${Math.min(100, Math.max(0, 100 - (l / t.durationMs) * 100))}%` }} /></span><p>{over ? `seit ${duration((now - t.endAt) / MIN)}` : isPaused(t) ? 'pausiert' : `bis ${when(t.endAt, now)}`}</p><div className="row">{!over && <Btn small onClick={() => swap(t.id, x => (isPaused(x) ? resume(x) : pause(x)))}>{isPaused(t) ? 'Weiter' : 'Pause'}</Btn>}<Btn small onClick={() => swap(t.id, x => extend(x, 5 * MIN))}>+5 Min.</Btn><Btn small onClick={() => swap(t.id, x => extend(x, 30 * MIN))}>+30 Min.</Btn><Btn small kind={over ? 'primary' : 'second'} onClick={() => remove('timers', t.id, t.label)}>{over ? 'Erledigt' : 'Beenden'}</Btn></div></section> })}</div>}
    <div className="cols"><Card title="Schnellstart"><div className="chips">{PRE.map(([l, x]) => <button key={l} onClick={() => add(l, x)}>{l} · {duration(x)}</button>)}</div></Card><Card title="Eigener Timer"><Text label="Bezeichnung" value={label} onChange={setLabel} placeholder="Zum Beispiel: Deckel abnehmen" /><div className="fields"><Num label="Stunden" max={240} digits={0} value={h} onChange={setH} /><Num label="Minuten" max={59} digits={0} value={m} onChange={setM} /></div><Btn kind="primary" icon="timer" onClick={() => { add(label.trim() || 'Timer', h * 60 + m); setLabel('') }}>Timer starten</Btn></Card></div>
    <Note><strong>Gut zu wissen:</strong> Ist die App geschlossen, kann sie sich nicht von selbst melden. Die Zeit läuft trotzdem richtig weiter. Für wichtige Schritte nutze den Kalenderexport im Backprojekt oder den Wecker deines Telefons. <a href="#einstellungen">Benachrichtigungen einstellen</a></Note></Page>
}
export function PizzaPage() {
  const s = useApp(), [style, setStyle] = useState<PizzaStyle>('neapolitanisch'), [oven, setOven] = useState<Oven>('haushalt'), S = STYLES[style]
  const [v, setV] = useState({ count: 4, ball: S.ball, hydration: S.hydration, salt: S.salt, oil: S.oil, flour: S.flour, hours: 30, starterPct: 14 }), up = (p: Partial<typeof v>) => setV({ ...v, ...p }), [temp] = useState(s.settings.roomTemp), [plan, setPlan] = useState(false)
  const pick = (k: PizzaStyle) => { const x = STYLES[k]; setStyle(k); up({ ball: x.ball, hydration: x.hydration, salt: x.salt, oil: x.oil, flour: x.flour, count: x.tray ? 1 : 4 }) }
  const cold = v.hours >= 16 ? Math.max(8, Math.min(72, v.hours - 8)) : undefined
  const rec = useMemo(() => ({ ...pizzaRecipe({ style, oven, ...v }), id: 'pizza-entwurf' }), [style, oven, v]), a = analyze(rec), o = OVENS[oven], b = S.tray ? o.tray : o.round
  const keep = () => { const id = uid(); put('recipes', { ...rec, id }); toast('Im Rezeptbuch gespeichert'); go(`rezept-${id}`) }
  return <Page title="Pizza-Assistent" lead="Teig nach Maß, passend zu Ofen, Mehl und Zeit."><Card title="Stil und Ofen"><div className="chips">{Object.entries(STYLES).map(([k, x]) => <button key={k} aria-pressed={k === style} onClick={() => pick(k as PizzaStyle)}>{x.name}</button>)}</div><p>{S.note}</p><div className="chips">{Object.entries(OVENS).map(([k, x]) => <button key={k} aria-pressed={k === oven} onClick={() => setOven(k as Oven)}>{x.name}</button>)}</div></Card>
    <div className="cols"><Card title="Dein Teig"><div className="fields"><Num label={S.tray ? 'Anzahl der Bleche' : 'Anzahl der Pizzen'} min={1} max={100} digits={0} value={v.count} onChange={count => up({ count: Math.max(1, Math.round(count)) })} /><Num label="Gewicht pro Teigling" unit="g" min={50} max={2000} value={v.ball} onChange={ball => up({ ball })} /><Num label="Hydration" unit="%" min={50} max={90} value={v.hydration} onChange={hydration => up({ hydration })} hint="inklusive Starter" /><Num label="Startermenge" unit="%" min={3} max={50} value={v.starterPct} onChange={starterPct => up({ starterPct })} hint="vom Gesamtmehl" /><Num label="Salzanteil" unit="%" max={4} value={v.salt} onChange={salt => up({ salt })} /><Num label="Olivenöl" unit="%" max={12} value={v.oil} onChange={oil => up({ oil })} /><Select label="Mehlsorte" value={v.flour} onChange={flour => up({ flour })} options={PIZZA_FLOURS.map(f => [f, f])} />
      <Select label="Fermentationsdauer" value={String(v.hours)} onChange={h => up({ hours: +h, starterPct: suggestStarter(+h, temp) })} options={[['8', 'Etwa 8 Stunden, warm'], ['12', 'Etwa 12 Stunden, warm'], ['18', 'Etwa 18 Stunden, kalt'], ['30', 'Etwa 30 Stunden, kalt'], ['48', 'Etwa 48 Stunden, kalt'], ['72', 'Etwa 72 Stunden, kalt']]} /></div>
      {/vollkorn/i.test(v.flour) && <Note>Reiner Dinkelvollkornteig wird kräftig und eher flach. Er bindet mehr Wasser, rechne mit etwa 68 bis 72 %. Luftiger wird es, wenn du nur 20 bis 30 % Vollkorn untermischst.</Note>}{/Dinkelmehl/.test(v.flour) && v.hydration > 65 && <Note tone="warn">Dinkel verträgt meist weniger Wasser. Starte mit höchstens 62 bis 65 %.</Note>}{/Dinkel/.test(v.flour) && v.hours > 30 && <Note tone="warn">Für sehr lange Führung ist Dinkel oft zu schwach. Besser höchstens 24 bis 30 Stunden.</Note>}{/550/.test(v.flour) && v.hours >= 48 && <Note tone="warn">Ab 48 Stunden braucht es ein kleberstarkes Mehl (W 300 oder mehr).</Note>}</Card>
      <Card title="Mengen" tone="sage"><dl className="recipe-list">{rec.ingredients.map(i => <div key={i.id}><dt>{i.name}</dt><dd>{fmtG(i.amount)} g</dd></div>)}<div className="sum"><dt>Teig gesamt</dt><dd>{fmtG(a.dough)} g</dd></div></dl><h3>Backen: {o.name}</h3><p><strong>{b.temp}</strong><br />{fmt(b.min, 1)}–{fmt(b.max, 1)} Minuten {S.tray ? 'je Blech' : 'je Pizza'}, etwa {o.preheat} Minuten vorheizen</p><ul>{o.tips.map(t => <li key={t}>{t}</li>)}</ul><Note tone="warn">{o.safety} Es gelten immer die Angaben des Herstellers.</Note><div className="row"><Btn kind="primary" icon="plan" onClick={() => setPlan(true)}>Zeitplan erstellen</Btn><Btn icon="book" onClick={keep}>Ins Rezeptbuch</Btn></div><small>Neu berechnete Rezepte sind noch nicht praktisch erprobt.</small></Card></div>
    {plan && <Planner key={`${style}-${v.hours}`} recipe={rec} preheat={o.preheat} method={cold ? 'cold' : 'direct'} cold={cold} />}</Page>
}
export { DAY }
