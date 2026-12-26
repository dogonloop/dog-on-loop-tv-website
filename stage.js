// One TV that stays for the whole story. The scroll position decides where it is; nothing here grabs the wheel.
(() => {
  const $ = s => document.querySelector(s), story = $('#story'); if (!story) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement; let wanted = false; try { wanted = localStorage.motion === 'on' } catch { /* then not */ }
  if (calm.matches && !wanted) { root.classList.remove('js'); const n = $('#still-note'); n.hidden = false; n.querySelector('button').onclick = () => { try { localStorage.motion = 'on' } catch { /* only this time then */ } location.reload() }; return } // the device asks for less motion
  if (calm.matches) root.classList.add('motion')
  const stage = $('#stage'), tv = $('#tv'), phone = $('#phone'), room = $('#room'), lit = $('#lit'), glow = $('#glow'), cv = $('#opening'), ink = cv.getContext('2d'), top = $('.top'), reel = $('.reel'), scenes = [...document.querySelectorAll('.scene')], N = 96, SPOT = { x: .6381, y: .46223, w: .37178 } // the TV's place in the room picture
  const HOSTS = window.HOSTS || ['/media/'], TINY = window.TINY || {}; let host = 0; const from = (f, k) => HOSTS[host] + f + (k > 1 ? '?' + k : ''), flip = h => { if (h === host) host = (host + 1) % HOSTS.length } // two places have the same files. When one gets stuck, everything after that comes from the other
  const clamp = v => Math.max(0, Math.min(1, v)), ease = k => k * k * k * (k * (k * 6 - 15) + 10), mix = (a, b, k) => a + (b - a) * k

  // where the TV (x, y: its middle, w: how wide) and the phone are. Parts of the window; h: never wider than this part of its height allows
  const wide = {
    better: { x: .5, y: .425, w: .66, h: .62 }, walls: { x: .665, y: .5, w: .56, h: .74, turn: -6 }, tonight: { x: .335, y: .5, w: .56, h: .74, turn: 6 }, sing: { x: .665, y: .5, w: .56, h: .74, turn: -6 },
    remote: { x: .315, y: .48, w: .49, h: .66, turn: 5, phone: { x: .585, y: .54, h: .74, turn: -6 } }, send: { x: .685, y: .47, w: .49, h: .66, turn: -5, phone: { x: .425, y: .53, h: .82, turn: 7 } }, photos: { x: .315, y: .48, w: .49, h: .66, turn: 5, phone: { x: .585, y: .54, h: .74, turn: -6 } },
    install: { x: .5, y: .36, w: .46, h: .5 }
  }, tall = {
    better: { x: .5, y: .3, w: .94, h: .5 }, walls: { x: .52, y: .3, w: .92, h: .5, turn: -5 }, tonight: { x: .48, y: .3, w: .92, h: .5, turn: 5 }, sing: { x: .52, y: .3, w: .92, h: .5, turn: -5 },
    remote: { x: .48, y: .25, w: .92, h: .5, turn: 4, phone: { x: .76, y: .43, h: .36, turn: -6 } }, send: { x: .52, y: .25, w: .92, h: .5, turn: -4, phone: { x: .27, y: .43, h: .38, turn: 6 } }, photos: { x: .48, y: .25, w: .92, h: .5, turn: 4, phone: { x: .76, y: .43, h: .36, turn: -6 } },
    install: { x: .5, y: .3, w: .86, h: .5 }
  }
  const CLIP = { better: ['home'], walls: ['walls'], tonight: ['discover'], sing: ['karaoke'], remote: ['tv-remote', 'ph-remote'], send: ['tv-send', 'ph-send'], photos: ['tv-photos', 'ph-photos'], install: ['install'] }
  const LIGHT = { boring: '#26303f', wake: '#3f6cb0', better: '#3f6cb0', walls: [[0, '#8d7a4c'], [2.6, '#b03a34'], [5.1, '#c0703a'], [7.7, '#3f9c8c'], [10.3, '#a83a70'], [12.8, '#c04a50'], [15.3, '#b8739a']], tonight: '#4a6fa5', sing: '#a8485e', remote: '#3f6cb0', send: '#a87440', photos: '#8a7f6a', install: '#b57c35' }

  // ---- the plan: at which scroll position which pose holds
  let W, H, small, keys, wake, end; const pose = {}
  function plan() {
    W = stage.clientWidth; H = stage.clientHeight; small = W < 901 && H > W * .8; const y0 = story.offsetTop, P = small ? tall : wide, box = small ? W * .94 / SPOT.w : Math.max(W, H * 16 / 9), at = small ? [W / 2, H * .36] : [(W - box) / 2 + SPOT.x * box, (H - box * 9 / 16) / 2 + SPOT.y * box * 9 / 16]
    room.style.width = box + 'px'; room.style.height = box * 9 / 16 + 'px'; room.style.left = -SPOT.x * box + 'px'; room.style.top = -SPOT.y * box * 9 / 16 + 'px'; tv.style.width = (pose.base = Math.min(W * (small ? .94 : .66), H * .74 * 16 / 9)) + 'px'; phone.style.height = (pose.tall = H * (small ? .4 : .82)) + 'px'; pose.spot = SPOT.w * box
    const full = p => { const w = Math.min(p.w * W, p.h * H * 16 / 9), f = p.phone; return { x: p.x * W, y: p.y * H, w, turn: p.turn || 0, room: 0, px: (f ? f.x : p.x) * W, py: f ? f.y * H : H * 1.6, ph: f ? f.h * H : H * (small ? .36 : .74), pturn: f ? f.turn : -14 } }
    const hang = { x: at[0], y: at[1], w: pose.spot, turn: 0, room: 1, px: W * .6, py: H * 1.6, ph: H * .7, pturn: -14 }; keys = []; scenes.forEach((s, i) => {
      const t = s.offsetTop, h = s.offsetHeight, from = Math.max(0, t - H * (s.previousElementSibling?.matches('.reel') ? 1.05 : .3)), to = t + h - H * .78; if (s.id === 'boring') keys.push([0, hang], [H * .06, hang]); else if (s.id === 'wake') { wake = [H * .06, to]; const near = full(P.better); keys.push([to, { ...near, y: small ? near.y : H * .48, w: near.w * .92, room: 1, py: H * 1.6 }]) }
      else { const p = full(P[s.id]); if (!P[s.id].phone) { const n = scenes[i + 1] && P[scenes[i + 1].id]; p.px = (n && n.phone ? n.phone.x : P.photos.phone.x) * W } keys.push([from, p], [i === scenes.length - 1 ? 1e9 : to, p]) } s.from = from; s.to = s.id === 'boring' ? H * .16 : i === scenes.length - 1 ? 1e9 : to; s.words = s.querySelector('.words')
    }); end = story.offsetHeight - H
  }
  const F = ['x', 'y', 'w', 'turn', 'room', 'px', 'py', 'ph', 'pturn']
  function where(y) { let i = 0; while (i < keys.length - 2 && y >= keys[i + 1][0]) i++; const [a, p] = keys[i], [b, q] = keys[i + 1], k = b > a ? ease(clamp((y - a) / (b - a))) : 1; for (const f of F) pose[f] = mix(p[f], q[f], k) }

  for (const m of room.querySelectorAll('img')) { let k = 0, age = 0; const t = setInterval(() => { if (!m.currentSrc) return; if (m.complete && m.naturalWidth || k > 5) return clearInterval(t); if (!m.complete && ++age % 6) return; k++; flip(m.currentSrc.startsWith(HOSTS[0]) ? 0 : 1); const f = m.currentSrc.replace(/.*\/|\?.*/g, ''); m.parentNode.querySelector('source')?.remove(); m.src = from(f, k) }, 500) } // a tiny preview is in the page already; the sharp one is asked for again when it is missing or stuck for three seconds

  // ---- the opening: one picture for every bit of scrolling, forwards and backwards
  const pics = [], more = []; let shown = -1
  function draw(i) { let k = i; while (k >= 0 && !(pics[k] && pics[k].ready)) k--; if (k === shown) return; shown = k; if (k < 0) { ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720) } else ink.drawImage(pics[k], 0, 0, 1280, 720) }
  function load() {
    const slow = navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType)), d = small || slow ? 'opening-s' : 'opening'; if (small || slow) { cv.width = 800; cv.height = 450; ink.scale(.625, .625) }
    const order = [...Array(N).keys()].sort((a, b) => (a % 8 ? a % 4 ? a % 2 ? 3 : 2 : 1 : 0) - (b % 8 ? b % 4 ? b % 2 ? 3 : 2 : 1 : 0) || a - b); let at = 0 // every eighth first: then it moves at once, only less finely
    const next = () => { if (at >= N) return; if (at >= N / 8 && goal > wake[1] + H || at >= N / 4 && goal === 0 && scrollY === 0) { more.push(next); return } /* the rest only for those who scroll into it */ const i = order[at++], m = pics[i] = new Image(); let t, free = false; const on = () => { clearTimeout(t); if (!free) { free = true; next() } }; m.fetchPriority = i % 8 ? 'low' : 'auto'; m.onload = () => { m.ready = true; shown = -2; wakeUp(); on() }; const go = k => { const h = host, again = () => { clearTimeout(t); flip(h); if (!free) { free = true; next() } if (k < 5) go(k + 1) }; m.onerror = again; m.src = from(`${d}/${String(i + 1).padStart(3, '0')}.webp`, k); t = setTimeout(again, 3000) }; go(0) } // what gets stuck is asked for again
    for (let k = 0; k < 8; k++) next()
  }
  const LIT = [0, .04, .1, .12, .11, .12, .13, .12, .1, .09, .1, .5, .95, 1, 1, 1] // how much light the opening gives the room, from its first to its last picture

  // ---- the clips
  const screens = [...tv.querySelectorAll('video')], glass = [...phone.querySelectorAll('video')], nap = t => new Promise(r => setTimeout(r, t)); let scene = '', tvNow = null, phNow = null
  const stills = {}, still = n => stills[n] ??= new Promise(done => { const m = new Image(); let t; const go = k => { const h = host, again = () => { clearTimeout(t); flip(h); if (k < 5) go(k + 1) }; m.onload = () => { clearTimeout(t); done(m.src) }; m.onerror = again; m.src = from(`first/${n}.webp`, k); t = setTimeout(again, 2500) }; go(0) })
  function aim(v, n) { // never an empty screen: a tiny picture that is in the page already, then the sharp one, then the clip as soon as enough of it has arrived
    if (v.clip === n) return; v.clip = n; clearInterval(v.watch); v.removeAttribute('poster'); v.removeAttribute('src'); v.load(); v.style.backgroundImage = TINY[n] ? `url(${TINY[n]})` : ''; still(n).then(u => { if (v.clip === n) v.poster = u }); v.preload = 'auto'
    let k = 0, was = 0, spot = -1, h; const go = at => { h = host; v.src = from(n + '.mp4', k); v.load(); if (at > 0) v.addEventListener('loadedmetadata', () => { v.currentTime = at }, { once: true }); if (v.classList.contains('on')) v.play().catch(() => {}) }, again = () => { if (v.clip !== n || k > 5) return; const at = v.currentTime; k++; flip(h); was = 0; go(at) }; v.onerror = () => { if (v.getAttribute('src')) again() }; go(0)
    v.watch = setInterval(() => { const got = v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0, on = v.classList.contains('on') && !v.paused; if (got > was || v.readyState > 2 && !(on && v.currentTime === spot)) { was = got; spot = v.currentTime; return } spot = v.currentTime; if (v.readyState < 3) again() }, 2500) // nothing new has arrived: ask the other place, and go on from there
  }
  const idle = (set, now) => set[0] === now ? set[1] : set[0]
  async function put(set, now, n) { if (now && now.clip === n) { now.currentTime = 0; return now } const v = idle(set, now); aim(v, n); if (v.currentTime > .05) v.currentTime = 0; if (v.readyState < 3) await Promise.race([new Promise(r => v.addEventListener('canplay', r, { once: true })), nap(350)]); return v }
  function wait(set, now, n) { const v = idle(set, now); if (!v.classList.contains('on')) aim(v, n) } // the next one loads behind the one that plays
  const swap = (set, v) => { for (const o of set) { o.classList.toggle('on', o === v); if (o !== v) setTimeout(() => { if (!o.classList.contains('on')) o.pause() }, 500) } }
  async function play(id) {
    if (id === scene) return; scene = id; light(id); const c = CLIP[id]; if (!c) { swap(screens, null); tvNow = null; return } const [a, b] = await Promise.all([put(screens, tvNow, c[0]), c[1] ? put(glass, phNow, c[1]) : null]); if (id !== scene || !a) return; a.play().catch(() => {}); swap(screens, tvNow = a); if (b) { b.play().catch(() => {}); swap(glass, phNow = b) } const n = scenes[scenes.findIndex(s => s.id === id) + 1]; if (n) setTimeout(() => { if (scene !== id) return; const [x, z] = CLIP[n.id]; wait(screens, tvNow, x); if (z && c[1]) wait(glass, phNow, z) }, 900); if (!c[1] && n && CLIP[n.id]?.[1]) put(glass, phNow, CLIP[n.id][1]).then(v => { if (v && scene === id) swap(glass, phNow = v) }) // the phone comes in with its screen on
  }
  function light(id, t) { const l = LIGHT[id], c = Array.isArray(l) ? (l.filter(x => x[0] <= (t || 0)).pop() || l[0])[1] : l; if (!c || c === light.now) return; light.now = c; const [a, b] = glow.children, next = a.className ? b : a; next.style.color = c; next.className = 'on'; (next === a ? b : a).className = '' } // two layers fade into each other: a colour that changes slowly would have to be painted again and again
  setInterval(() => { if (scene === 'walls' && tvNow) light('walls', tvNow.currentTime); if (CLIP[scene]?.[1] && tvNow && phNow && !phNow.paused && Math.abs(tvNow.currentTime - phNow.currentTime) > .12) tvNow.currentTime = phNow.currentTime }, 250)

  // ---- drawing
  let y = 0, goal = 0, runs = false, ready = false
  function paint() {
    where(y); const q = clamp((y - wake[0]) / (wake[1] - wake[0])), s = pose.w / pose.base, r = pose.w / pose.spot, l = q * (LIT.length - 1), a = Math.floor(l); draw(Math.round(q * (N - 1)) - (q <= 0 ? 1 : 0))
    room.parentNode.style.transform = `translate3d(${pose.x}px,${pose.y}px,0) scale(${r})`; room.style.opacity = pose.room; room.style.visibility = pose.room < .005 ? 'hidden' : ''; lit.style.opacity = mix(LIT[a], LIT[Math.min(a + 1, LIT.length - 1)], l - a)
    tv.style.transform = `translate3d(${pose.x}px,${pose.y}px,0) translate(-50%,-50%) perspective(1800px) rotateY(${pose.turn}deg) scale(${s})`; phone.style.transform = `translate3d(${pose.px}px,${pose.py}px,0) translate(-50%,-50%) perspective(1500px) rotateY(${pose.pturn}deg) scale(${pose.ph / pose.tall})`; phone.style.visibility = pose.py - pose.ph / 2 > H ? 'hidden' : ''
    glow.style.transform = `translate3d(${pose.x}px,${pose.y}px,0) translate(-50%,-50%) scale(${pose.w / 1000})`; glow.style.opacity = (1 - pose.room) * .42; for (const s of scenes) if (s.words) { const o = Math.min(s.id === 'boring' ? 1 : clamp((y - s.from + H * .1) / (H * .14)), clamp((s.to + H * .13 - y) / (H * .13))); if (s.shown !== o) { s.words.style.opacity = s.shown = o; s.words.style.pointerEvents = o > .5 ? '' : 'none' /* still there for search engines and screen readers */ } } /* they go before the TV moves */ top.classList.toggle('past', scrollY > end + H * .5)
  }
  function step() { const d = goal - y; y = Math.abs(d) < .4 ? goal : y + d * .16; paint(); if (y !== goal) requestAnimationFrame(step); else runs = false }
  function wakeUp() { if (ready && !runs) { runs = true; requestAnimationFrame(step) } }
  function scroll() { goal = Math.max(0, scrollY - story.offsetTop); if (more.length && goal > 0 && goal <= wake[1] + H) for (const f of more.splice(0)) f(); let id = 'boring'; for (const s of scenes) if (goal >= s.from - H * .12) id = s.id; if (id === 'wake' || id === 'boring') id = goal > wake[1] + H * .05 ? 'better' : id; const sheet = reel && goal > reel.offsetTop && goal < reel.offsetTop + reel.offsetHeight - H * .9; /* the film covers the stage */ if (goal > end + H * .9 || sheet) { for (const v of [...screens, ...glass]) v.pause(); scene = 'gone' } else play(id); wakeUp() }
  function size() { plan(); scroll(); if (!ready) { ready = true; y = goal; paint() } else wakeUp() }
  size(); addEventListener('scroll', scroll, { passive: true }); let was = innerWidth; addEventListener('resize', () => { if (small && innerWidth === was) return; /* only the address bar moved */ was = innerWidth; size() }); // the dark room comes first. The rest follows a moment later, or at once when somebody moves
  let begun = false; const begin = () => { if (begun) return; begun = true; for (const e of ['scroll', 'pointermove', 'touchstart', 'keydown']) removeEventListener(e, begin); lit.src = from(matchMedia('(max-width: 900px)').matches ? 'room-on-s.webp' : 'room-on.webp', 0); load(); wait(screens, null, 'home'); for (const n of Object.values(CLIP).flat()) still(n) }; for (const e of ['scroll', 'pointermove', 'touchstart', 'keydown']) addEventListener(e, begin, { passive: true }); if (scrollY > 0) begin(); addEventListener('load', () => { size(); setTimeout(begin, 1500) }); calm.addEventListener('change', () => location.reload())
})()
