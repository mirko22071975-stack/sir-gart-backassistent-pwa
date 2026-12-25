import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

/** Schreibt den Service Worker mit allen gebauten Dateien, damit die App offline startet. */
const serviceWorker = () => ({
  name: 'sir-gaert-sw', apply: 'build' as const,
  closeBundle() {
    const root = 'dist', walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
    const files = walk(root).filter(f => !f.endsWith('sw.js')).sort(), h = createHash('sha256'), tpl = readFileSync('sw.template.js', 'utf8')
    h.update(tpl); for (const f of files) { h.update(f); h.update(readFileSync(f)) }
    writeFileSync(join(root, 'sw.js'), tpl.replace('__VERSION__', h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(['./', ...files.map(f => './' + relative(root, f).split('\\').join('/'))])))
  },
})
export default defineConfig({ base: './', plugins: [react(), serviceWorker()], build: { target: 'es2022' } })
