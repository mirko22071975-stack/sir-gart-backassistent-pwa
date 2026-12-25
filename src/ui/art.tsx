import { useId } from 'react'
import type { Product } from '../lib/types'

/** Sir Gärt: Weckglas mit Zylinder, Monokel und Schnurrbart. `level` 0..1 zeigt die geschätzte Triebhöhe. */
export function Sir({ level = 0.6, mood = 'gut', size }: { level?: number; mood?: 'gut' | 'hungrig' | 'fest'; size?: number }) {
  const id = useId(), y = 232 - 40 - level * 92
  return (
    <svg className="sir" width={size} viewBox="0 0 220 270" role="img" aria-label="Sir Gärt, ein Sauerteigglas mit Zylinder, Monokel und Schnurrbart">
      <defs><clipPath id={id}><path d="M52 92h116q8 12 8 28v106q0 18-18 18H62q-18 0-18-18V120q0-16 8-28z" /></clipPath></defs>
      <ellipse cx="110" cy="250" rx="82" ry="9" fill="#2b1d12" opacity=".25" />
      <path d="M44 170q-26 2-24 30M176 170q26 2 24-26" fill="none" stroke="#4a3426" strokeWidth="6" strokeLinecap="round" />
      <circle cx="201" cy="140" r="7" fill="#f3e3c5" stroke="#4a3426" strokeWidth="3" /><circle cx="20" cy="203" r="7" fill="#f3e3c5" stroke="#4a3426" strokeWidth="3" />
      <path d="M52 92h116q8 12 8 28v106q0 18-18 18H62q-18 0-18-18V120q0-16 8-28z" fill="#eef3e6" />
      <g clipPath={`url(#${id})`}>
        <g className="dough" style={{ transform: `translateY(${y}px)` }}>
          <path d="M30 10q20-14 42-6t40-2 40 2 40 4v200H30z" fill="#ecd3a4" /><path d="M140 0q30-2 52 8v200h-34z" fill="#dcbb84" opacity=".7" />
          {[[62, 22, 5], [84, 14, 3.5], [150, 20, 6], [128, 12, 3], [58, 60, 4], [160, 56, 4.5], [72, 96, 6], [148, 92, 5], [108, 108, 4], [92, 78, 3]].map(([x, cy, r], i) => <circle key={i} cx={x} cy={cy} r={r} className="sirbub" style={{ animationDelay: `${(i % 5) * 0.25}s` }} fill="#fbeccb" stroke="#cfa869" strokeWidth="1.5" />)}
        </g>
      </g>
      <path d="M52 92h116q8 12 8 28v106q0 18-18 18H62q-18 0-18-18V120q0-16 8-28z" fill="none" stroke="#4a3426" strokeWidth="4.5" />
      <path d="M57 122v88" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".75" />
      <rect x="44" y="80" width="132" height="15" rx="6" fill="#b04f2c" stroke="#4a3426" strokeWidth="4" />
      <path d="M50 78q60 9 120 0l-6-9H56z" fill="#2f3b2f" /><path d="M71 71 67 20q43-12 86 0l-4 51q-39 8-78 0z" fill="#3c4b3b" /><path d="M70 60q40 9 80 0l1-13q-41 8-82 0z" fill="#b04f2c" /><path d="M134 17q10 1 19 3l-4 51-16 3z" fill="#2b372b" />
      <g className="blink"><circle cx="86" cy="142" r="6" fill="#2b1d12" /><circle cx="88" cy="140" r="2" fill="#fff" />
      <circle cx="134" cy="142" r="6" fill="#2b1d12" /><circle cx="136" cy="140" r="2" fill="#fff" /></g>
      <circle cx="134" cy="142" r="17" fill="#fff" fillOpacity=".25" stroke="#c08a2d" strokeWidth="4" /><path d="M150 150q10 22 4 44" fill="none" stroke="#c08a2d" strokeWidth="2.5" />
      <path d={mood === 'hungrig' ? 'M76 128l16 5' : 'M76 129q8-7 18-2'} stroke="#4a3426" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M110 167c-8-12-26-8-30 0-4 7-12 6-15 1 1 15 22 19 34 10q6-4 11-5 5 1 11 5c12 9 33 5 34-10-3 5-11 6-15-1-4-8-22-12-30 0z" fill="#4a3426" />
      {mood === 'hungrig' ? <ellipse cx="110" cy="190" rx="7" ry="6" fill="#6b2d1b" /> : <path d="M97 187q13 12 26 0" stroke="#6b2d1b" strokeWidth="4" fill="none" strokeLinecap="round" />}
      <path d="m110 222-22-11v22zM110 222l22-11v22z" fill="#b04f2c" stroke="#4a3426" strokeWidth="3" strokeLinejoin="round" /><circle cx="110" cy="222" r="5" fill="#8c3c20" stroke="#4a3426" strokeWidth="2.5" />
      {mood === 'fest' && [[20, 40, '#b04f2c'], [194, 60, '#c08a2d'], [36, 84, '#8ba07c'], [186, 24, '#8ba07c'], [12, 110, '#c08a2d']].map(([x, cy, c], i) => <rect key={i} x={x} y={cy} width="9" height="9" fill={String(c)} transform={`rotate(${i * 25} ${x} ${cy})`} />)}
    </svg>
  )
}
const C = { crust: '#b06a34', dark: '#8a4d24', light: '#dfa667', crumb: '#f3dcae', line: '#fbeed0' }
/** Schlichte Illustration als Platzhalter, bis ein eigenes Foto hinterlegt ist. */
export function BakeArt({ product, category }: { product: Product; category: string }) {
  const rest = category === 'Resteverwertung'
  const shapes = () => {
    if (rest) return <><g transform="rotate(-8 100 70)">{[0, 1, 2].map(i => <rect key={i} x={48 + i * 36} y={40 + i * 5} width="34" height="34" rx="4" fill={i % 2 ? C.crust : C.light} />)}{[0, 1, 2].map(i => <path key={i} d={`M${56 + i * 36} ${52 + i * 5}h.1m16 0h.1m-8 12h.1`} stroke={C.dark} strokeWidth="4" strokeLinecap="round" />)}</g><path d="M52 92h96l-8 14H60z" fill="#8ba07c" /></>
    if (product === 'pizza') return <><circle cx="100" cy="68" r="46" fill={C.crust} /><circle cx="100" cy="66" r="44" fill={C.light} /><circle cx="100" cy="66" r="35" fill="#b8472a" />{[[84, 54, 9], [116, 60, 10], [96, 84, 9], [120, 84, 6], [78, 76, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={C.line} />)}<path d="M100 48q10 4 6 14-10-3-6-14zM88 70q-10 0-12 8 9 3 12-8zM112 74q9 2 9 11-9-1-9-11z" fill="#55704a" /></>
    if (product === 'focaccia') return <><path d="M34 52h132l8 46H26z" fill={C.dark} /><path d="M34 46h132l8 42H26z" fill={C.light} />{[[56, 58], [86, 56], [118, 58], [146, 57], [48, 76], [80, 75], [112, 77], [146, 76]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="6" ry="4" fill={C.crust} />)}<path d="M66 68l10-6M100 68l12-3M130 66l10 4" stroke="#55704a" strokeWidth="4" strokeLinecap="round" /></>
    if (product === 'baguette' || product === 'ciabatta') return <g transform="rotate(-14 100 70)">{[0, 1].map(i => <g key={i} transform={`translate(${i * 8} ${i * 30})`}><rect x="24" y="36" width="144" height="26" rx="13" fill={C.dark} /><rect x="24" y="33" width="144" height="24" rx="12" fill={C.crust} />{[0, 1, 2, 3].map(k => <path key={k} d={`M${46 + k * 30} 51l18-12`} stroke={C.line} strokeWidth="5" strokeLinecap="round" />)}</g>)}</g>
    if (product === 'broetchen') return <>{[[66, 78], [134, 80], [100, 54]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y! + 4} rx="35" ry="24" fill={C.dark} /><ellipse cx={x} cy={y} rx="35" ry="24" fill={C.crust} /><path d={`M${x! - 18} ${y! - 5}q18-9 36 0`} stroke={C.line} strokeWidth="6" strokeLinecap="round" fill="none" /></g>)}</>
    if (product === 'pancakes') return <>{[0, 1, 2, 3].map(i => <g key={i}><rect x={52 - (i % 2) * 3} y={86 - i * 14} width="98" height="16" rx="8" fill={C.crust} /><rect x={52 - (i % 2) * 3} y={84 - i * 14} width="98" height="9" rx="4.5" fill={C.light} /></g>)}<rect x="88" y="32" width="24" height="11" rx="2" fill={C.line} /><path d="M80 46q22 8 46-1l3 26q-5 8-7 0l-2-14q-20 6-40-11z" fill="#8a4d24" opacity=".75" /><ellipse cx="100" cy="107" rx="68" ry="7" fill="#8ba07c" /></>
    if (product === 'suess') return <>{[[72, 66], [130, 74]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="33" fill={C.crust} /><path d={`M${x} ${y}m-4 0a6 6 0 1 1 10 5a14 14 0 1 1 5-16a22 22 0 1 1-34 20`} fill="none" stroke={C.line} strokeWidth="6" strokeLinecap="round" /></g>)}</>
    if (product === 'roggenbrot' || product === 'vollkornbrot') return <><path d="M34 60q0-22 24-22h84q24 0 24 22v42H34z" fill={C.dark} /><path d="M34 56q0-22 24-22h60q22 0 22 22v46H34z" fill="#9a6236" /><path d="M118 34h22q26 0 26 24v44h-26V56q0-20-22-22z" fill="#6f3f1e" />{[[56, 58], [80, 50], [104, 60], [66, 78], [96, 82], [122, 76], [50, 90]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4" ry="2.5" fill={C.line} opacity=".8" />)}</>
    return <><ellipse cx="100" cy="80" rx="72" ry="36" fill={C.dark} /><path d="M28 76q2-46 72-46t72 46q-10 28-72 28T28 76z" fill={C.crust} /><path d="M28 76q2-46 72-46 14 0 26 2-68 6-76 64-20-6-22-20z" fill={C.light} opacity=".55" /><path d="M58 82q34-40 84-32" stroke={C.line} strokeWidth="8" strokeLinecap="round" fill="none" /><path d="M118 80l14-10M126 90l16-12M96 92l12-9" stroke={C.line} strokeWidth="4" strokeLinecap="round" /></>
  }
  return <svg className="art" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="130" fill="var(--art)" /><path d="M0 104h200v26H0z" fill="var(--wood)" /><path d="M0 104h200" stroke="var(--wood-d)" strokeWidth="2" /><ellipse cx="100" cy="110" rx="74" ry="7" fill="#2b1d12" opacity=".25" />{shapes()}</svg>
}
