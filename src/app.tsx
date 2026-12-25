import { useEffect, useRef } from 'react'
import { useRoute } from './lib/router'
import { t } from './lib/i18n'
import { chime, notify, unlockAudio } from './lib/platform'
import { due } from './lib/timers'
import { MIN } from './lib/util'
import { dropToast, getState, set, storageOk, toast, useApp, useToasts } from './store'
import { Btn, FlourList, Icon, Page } from './ui/kit'
import { Home, Week } from './pages/home'
import { CoursePage, Feed, StarterForm, StarterPage, Starters, Wake } from './pages/starter'
import { PizzaPage, PlanPage, ProjectPage, Projects, Timers } from './pages/bake'
import { Leftovers, RecipeForm, RecipePage, Recipes } from './pages/recipes'
import { Calc, Costs, Pantry, Shopping } from './pages/tools'
import { ArticlePage, Diary, EntryForm, Help, Learn } from './pages/learn'
import { SHOW_LEGAL } from './data/legal'
import { Imprint, Privacy } from './pages/legal'
import { About, Admin, Community, More, Plans, SettingsPage } from './pages/misc'

const NAV: [string, string, string, string[]][] = [['start', 'home', 'Start', []], ['plan', 'plan', 'Planen', ['projekte', 'projekt', 'pizza', 'woche']], ['timer', 'timer', 'Timer', []], ['rezepte', 'book', 'Rezepte', ['rezept', 'rezeptneu', 'rezeptedit', 'reste']], ['mehr', 'more', 'Mehr', ['starter', 'starteredit', 'starterneu', 'fuettern', 'ansetzen', 'aufwecken', 'rechner', 'kosten', 'vorrat', 'einkauf', 'tagebuch', 'eintrag', 'eintragneu', 'hilfe', 'wissen', 'artikel', 'einstellungen', 'ueber', 'tarife', 'community', 'betreiber']]]
const SIDE: [string, string, string, string[]][] = [NAV[0]!, ['starter', 'jar', 'Starter', ['starteredit', 'starterneu', 'fuettern', 'ansetzen', 'aufwecken']], NAV[1]!, NAV[2]!, NAV[3]!, ['tagebuch', 'diary', 'Tagebuch', ['eintrag', 'eintragneu', 'hilfe']], ['rechner', 'calc', 'Rechner', ['kosten']], ['vorrat', 'pantry', 'Vorrat', ['einkauf']], ['wissen', 'learn', 'Wissen', ['artikel']], ['mehr', 'more', 'Mehr', ['einstellungen', 'ueber', 'tarife', 'community', 'betreiber']]]

function screen(page: string, arg: string) {
  switch (page) {
    case 'start': return <Home />
    case 'starter': return arg ? <StarterPage key={arg} id={arg} /> : <Starters />
    case 'starterneu': return <StarterForm key="neu" />
    case 'starteredit': return <StarterForm key={arg} id={arg} />
    case 'fuettern': return <Feed key={arg} id={arg} />
    case 'ansetzen': return <CoursePage />
    case 'aufwecken': return <Wake />
    case 'plan': return <PlanPage key={arg} id={arg} />
    case 'projekte': return <Projects />
    case 'projekt': return <ProjectPage key={arg} id={arg} />
    case 'timer': return <Timers />
    case 'pizza': return <PizzaPage />
    case 'rechner': return <Calc />
    case 'rezepte': return <Recipes />
    case 'rezept': return <RecipePage key={arg} id={arg} />
    case 'rezeptneu': return <RecipeForm key="neu" />
    case 'rezeptedit': return <RecipeForm key={arg} id={arg} />
    case 'reste': return <Leftovers />
    case 'tagebuch': return <Diary />
    case 'eintragneu': return <EntryForm key="neu" />
    case 'eintrag': return <EntryForm key={arg} id={arg} />
    case 'hilfe': return <Help key={arg} id={arg} />
    case 'wissen': return <Learn />
    case 'artikel': return <ArticlePage key={arg} id={arg} />
    case 'vorrat': return <Pantry />
    case 'einkauf': return <Shopping />
    case 'kosten': return <Costs />
    case 'woche': return <Week />
    case 'mehr': return <More />
    case 'einstellungen': return <SettingsPage />
    case 'ueber': return <About />
    case 'tarife': return <Plans />
    case 'community': return <Community />
    case 'betreiber': return <Admin />
    case 'impressum': if (SHOW_LEGAL) return <Imprint />; break
    case 'datenschutz': if (SHOW_LEGAL) return <Privacy />; break
  }
  return <Page title="Seite nicht gefunden" back="start"><p>Hier ist nur Mehlstaub.</p></Page>
}
/** Prüft jede Sekunde anhand gespeicherter Zielzeiten, was fällig ist. */
function tick() {
  const s = getState(), now = Date.now(), over = due(s.timers, now), lead = s.settings.leadMin * MIN
  const say = (title: string, body: string, tag: string) => { toast(`${title}: ${body}`); if (s.settings.notify) void notify(title, body, tag) }
  if (over.length) { set(x => ({ timers: x.timers.map(t => (over.some(o => o.id === t.id) ? { ...t, notified: true } : t)) })); for (const o of over) say(o.label, 'Zeit ist um', o.id); if (s.settings.sound) chime(); navigator.vibrate?.([200, 100, 200]) }
  const marks: [string, string, string][] = []
  for (const p of s.projects) if (p.status === 'aktiv') for (const x of p.steps) { const k = `${x.id}@${x.start}`; if (!x.done && x.hands && x.start - lead <= now && x.start > now - 30 * MIN && !s.notified.includes(k)) marks.push([k, x.title, p.name]) }
  for (const x of s.starters) if (x.remind && x.nextFeed && x.nextFeed - lead <= now) { const k = `${x.id}@${x.nextFeed}`; if (!s.notified.includes(k)) marks.push([k, x.name, 'Zeit für mein Frühstück! Du solltest mich füttern.']) }
  if (marks.length) { set(x => ({ notified: [...x.notified, ...marks.map(m => m[0])].slice(-300) })); for (const [k, a, b] of marks) say(a, b, k) }
}
const NavLinks = ({ items, page }: { items: typeof NAV; page: string }) => <>{items.map(([to, i, l, sub]) => <a key={to} href={`#${to}`} aria-current={page === to || (sub.includes(page) && !items.some(q => q[0] === page)) ? 'page' : undefined}><Icon n={i} /><span>{t(l)}</span></a>)}</>
export function App() {
  const s = useApp(), { page, arg } = useRoute(), toasts = useToasts(), first = useRef(true), over = s.timers.filter(x => x.notified && x.endAt <= Date.now()).length
  useEffect(() => { const i = setInterval(tick, 1000); const v = () => { if (!document.hidden) tick() }; document.addEventListener('visibilitychange', v); addEventListener('pointerdown', unlockAudio, { once: true }); return () => { clearInterval(i); document.removeEventListener('visibilitychange', v) } }, [])
  useEffect(() => { if (s.settings.theme === 'auto') { if (document.documentElement.dataset.own) { delete document.documentElement.dataset.theme; delete document.documentElement.dataset.own } } else { document.documentElement.dataset.theme = s.settings.theme; document.documentElement.dataset.own = '1' } }, [s.settings.theme])
  useEffect(() => { if (first.current) { first.current = false; return } scrollTo(0, 0); const h = document.querySelector<HTMLElement>('main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } }, [page, arg])
  const bare = !s.onboarded && page === 'start'
  return <><a className="skip" href="#inhalt" onClick={e => { e.preventDefault(); document.querySelector<HTMLElement>('main h1')?.focus() }}>Zum Inhalt springen</a>
    <div className={`shell${bare ? ' bare' : ''}`}>{!bare && <nav className="side" aria-label="Hauptnavigation"><a className="brand" href="#start">Sir Gärt</a><NavLinks items={SIDE} page={page} /></nav>}
      <div className="content">{!storageOk && <div className="banner" role="alert">Dieser Browser speichert gerade nichts dauerhaft. Bitte sichere deine Daten in den Einstellungen.</div>}{over > 0 && page !== 'timer' && <a className="banner over" href="#timer">{over === 1 ? 'Ein Timer ist abgelaufen' : `${over} Timer sind abgelaufen`}. Ansehen</a>}{screen(page, arg)}{SHOW_LEGAL && <footer className="legal"><a href="#impressum">Impressum</a><a href="#datenschutz">Datenschutz</a></footer>}</div></div>
    {!bare && <nav className="tabs" aria-label="Hauptnavigation"><NavLinks items={NAV} page={page} /></nav>}
    <FlourList /><div className="toasts" role="status" aria-live="polite">{toasts.map(x => <div key={x.id} className="toast"><span>{x.text}</span>{x.undo && <Btn small onClick={() => { x.undo!(); dropToast(x.id) }}>Rückgängig</Btn>}<button aria-label="Hinweis schließen" onClick={() => dropToast(x.id)}><Icon n="x" size={18} /></button></div>)}</div></>
}
