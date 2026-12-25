// Erzeugt die App-Icons aus dem Maskottchen: npm run build, dann node e2e/icons.mjs
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const srv = await preview({ preview: { port: 4179 } }), b = await chromium.launch(), p = await b.newPage()
await p.goto('http://localhost:4179/'); const svg = await p.locator('.hero .sir').evaluate(e => { e.querySelector('.dough').setAttribute('transform', 'translate(0 118)'); e.querySelector('.dough').removeAttribute('style'); e.setAttribute('width', '100%'); return e.outerHTML })
for (const [name, size, pad, r] of [['icon-192', 192, 9, 18], ['icon-512', 512, 9, 18], ['icon-maskable-512', 512, 19, 0], ['apple-touch-icon', 180, 11, 0]]) {
  await p.setViewportSize({ width: size, height: size })
  await p.setContent(`<body style="margin:0;background:transparent"><div style="width:100vw;height:100vh;box-sizing:border-box;display:grid;place-items:center;background:#47593f;border-radius:${r}%;padding:${pad}%"><div style="width:82%;line-height:0">${svg}</div></div>`)
  await p.screenshot({ path: `public/${name}.png`, omitBackground: true })
}
await b.close(); await srv.close(); process.exit(0)
