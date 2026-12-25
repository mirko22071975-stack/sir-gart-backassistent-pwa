import { useMemo, useState } from 'react'
import { go } from '../lib/router'
import { HOUR, date, duration, fmt, fmtG, fromLocalInput, isoDate, toLocalInput, uid, when } from '../lib/util'
import { ageText, milestones } from '../lib/age'
import { calcFeeding, ripenHours } from '../lib/feeding'
import { toICS } from '../lib/ics'
import { saveFile } from '../lib/platform'
import type { Course, CourseLog, FlourPart, Starter, StarterKind } from '../lib/types'
import { COURSE, READY_RULES, REVIVE, SHOP, STARTER_KINDS, FLOURS, starterFromFlour } from '../data/content'
import { logFeeding, newStarter, patch, put, remove, set, toast, useApp } from '../store'
import { Area, Btn, Card, Check, Empty, Field, Icon, Note, Num, Page, Photo, PhotoBtn, Seg, Select, Stat, Text, useNow } from '../ui/kit'
import { Sir } from '../ui/art'
import { Glass, GlassFilm, Player } from '../ui/glass'
import { feedFilm, observed } from '../lib/film'
import { starterMood } from './home'

export function Starters() {
  const s = useApp(), now = useNow()
  return <Page title="Meine Starter" lead="Alle Sauerteige auf einen Blick." actions={<Btn kind="primary" icon="plus" href="#starterneu">Starter anlegen</Btn>}>
    {s.starters.length ? <div className="grid">{s.starters.map(x => { const m = starterMood(x, now); return <a key={x.id} className="card link starter" href={`#starter-${x.id}`}><Photo id={x.photo} alt={x.name} fallback={<Sir level={m.level} mood={m.mood} size={110} />} /><div><h2>{x.name}</h2><p>{STARTER_KINDS[x.kind].name}{x.born && ` · ${ageText(x.born, now)}`}</p><p className={m.hungry ? 'due' : ''}>{x.nextFeed ? (m.hungry ? 'Fütterung fällig' : `Füttern: ${when(x.nextFeed, now)}`) : 'Noch keine Fütterung'}</p></div></a> })}</div>
      : <Empty><Sir level={0.3} size={130} /><p>Hier wohnt noch niemand.</p><div className="row"><Btn kind="primary" href="#starterneu">Vorhandenen Starter anlegen</Btn><Btn href="#ansetzen">Neuen ansetzen</Btn></div></Empty>}
  </Page>
}
export function StarterForm({ id }: { id?: string }) {
  const s = useApp(), old = s.starters.find(x => x.id === id), [f, setF] = useState<Starter>(() => old ?? newStarter()), up = (p: Partial<Starter>) => setF({ ...f, ...p })
  const [err, setErr] = useState('')
  const save = () => {
    if (!f.name.trim()) { setErr('Dein Starter braucht noch einen Namen.'); return }
    if (f.born && f.born > isoDate()) { setErr('Das Geburtsdatum liegt in der Zukunft.'); return }
    const next = f.nextFeed ?? (f.lastFed ? f.lastFed + f.intervalH * HOUR : null)
    put('starters', { ...f, name: f.name.trim(), nextFeed: next }); toast('Gespeichert'); go(`starter-${f.id}`)
  }
  return <Page title={old ? `${old.name} bearbeiten` : 'Starter anlegen'} back={old ? `starter-${old.id}` : 'starter'}>
    <form className="form" onSubmit={e => { e.preventDefault(); save() }}>
      <Card title="Steckbrief"><div className="fields">
        <Text label="Name" value={f.name} onChange={name => up({ name })} placeholder="Zum Beispiel: Frieda" /><Text label="Geburtsdatum" type="date" value={f.born} onChange={born => up({ born })} />
        <Select label="Art" value={f.kind} onChange={k => { const d = STARTER_KINDS[k as StarterKind]; up({ kind: k as StarterKind, flour: d.flour || f.flour, flourType: d.type || f.flourType, hydration: d.hydration, ...(k === 'madre' ? { ratioFlour: 1, ratioWater: 0.5 } : {}) }) }} options={Object.entries(STARTER_KINDS).map(([k, v]) => [k, v.name])} />
        <Text label="Mehlsorte" value={f.flour} list={['Dinkel', 'Weizen', 'Roggen', 'Emmer', 'Einkorn']} onChange={flour => up({ flour })} /><Text label="Mehltype" value={f.flourType} list={['Vollkorn', '630', '812', '1050', '550', '1150']} onChange={flourType => up({ flourType })} />
        <Num label="Aktuelle Menge" unit="g" value={f.amount} max={20000} onChange={amount => up({ amount })} /><Num label="Hydration" unit="%" min={30} max={300} value={f.hydration} onChange={hydration => up({ hydration })} hint="Gleich viel Mehl und Wasser = 100 %" />
      </div><div className="row"><Photo id={f.photo} alt="Foto des Starters" /><PhotoBtn onPhoto={photo => up({ photo })}>{f.photo ? 'Foto ändern' : 'Foto hinzufügen'}</PhotoBtn></div></Card>
      <Card title="Pflege"><div className="fields">
        <Seg label="Aufbewahrungsort" value={f.location} onChange={location => up({ location, temp: location === 'kuehl' ? 5 : s.settings.roomTemp, intervalH: location === 'kuehl' ? 168 : 24, nextFeed: f.lastFed ? f.lastFed + (location === 'kuehl' ? 168 : 24) * HOUR : null })} options={[['raum', 'Raumtemperatur'], ['kuehl', 'Kühlschrank']]} />
        <Num label="Temperatur" unit="°C" min={0} max={40} value={f.temp} onChange={temp => up({ temp })} />
        <Num label="Mehlanteil je 1 Teil Starter" value={f.ratioFlour} min={0.1} max={50} onChange={ratioFlour => up({ ratioFlour })} /><Num label="Wasseranteil je 1 Teil Starter" value={f.ratioWater} min={0.1} max={50} onChange={ratioWater => up({ ratioWater })} />
        <Text label="Letzte Fütterung" type="datetime-local" value={f.lastFed ? toLocalInput(f.lastFed) : ''} onChange={v => { const t = v ? fromLocalInput(v) : null; up({ lastFed: t, nextFeed: t ? t + f.intervalH * HOUR : null }) }} />
        <Num label="Füttern alle" unit="Std." min={4} max={720} value={f.intervalH} onChange={intervalH => up({ intervalH, nextFeed: f.lastFed ? f.lastFed + intervalH * HOUR : f.nextFeed })} hint="Kühlschrank etwa 168 Std. (1 Woche)" />
        <Text label="Geplante nächste Fütterung" type="datetime-local" value={f.nextFeed ? toLocalInput(f.nextFeed) : ''} onChange={v => up({ nextFeed: v ? fromLocalInput(v) : null })} />
      </div><Check label="An Fütterungen erinnern" checked={f.remind} onChange={remind => up({ remind })} /><Area label="Persönliche Notizen" value={f.notes} onChange={notes => up({ notes })} /></Card>
      {err && <Note tone="warn">{err}</Note>}<div className="row"><Btn kind="primary" type="submit">Speichern</Btn><Btn href={old ? `#starter-${old.id}` : '#starter'}>Abbrechen</Btn></div>
    </form></Page>
}
export function StarterPage({ id }: { id: string }) {
  const s = useApp(), now = useNow(), x = s.starters.find(y => y.id === id)
  if (!x) return <Page title="Starter nicht gefunden" back="starter"><p>Diesen Starter gibt es nicht mehr.</p></Page>
  const m = starterMood(x, now), ms = x.born ? milestones(x.born, now) : null, hist = s.feedings.filter(f => f.starterId === id).sort((a, b) => b.at - a.at)
  const cal = () => { const start = x.nextFeed ?? now + x.intervalH * HOUR; void saveFile(`fuettern-${x.name}.ics`, toICS([{ uid: `f-${x.id}`, title: `${x.name} füttern`, start, end: start + 10 * 60000, everyHours: Math.round(x.intervalH), text: `Verhältnis 1:${fmt(x.ratioFlour, 1)}:${fmt(x.ratioWater, 1)} (Starter:Mehl:Wasser)`, alarmMin: s.settings.leadMin }]), 'text/calendar') }
  return <Page title={x.name} back="starter" lead={`${STARTER_KINDS[x.kind].name}${x.born ? ` · ${ageText(x.born, now)}` : ''}`} actions={<><Btn kind="primary" icon="jar" href={`#fuettern-${id}`}>Füttern</Btn><Btn icon="edit" href={`#starteredit-${id}`}>Bearbeiten</Btn></>}>
    {ms?.today && <Note>Heute ist ein besonderer Tag: <strong>{ms.today.label}</strong>. {x.name} lässt grüßen!</Note>}
    <div className="cols"><Card tone="sage"><div className="portrait"><Sir level={m.level} mood={m.mood} size={190} />{x.photo && <Photo id={x.photo} alt={`Foto von ${x.name}`} />}</div>
      <p>{x.lastFed ? <>Zuletzt gefüttert: <strong>{when(x.lastFed, now)}</strong><br />{m.peakAt! > now ? <>Höhepunkt voraussichtlich gegen <strong>{when(m.peakAt!, now)}</strong></> : 'Der geschätzte Höhepunkt ist vorbei.'}</> : 'Noch keine Fütterung eingetragen.'}</p><small>Der Füllstand im Bild ist eine Schätzung. Es zählt, was du im Glas siehst.</small></Card>
      <Card title="Steckbrief"><div className="stats"><Stat k="Mehl" v={`${x.flour} ${x.flourType}`} /><Stat k="Menge" v={`${fmtG(x.amount)} g`} /><Stat k="Hydration" v={`${fmt(x.hydration)} %`} /><Stat k="Verhältnis" v={`1:${fmt(x.ratioFlour, 1)}:${fmt(x.ratioWater, 1)}`} /><Stat k={x.location === 'kuehl' ? 'im Kühlschrank' : 'bei Raumtemperatur'} v={`${fmt(x.temp, 1)} °C`} /><Stat k="Nächste Fütterung" v={x.nextFeed ? when(x.nextFeed, now) : '–'} /></div>{x.notes && <p className="pre">{x.notes}</p>}<div className="row"><Btn small icon="week" onClick={cal}>Wiederkehrende Erinnerung in den Kalender</Btn></div></Card></div>
    {ms && <Card title="Meilensteine"><p>Als Nächstes: <strong>{ms.next.label}</strong> am {date(ms.next.date)}</p><ul className="marks">{ms.past.slice(0, 8).map(p => <li key={p.label} className={p.birthday ? 'bd' : ''}><strong>{p.label}</strong><small>{date(p.date)}</small></li>)}</ul></Card>}
    <Card title="Fotos im Verlauf" actions={<PhotoBtn onPhoto={pid => patch('starters', id, { gallery: [...x.gallery, { id: pid, at: Date.now() }] })} />}>{x.gallery.length ? <div className="photos">{[...x.gallery].reverse().map(g => <figure key={g.id}><Photo id={g.id} alt={`${x.name} am ${date(g.at)}`} /><figcaption>{date(g.at)} <button className="lnk" onClick={() => patch('starters', id, { gallery: x.gallery.filter(y => y.id !== g.id) })}>Entfernen</button></figcaption></figure>)}</div> : <p>Halte fest, wie sich {x.name} entwickelt.</p>}</Card>
    <Card title="Fütterungshistorie">{hist.length ? <div className="scroll"><table><thead><tr><th>Wann</th><th>Starter</th><th>Mehl</th><th>Wasser</th><th>Hydration</th><th>Notiz</th><th /></tr></thead><tbody>{hist.map(h => <tr key={h.id}><td>{when(h.at, now)}</td><td>{fmtG(h.seed)} g</td><td>{fmtG(h.flour)} g<small>{h.mix.map(p => h.mix.length > 1 ? `${p.pct} % ${p.name}` : p.name).join(', ')}</small></td><td>{fmtG(h.water)} g</td><td>{fmt(h.hydration)} %</td><td>{h.note}</td><td><button className="lnk" aria-label="Fütterung löschen" onClick={() => remove('feedings', h.id, 'Fütterung')}><Icon n="trash" size={18} /></button></td></tr>)}</tbody></table></div> : <p>Noch leer. Nach der ersten Fütterung erscheint sie hier.</p>}</Card>
    <Btn kind="danger" icon="trash" onClick={() => { remove('starters', id, x.name); go('starter') }}>Starter löschen</Btn>
  </Page>
}
const RATIOS: [number, number][] = [[1, 1], [2, 2], [3, 3], [5, 5], [10, 10]]
export function Feed({ id }: { id: string }) {
  const s = useApp(), [sid, setSid] = useState(id || s.starters[0]?.id || ''), st = s.starters.find(x => x.id === sid)
  const [mode, setMode] = useState<'starter' | 'total'>('total'), [amount, setAmount] = useState(150), [r, setR] = useState<[number, number]>(st ? [st.ratioFlour, st.ratioWater] : [2, 2])
  const [own, setOwn] = useState(!RATIOS.some(([a, b]) => a === r[0] && b === r[1])), [hyd, setHyd] = useState(st?.hydration ?? 100), [temp, setTemp] = useState(st?.location === 'raum' ? st.temp : s.settings.roomTemp)
  const [mix, setMix] = useState<FlourPart[]>([{ name: st ? `${st.flour} ${st.flourType}`.trim() : 'Dinkel 630', pct: 100 }]), [note, setNote] = useState(''), [at, setAt] = useState('')
  const res = calcFeeding({ mode, amount, flourParts: r[0], waterParts: r[1], starterHydration: hyd }), sum = mix.reduce((a, b) => a + b.pct, 0), ripe = ripenHours(r[0], temp)
  const pick = (v: string) => { setSid(v); const n = s.starters.find(x => x.id === v); if (n) { setR([n.ratioFlour, n.ratioWater]); setHyd(n.hydration); setMix([{ name: `${n.flour} ${n.flourType}`.trim(), pct: 100 }]); setOwn(!RATIOS.some(([a, b]) => a === n.ratioFlour && b === n.ratioWater)) } }
  const save = () => {
    if (!st) return
    const t = at ? fromLocalInput(at) : Date.now()
    if (t > Date.now() + 60000) { toast('Der Zeitpunkt liegt in der Zukunft.'); return }
    logFeeding(st, { at: t, seed: res.seed, flour: res.flour, water: res.water, total: res.total, hydration: res.hydration, mix, temp, note: note.trim() }); toast(`${st.name} ist satt. Fütterung gespeichert.`); go(`starter-${st.id}`)
  }
  return <Page title="Sauerteig füttern" lead="Verhältnis immer in der Reihenfolge Starter : Mehl : Wasser."><div className="cols">
    <Card title="Eingaben">
      {s.starters.length > 0 && <Select label="Starter" value={sid} onChange={pick} options={s.starters.map(x => [x.id, x.name])} />}
      <div className="field"><span className="flabel">Fütterungsverhältnis</span><div className="chips">{RATIOS.map(([a, b]) => <button type="button" key={a} aria-pressed={!own && r[0] === a && r[1] === b} onClick={() => { setR([a, b]); setOwn(false) }}>1:{a}:{b}</button>)}<button type="button" aria-pressed={own} onClick={() => setOwn(true)}>Individuell</button></div></div>
      {own && <div className="fields"><Num label="Teile Mehl" value={r[0]} min={0.1} max={50} onChange={n => setR([n, r[1]])} /><Num label="Teile Wasser" value={r[1]} min={0.1} max={50} onChange={n => setR([r[0], n])} /></div>}
      <Seg label="Ich gebe an" value={mode} onChange={setMode} options={[['total', 'Gewünschte Gesamtmenge'], ['starter', 'Vorhandener Starter']]} />
      <div className="fields"><Num label={mode === 'total' ? 'Gesamtmenge danach' : 'Startermenge'} unit="g" min={1} max={20000} value={amount} onChange={setAmount} /><Num label="Hydration des Starters" unit="%" min={30} max={300} value={hyd} onChange={setHyd} /><Num label="Temperatur" unit="°C" min={4} max={40} value={temp} onChange={setTemp} /></div>
      <div className="field"><span className="flabel">Mehlmischung</span>{mix.map((p, i) => <div className="row mix" key={i}><input list="mehle" aria-label={`Mehl ${i + 1}`} value={p.name} onChange={e => setMix(mix.map((q, j) => j === i ? { ...q, name: e.target.value } : q))} /><Num label="Anteil" unit="%" max={100} value={p.pct} onChange={pct => setMix(mix.map((q, j) => j === i ? { ...q, pct } : q))} />{mix.length > 1 && <Btn small icon="x" label="Mehl entfernen" onClick={() => setMix(mix.filter((_, j) => j !== i))} />}</div>)}<Btn small icon="plus" onClick={() => setMix([...mix, { name: 'Roggen 1150', pct: Math.max(0, 100 - sum) }])}>Mehl hinzufügen</Btn></div>
      {Math.abs(sum - 100) > 0.5 && <Note tone="warn">Die Mehlanteile ergeben {fmt(sum, 1)} %, nicht 100 %.</Note>}
    </Card>
    <Card title="So viel brauchst du" tone="sage"><dl className="recipe-list"><div><dt>Sauerteigstarter</dt><dd>{fmtG(res.seed)} g</dd></div>{mix.map((p, i) => <div key={i}><dt>{p.name || 'Mehl'}</dt><dd>{fmtG((res.flour * p.pct) / 100)} g</dd></div>)}<div><dt>Wasser</dt><dd>{fmtG(res.water)} g</dd></div><div className="sum"><dt>Gesamt</dt><dd>{fmtG(res.total)} g</dd></div></dl>
      <Player auto={false} shots={feedFilm(res, mix.length > 1 ? 'Mehlmischung' : mix[0]?.name || 'Mehl', duration(Math.round(ripe * 4) * 15), fmtG)} render={x => <Glass shot={x} flour={mix[0]?.name ?? ''} label={`${x.title}: ${x.text}`} />} />
      <p>Hydration danach: <strong>{fmt(res.hydration)} %</strong><br />Höhepunkt geschätzt nach <strong>{duration(Math.round(ripe * 4) * 15)}</strong> bei {fmt(temp, 1)} °C</p>
      {st && mode === 'total' && res.seed > st.amount && <Note tone="warn">Du brauchst {fmtG(res.seed)} g, hinterlegt sind {fmtG(st.amount)} g. Wähle ein höheres Verhältnis oder eine kleinere Menge.</Note>}
      {st ? <><Text label="Zeitpunkt (leer = jetzt)" type="datetime-local" value={at} onChange={setAt} /><Text label="Notiz" value={note} onChange={setNote} placeholder="Geruch, Blasen, Auffälliges" /><Btn kind="primary" icon="check" disabled={Math.abs(sum - 100) > 0.5} onClick={save}>Fütterung speichern</Btn></> : <p><a href="#starterneu">Lege einen Starter an</a>, um Fütterungen zu speichern.</p>}
      <small>Schimmel, rosa oder orange Stellen? Nicht füttern, sondern <a href="#artikel-sicherheit">entsorgen</a>.</small></Card></div></Page>
}
const flourHint = (f: string) => /Roggen/i.test(f) ? 'Roggen kommt oft am schnellsten in Gang und ist sehr verlässlich.'
  : /Dinkel/i.test(f) ? 'Dinkel wird mild und nussig, wie Sir Gärt. Er reift schnell und mag regelmäßiges Futter.'
  : /Hartweizen/i.test(f) ? 'Hartweizen nimmt viel Wasser auf. Der Ansatz wird eher fest.'
  : /Weizen|Pizza/i.test(f) ? 'Weizen wird mild und eignet sich gut für helle Brote und Pizza.'
  : /Emmer|Einkorn/i.test(f) ? 'Emmer und Einkorn schmecken nussig, haben aber ein weiches Klebergerüst. Der Starter steigt oft weniger hoch, achte deshalb auch auf Blasen und Geruch.' : ''
function FlourPick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [own, setOwn] = useState(!FLOURS.includes(value))
  return <><Select label="Mehlsorte" value={own ? 'anderes' : value} onChange={v => { setOwn(v === 'anderes'); onChange(v === 'anderes' ? '' : v) }} options={[...FLOURS.map(f => [f, f] as [string, string]), ['anderes', 'Anderes Mehl']]} />
    {own && <Text label="Name des Mehls" value={value} placeholder="zum Beispiel Waldstaudenroggenmehl" onChange={onChange} />}
    <p>{flourHint(value)} {/vollkorn/i.test(value) ? 'Vollkorn bringt für den Start mehr Mikroorganismen und Nährstoffe mit.' : 'Tipp: Mit hellem Mehl dauert der Start oft länger. Leichter geht es, wenn du die ersten Tage Vollkornmehl nimmst und danach wechselst.'}</p></>
}
export function courseReady(c: Course) { const l = [...c.logs].sort((a, b) => a.at - b.at).slice(-3); return { rise: l.length === 3 && l.every(x => x.rise >= 100), bubbles: l.length > 0 && l.at(-1)!.bubbles >= 2, smell: l.length > 0 && l.at(-1)!.smell === 'angenehm säuerlich' } }
export function CoursePage() {
  const s = useApp(), c = s.course, [flour, setFlour] = useState('Dinkelvollkornmehl'), [log, setLog] = useState<Omit<CourseLog, 'id' | 'at' | 'day'>>({ rise: 0, bubbles: 1, smell: 'mehlig', note: '' })
  if (!c) return <Page title="Starter ansetzen" lead="In kleinen Schritten zum eigenen Sauerteig. Du brauchst Mehl, Wasser, ein Glas und etwas Geduld."><div className="cols"><Card title="Welches Mehl nimmst du?"><FlourPick value={flour} onChange={setFlour} /><Btn kind="primary" onClick={() => set(() => ({ course: { startedAt: Date.now(), flour: flour.trim() || 'Dinkelvollkornmehl', done: [], logs: [], remindHour: 9 } }))}>Kurs starten</Btn></Card><Card tone="sage"><Sir level={0.2} size={170} /><p>Rechne mit ein bis drei Wochen. Wie lange es dauert, hängt von Mehl und Wärme ab, nicht von deinem Talent.</p></Card></div><GlassFilm day={1} flour={flour.trim() || 'Mehl'} /></Page>
  const up = (p: Partial<Course>) => set(x => ({ course: { ...x.course!, ...p } })), day = Math.floor((new Date(isoDate()).getTime() - new Date(isoDate(c.startedAt)).getTime()) / 864e5) + 1
  const rd = courseReady(c), ready = rd.rise && rd.bubbles && rd.smell
  return <Page title="Starter ansetzen" lead={`Tag ${day} mit ${c.flour}`} actions={<Btn small icon="week" onClick={() => { const d = new Date(); d.setHours(c.remindHour, 0, 0, 0); if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1); void saveFile('starter-kurs.ics', toICS([{ uid: 'kurs-' + c.startedAt, title: 'Sauerteig-Kurs: füttern und beobachten', start: d.getTime(), end: d.getTime() + 6e5, everyHours: 24 }]), 'text/calendar') }}>Tägliche Erinnerung in den Kalender</Btn>}>
    <GlassFilm key={c.startedAt} day={day} flour={c.flour.trim() || 'Mehl'} />
    <div className="cols"><Card title="Deine Schritte"><ol className="course">{COURSE.map(k => { const d = c.done.includes(k.id); return <li key={k.id} className={d ? 'done' : k.day === Math.min(day, 8) ? 'now' : ''}><label><input type="checkbox" checked={d} onChange={() => up({ done: d ? c.done.filter(x => x !== k.id) : [...c.done, k.id] })} /><strong>Tag {k.day}{k.day === 8 && ' und weiter'}: {k.title}</strong></label><p>{k.text.replace(/(\d) (g|°C)/g, '$1\u00a0$2')}</p></li> })}</ol><details><summary>Mehl wechseln</summary><FlourPick value={c.flour} onChange={flour => up({ flour })} /><p>Mische das neue Mehl über zwei bis drei Fütterungen ein, damit sich der Starter umstellen kann.</p></details><Num label="Tägliche Erinnerung um" unit="Uhr" max={23} digits={0} value={c.remindHour} onChange={n => up({ remindHour: Math.round(n) })} /></Card>
      <div><Card title="Heute beobachtet"><Glass shot={observed(day, log.rise, log.bubbles)} flour={c.flour} label={`Dein Starter heute: ${fmt(log.rise)} % über der Markierung`} /><Num label="Anstieg seit der Fütterung" unit="%" max={400} value={log.rise} onChange={rise => setLog({ ...log, rise })} hint="Verdoppelt = 100 %" /><Seg label="Blasen" value={String(log.bubbles)} onChange={v => setLog({ ...log, bubbles: +v })} options={[['0', 'Keine'], ['1', 'Einzelne'], ['2', 'Viele'], ['3', 'Überall']]} /><Select label="Geruch" value={log.smell} onChange={smell => setLog({ ...log, smell })} options={['mehlig', 'angenehm säuerlich', 'stechend', 'unangenehm oder käsig', 'faulig'].map(x => [x, x])} /><Text label="Notiz" value={log.note} onChange={note => setLog({ ...log, note })} /><div className="row"><PhotoBtn onPhoto={photo => setLog({ ...log, photo })}>{log.photo ? 'Foto ausgewählt' : 'Foto hinzufügen'}</PhotoBtn><Btn kind="primary" onClick={() => { up({ logs: [...c.logs, { ...log, id: uid(), at: Date.now(), day }] }); setLog({ rise: 0, bubbles: 1, smell: 'mehlig', note: '' }); toast('Beobachtung gespeichert') }}>Eintragen</Btn></div>
        {log.smell === 'faulig' && <Note tone="warn">Fauliger Geruch, Schimmel oder rosa Verfärbungen: bitte entsorgen und mit sauberem Glas neu beginnen.</Note>}</Card>
        <Card title="Ist er backbereit?" tone="sage"><ul className="ready"><li className={rd.rise ? 'ok' : ''}><Icon n={rd.rise ? 'check' : 'x'} />Dreimal in Folge mindestens verdoppelt</li><li className={rd.bubbles ? 'ok' : ''}><Icon n={rd.bubbles ? 'check' : 'x'} />Viele Blasen</li><li className={rd.smell ? 'ok' : ''}><Icon n={rd.smell ? 'check' : 'x'} />Angenehm säuerlicher Geruch</li></ul><p>{ready ? 'Sieht sehr gut aus! Dein Starter ist vermutlich bereit für sein erstes Brot.' : READY_RULES}</p>{ready && <Btn kind="primary" onClick={() => { const n = newStarter({ name: 'Mein Starter', born: isoDate(c.startedAt), ...starterFromFlour(c.flour) }); put('starters', n); set(() => ({ course: null })); toast('Glückwunsch! Gib ihm noch einen Namen.'); go(`starteredit-${n.id}`) }}>Als Starter übernehmen</Btn>}</Card></div></div>
    <Card title="Entwicklung">{c.logs.length ? <div className="growth">{[...c.logs].sort((a, b) => a.at - b.at).map(l => <div key={l.id}><Photo id={l.photo} alt={`Starter an Tag ${l.day}`} /><strong>Tag {l.day}</strong><span className="bar"><i style={{ width: `${Math.min(100, l.rise / 2)}%` }} /></span><small>+{fmt(l.rise)} %, {l.smell}{l.note && ` · ${l.note}`}</small></div>)}</div> : <p>Noch keine Einträge.</p>}</Card>
    <Btn kind="danger" onClick={() => { const old = c; set(() => ({ course: null })); toast('Kurs beendet', () => set(() => ({ course: old }))) }}>Kurs abbrechen</Btn></Page>
}
export function Wake() {
  const s = useApp(), [k, setK] = useState<keyof typeof REVIVE>('reaktivieren'), g = REVIVE[k], p = s.revive[k], step = p?.step ?? -1
  const next = (i: number) => set(x => ({ revive: { ...x.revive, [k]: { step: i, at: Date.now() } } }))
  const due = useMemo(() => (p && step < g.steps.length && step > 0 && g.steps[step - 1]!.next ? p.at + g.steps[step - 1]!.next * HOUR : null), [p, step, g])
  return <Page title="Sir Gärt zum Aufwecken" lead="Trocknen, sichern und wieder zum Leben erwecken."><Seg label="Was möchtest du tun?" value={k} onChange={setK} options={[['reaktivieren', 'Reaktivieren'], ['trocknen', 'Trocknen'], ['sicherung', 'Sicherung anlegen']]} />
    <Card title={g.title}><p>{g.intro}</p>{step < 0 ? <Btn kind="primary" onClick={() => next(0)}>Loslegen</Btn> : <><ol className="course">{g.steps.map((x, i) => <li key={i} className={i < step ? 'done' : i === step ? 'now' : ''}><strong>{x.title}</strong><p>{x.text}</p>{i === step && <div className="row"><Btn kind="primary" icon="check" small onClick={() => { next(i + 1); if (x.next) { const end = Date.now() + x.next * HOUR; set(y => ({ timers: [...y.timers, { id: uid(), label: `${g.title}: ${g.steps[i + 1]?.title ?? 'prüfen'}`, endAt: end, durationMs: x.next * HOUR }] })); toast('Erinnerung als Timer angelegt') } }}>Erledigt</Btn></div>}</li>)}</ol>{step >= g.steps.length ? <Note>Geschafft! {k === 'reaktivieren' && <a href="#starterneu">Lege den Starter jetzt an.</a>}</Note> : due && <p>Nächster Schritt etwa {when(due)}</p>}<Btn small onClick={() => set(x => { const r = { ...x.revive }; delete r[k]; return { revive: r } })}>Zurücksetzen</Btn></>}</Card>
    <Card title="Sir Gärts Laden" tone="paper"><p>Hier entsteht ein kleiner Laden. Zurzeit kann nichts bestellt oder bezahlt werden.</p><ul className="shop">{SHOP.map(x => <li key={x}><strong>{x}</strong><small>in Vorbereitung</small></li>)}</ul></Card></Page>
}
export { Field }
