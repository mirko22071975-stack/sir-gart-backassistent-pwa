import { useState } from 'react'
import { go } from '../lib/router'
import { DAY, HOUR, MIN, isoDate, parseDate, uid, when } from '../lib/util'
import { ageText, milestones } from '../lib/age'
import { ripenHours, riseLevel } from '../lib/feeding'
import { nextStep } from '../lib/planner'
import { clock, isOver, isPaused, left } from '../lib/timers'
import type { Starter } from '../lib/types'
import { say } from '../data/content'
import { newStarter, patch, set, toast, useApp } from '../store'
import { Btn, Card, Icon, Page, useNow } from '../ui/kit'
import { Sir } from '../ui/art'

export const TILES: [string, string, string, string][] = [
  ['starter', 'jar', 'Meine Starter', 'Pflegen und verfolgen'], ['plan', 'plan', 'Backplaner', 'Vom Wunschtermin zurück'], ['timer', 'timer', 'Backtimer', 'Mehrere gleichzeitig'],
  ['rezepte', 'book', 'Meine Rezepte', 'Sir Gärts Rezeptbuch'], ['tagebuch', 'diary', 'Backtagebuch', 'Aus jedem Brot lernen'], ['rechner', 'calc', 'Sauerteigrechner', 'Hydration und Mengen'],
  ['pizza', 'pizza', 'Pizza-Assistent', 'Passend zu deinem Ofen'], ['hilfe', 'help', 'Backprobleme erkennen', 'Ursachen eingrenzen'], ['wissen', 'learn', 'Sir Gärt erklärt', 'Grundlagen und Mehlkunde'],
  ['einkauf', 'cart', 'Einkaufsliste', 'Was noch fehlt'], ['woche', 'week', 'Wochenplanung', 'Backen und füttern'], ['vorrat', 'pantry', 'Vorratskammer', 'Was ist da?'],
  ['reste', 'leaf', 'Resteverwertung', 'Zu gut für die Tonne'], ['kosten', 'euro', 'Backkosten', 'Was kostet mein Brot?'], ['ansetzen', 'sprout', 'Starter ansetzen', 'Kurs für den Anfang'], ['aufwecken', 'wake', 'Sir Gärt aufwecken', 'Trocknen und sichern'],
]
export const Tiles = ({ list = TILES }: { list?: typeof TILES }) => (
  <nav className="tiles" aria-label="Bereiche">{list.map(([to, i, a, b]) => <a key={to} href={`#${to}`}><span className="ic"><Icon n={i} /></span><span><strong>{a}</strong><small>{b}</small></span></a>)}</nav>
)
export function starterMood(s: Starter, now: number) {
  const hungry = s.nextFeed !== null && s.nextFeed <= now, party = !!s.born && !!milestones(s.born, now).today
  const peak = ripenHours(s.ratioFlour, s.location === 'kuehl' ? 5 : s.temp)
  return { hungry, party, level: s.lastFed ? riseLevel((now - s.lastFed) / HOUR, peak) : 0.25, mood: party ? 'fest' as const : hungry ? 'hungrig' as const : 'gut' as const, peakAt: s.lastFed ? s.lastFed + peak * HOUR : null }
}
export function Home() {
  const s = useApp(), now = useNow(s.timers.length ? 1000 : 30_000), day = Math.floor(now / DAY)
  const st = [...s.starters].sort((a, b) => (a.nextFeed ?? Infinity) - (b.nextFeed ?? Infinity))[0]
  const m = st && starterMood(st, now), active = s.projects.filter(p => p.status === 'aktiv')
  const tasks: { at: number; title: string; sub: string; to: string; icon: string }[] = []
  for (const x of s.starters) if (x.nextFeed) tasks.push({ at: x.nextFeed, title: `${x.name} füttern`, sub: `1:${Math.round(x.ratioFlour * 10) / 10}:${Math.round(x.ratioWater * 10) / 10}`.replace(/\./g, ','), to: `fuettern-${x.id}`, icon: 'jar' })
  for (const p of active) { const n = nextStep(p.steps); if (n) tasks.push({ at: n.start, title: n.title, sub: p.name, to: `projekt-${p.id}`, icon: 'plan' }) }
  for (const w of s.week) if (!w.done && w.date >= isoDate(now - 7 * DAY)) tasks.push({ at: parseDate(w.date).getTime() + 9 * HOUR, title: w.title, sub: 'Wochenplan', to: 'woche', icon: 'week' })
  if (s.course && s.course.done.length < 8) tasks.push({ at: Math.max(s.course.startedAt, parseDate(isoDate(now)).getTime() + s.course.remindHour * HOUR), title: 'Starter-Kurs fortsetzen', sub: `${s.course.done.length} von 8 Schritten`, to: 'ansetzen', icon: 'sprout' })
  tasks.sort((a, b) => a.at - b.at)
  const bakingToday = active.some(p => p.steps.some(x => x.key === 'bake' && isoDate(x.start) === isoDate(now)))
  const speech = !st ? 'Guten Tag! Ich bin Sir Gärt. Wollen wir uns kennenlernen?' : m!.party ? say('fest', day) : m!.hungry ? say('hungrig', day) : bakingToday ? say('backen', day) : active.length ? say('warten', day) : say('ruhe', day)
  if (!s.onboarded) return <Welcome />
  return (
    <main id="inhalt" className="page home">
      <section className="hero">
        <div className="hero-pic"><Sir level={m?.level ?? 0.4} mood={m?.mood} /><div className="shelf" /></div>
        <div className="hero-txt">
          <p className="bubble">{speech}</p>
          <h1>{st ? st.name : 'Willkommen zurück'}</h1>
          {st ? <><p>{[st.born && ageText(st.born, now), s.starters.length > 1 && `${s.starters.length} Starter`].filter(Boolean).join(' · ') || 'Dein Sauerteigstarter'}</p>
            <p className="next">{st.nextFeed ? <>Nächste Fütterung: <strong>{m!.hungry ? 'jetzt fällig' : when(st.nextFeed, now)}</strong></> : 'Noch keine Fütterung eingetragen'}</p>
            {m!.party && <p className="next">Heute: <strong>{milestones(st.born, now).today!.label}</strong></p>}</> : <p>Lege deinen ersten Starter an oder setze einen neuen an.</p>}
          <div className="row cta"><Btn kind="primary" icon="plan" href="#plan">Neues Backprojekt starten</Btn><Btn kind="second" icon="jar" href={st ? `#fuettern-${st.id}` : '#starterneu'}>{st ? 'Sauerteig füttern' : 'Starter anlegen'}</Btn></div>
        </div>
      </section>
      <div className="cols">
        <Card title="Als Nächstes">{tasks.length ? <ul className="tasks">{tasks.slice(0, 5).map((t, i) => <li key={i}><a href={`#${t.to}`}><span className="ic"><Icon n={t.icon} /></span><span><strong>{t.title}</strong><small>{t.sub}</small></span><time className={t.at < now ? 'due' : ''}>{t.at < now ? 'fällig' : when(t.at, now)}</time></a></li>)}</ul> : <p>Alles erledigt. Plane dein nächstes Brot oder trag eine Fütterung ein.</p>}</Card>
        <Card title="Heute backen" actions={<a href="#projekte">Alle Projekte</a>}>
          {active.length ? active.slice(0, 3).map(p => { const d = p.steps.filter(x => x.done).length; return <a key={p.id} className="proj" href={`#projekt-${p.id}`}><strong>{p.name}</strong><span className="bar" role="img" aria-label={`${d} von ${p.steps.length} Schritten erledigt`}><i style={{ width: `${(d / p.steps.length) * 100}%` }} /></span><small>{d} von {p.steps.length} Schritten · fertig {when(Math.max(...p.steps.map(x => x.end)), now)}</small></a> }) : <p>Gerade ist nichts im Ofen. <a href="#plan">Ein Projekt planen</a></p>}
          {s.timers.map(t => <a key={t.id} className="mini-timer" href="#timer"><Icon n="timer" size={18} />{t.label}<b className={isOver(t, now) ? 'due' : ''}>{isOver(t, now) ? 'abgelaufen' : clock(left(t, now))}{isPaused(t) && ' (Pause)'}</b></a>)}
        </Card>
      </div>
      <Tiles />
    </main>
  )
}
function Welcome() {
  const adopt = () => {
    const st = newStarter({ name: 'Sir Gärt', born: '2026-08-10', kind: 'dinkel', flour: 'Dinkel', flourType: '630' })
    set(s => ({ onboarded: true, starters: [...s.starters, st] })); toast('Sir Gärt ist eingezogen. Trag gleich seine letzte Fütterung ein.'); go(`fuettern-${st.id}`)
  }
  const start = (to: string) => { set(() => ({ onboarded: true })); go(to) }
  return (
    <main id="inhalt" className="page home">
      <section className="hero welcome">
        <div className="hero-pic"><Sir level={0.75} /><div className="shelf" /></div>
        <div className="hero-txt"><p className="bubble">Guten Tag! Mehl, Wasser und Geduld. Mehr braucht es manchmal nicht.</p><h1>Sir Gärt</h1><p>Natürlich fermentiert. Einfach besser backen.</p><p>Womit möchtest du anfangen?</p>
          <div className="choices">
            <button onClick={() => start('starterneu')}><strong>Ich habe einen Starter</strong><small>Mit Name, Mehl und letzter Fütterung anlegen</small></button>
            <button onClick={() => start('ansetzen')}><strong>Ich möchte einen ansetzen</strong><small>Schritt für Schritt durch die ersten Tage</small></button>
            <button onClick={adopt}><strong>Ich habe Sir Gärt</strong><small>Dinkelstarter vom 10. August 2026 übernehmen</small></button>
            <button onClick={() => start('start')}><strong>Erst einmal umsehen</strong><small>Rezepte, Rechner und Wissen</small></button>
          </div></div>
      </section>
    </main>
  )
}
const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
export function Week() {
  const s = useApp(), [off, setOff] = useState(0), [txt, setTxt] = useState(''), now = Date.now()
  const d0 = new Date(now), mon = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - ((d0.getDay() + 6) % 7) + off * 7)
  const [sel, setSel] = useState(isoDate(now))
  const days = DAYS.map((n, i) => ({ n, iso: isoDate(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i)) }))
  return (
    <Page title="Wochenplanung" lead="Was wird wann gebacken, und wann haben deine Starter Hunger?" actions={<><Btn small icon="back" label="Vorige Woche" onClick={() => setOff(off - 1)} /><Btn small onClick={() => setOff(0)}>Diese Woche</Btn><Btn small onClick={() => setOff(off + 1)}>Nächste</Btn></>}>
      <div className="week">{days.map(d => {
        const inDay = (ms: number) => isoDate(ms) === d.iso
        const feeds = s.starters.flatMap(x => { const l: number[] = []; if (x.nextFeed) for (let t = x.nextFeed, k = 0; k < 60 && isoDate(t) <= d.iso; t += x.intervalH * HOUR, k++) if (inDay(t)) l.push(t); return l.length ? [`${x.name} füttern`] : [] })
        const bakes = s.projects.filter(p => p.status === 'aktiv').flatMap(p => p.steps.filter(x => x.key === 'bake' && inDay(x.start)).map(x => ({ p, x })))
        return <section key={d.iso} className={`day${d.iso === isoDate(now) ? ' today' : ''}`}><h2>{d.n} <span>{parseDate(d.iso).getDate()}.{parseDate(d.iso).getMonth() + 1}.</span></h2>
          {bakes.map(b => <a key={b.x.id} className="ev bake" href={`#projekt-${b.p.id}`}>{b.p.name} backen</a>)}{feeds.map((f, i) => <span key={i} className="ev">{f}</span>)}
          {s.week.filter(w => w.date === d.iso).map(w => <span key={w.id} className={`ev own${w.done ? ' done' : ''}`}><label><input type="checkbox" checked={w.done} onChange={() => patch('week', w.id, { done: !w.done })} />{w.title}</label><button aria-label={`${w.title} löschen`} onClick={() => set(x => ({ week: x.week.filter(y => y.id !== w.id) }))}><Icon n="x" size={16} /></button></span>)}
        </section> })}</div>
      <Card title="Eintrag hinzufügen"><form className="row grow" onSubmit={e => { e.preventDefault(); if (!txt.trim() || !sel) return; set(x => ({ week: [...x.week, { id: uid(), date: sel, title: txt.trim(), done: false }] })); setTxt('') }}><input aria-label="Tag" type="date" value={sel} onChange={e => setSel(e.target.value)} /><input aria-label="Was hast du vor?" placeholder="Zum Beispiel: Dinkelbrötchen für den Brunch" value={txt} onChange={e => setTxt(e.target.value)} /><Btn kind="primary" type="submit" icon="plus">Eintragen</Btn></form></Card>
    </Page>
  )
}
export { MIN }
