// Makes dist/: puts styles, scripts and the tiny pictures straight into the pages, and lets everything heavy come from jsDelivr, which hands out the files of this repository.
// Vercel gets stuck after about 100 KB with some internet providers. It stays the second place to ask: see HOSTS in stage.js.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'
fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync('dist'); for (const f of ['media', 'fonts', 'docs', 'install.md', 'llms.txt', 'robots.txt', 'sitemap.xml', '404.html', 'index.html']) fs.cpSync(f, 'dist/' + f, { recursive: true })
const read = f => fs.readFileSync(f, 'utf8')

// jsDelivr keeps files of one commit forever, so the pages name the commit that last changed media/. Push that one before going online.
if (fs.existsSync('.git')) { const at = execFileSync('git', ['log', '-1', '--format=%H', '--', 'media'], { encoding: 'utf8' }).trim(); if (at !== read('media-at.txt').trim()) fs.writeFileSync('media-at.txt', at + '\n'); if (execFileSync('git', ['status', '--porcelain', '--', 'media'], { encoding: 'utf8' })) console.warn('media/ has changes that are not committed: jsDelivr does not know them yet') }
{ let all = 0; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else { const n = fs.statSync(p).size; all += n; if (n > 19.5e6) console.warn(p + ' is too big for jsDelivr (20 MB)') } } }; walk('media'); if (all > 48.5e6) console.warn(`media/ has ${(all / 1e6).toFixed(1)} MB. jsDelivr refuses projects over 50 MB: make something smaller`) }
const far = `https://cdn.jsdelivr.net/gh/dogonloop/dog-on-loop-tv-website@${read('media-at.txt').trim()}/media/`, near = '/media/'

// when jsDelivr can't be reached, every picture and clip on the page changes over to this server
const swap = `<link rel="preconnect" href="https://cdn.jsdelivr.net"><script>window.HOSTS = ${JSON.stringify([far, near])}; (() => { const own = () => { for (const m of document.querySelectorAll('img, source, video')) if (!m.closest('#stage')) for (const a of ['src', 'srcset', 'poster']) { const v = m.getAttribute(a); if (v && v.includes(HOSTS[0])) m.setAttribute(a, v.replaceAll(HOSTS[0], HOSTS[1])) } }; addEventListener('error', e => { const m = e.target; if (m.tagName === 'IMG' && !m.closest('#stage') && m.src.startsWith(HOSTS[0])) own() }, true); addEventListener('DOMContentLoaded', () => { const t = new Image(); t.onerror = own; t.src = HOSTS[0] + 'dog.png' }) })()</script>`

for (const p of ['dist/index.html', 'dist/docs/index.html', 'dist/404.html']) {
  let s = read(p).replace(/(<link rel="preload" as="image" href=| src=| srcset=| poster=| data-srcset=)"([^"]+)"/g, (all, a, v) => /dog\.png|\.svg/.test(v) ? all : `${a}"${v.replace(/(^|[\s,])\/media\//g, `$1${far}`)}"`)
  if (p !== 'dist/404.html') s = s.replace('<meta name="viewport"', () => (p === 'dist/index.html' ? swap.replace('<script>', () => `<script>window.TINY = ${JSON.stringify(JSON.parse(read('tiny.json')))}; `) : swap) + '\n<meta name="viewport"')
  fs.writeFileSync(p, s.replace('<link rel="stylesheet" href="/style.css">', () => `<style>\n${read('style.css')}</style>`).replace(/<script src="\/(\w+)\.js"><\/script>/g, (_, n) => `<script>\n${read(n + '.js')}</script>`))
}
console.log('ready', fs.statSync('dist/index.html').size, far)
