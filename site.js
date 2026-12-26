// The film, and the sentence for AI assistants.
const $ = s => document.querySelector(s), cinema = $('#cinema'), show = $('.reel video'), sound = $('#sound'), small = matchMedia('(max-width: 900px)').matches, HOSTED = window.HOSTS || ['/media/']

// gets the film going. When nothing new arrives for three seconds, the other place is asked, and it goes on from there
function roll(v) {
  if (v.ready) return; v.ready = true; let k = 0, was = -1, spot = 0, still = 0; const go = () => { const on = !v.paused || v.wanted; v.src = HOSTED[k % HOSTED.length] + (small ? 'film-s.mp4' : 'film.mp4') + (k > 1 ? '?' + k : ''); if (spot > 0) v.addEventListener('loadedmetadata', () => { v.currentTime = spot }, { once: true }); if (on) v.play().catch(() => {}) }, again = () => { if (++k > 5) return; still = 0; was = -1; go() }
  v.onerror = again; v.onplay = () => { v.wanted = true }; v.onpause = () => { if (v.readyState > 2) v.wanted = false }; v.ontimeupdate = () => { if (v.currentTime > 0) spot = v.currentTime }; go()
  setInterval(() => { if (!v.wanted || v.readyState > 2) { still = 0; return } const got = v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0; if (got > was) { was = got; still = 0 } else if (++still > 2) again() }, 1000)
}

// on the page it starts by itself, silent, as soon as most of it can be seen, and rests when it can't. Not for people who want less motion or less data
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion') || navigator.connection?.saveData; let rests = false
const label = (t, on = true) => { sound.textContent = t; sound.hidden = !on }
sound.onclick = () => { roll(show); show.muted = false; show.volume = 1; show.currentTime = 0; show.play().catch(() => {}); label('', false) }
show.addEventListener('volumechange', () => { if (!show.muted && show.volume) label('', false) }); show.addEventListener('ended', () => { show.muted = false; show.wanted = false; show.load(); /* back to the first picture */ label('Watch it again') }); show.addEventListener('playing', () => label('Turn on the sound', show.muted))
if (calm) { roll(show); label('Play the film') }
else { show.muted = true; new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { o.disconnect(); show.preload = 'auto'; roll(show) } }, { rootMargin: '60% 0px' }).observe(show)
  new IntersectionObserver(l => { const e = l[l.length - 1]; if (e.intersectionRatio >= .6) { if (show.ended || show.seen && !rests) return; show.seen = true; rests = false; roll(show); show.play().catch(e => { if (e.name === 'NotAllowedError' && show.paused) label('Play the film') }) } else if (e.intersectionRatio < .25 && !show.paused) { rests = true; show.pause() } }, { threshold: [0, .25, .6] }).observe(show) }

$('#film').onclick = () => { const v = cinema.querySelector('video'); roll(v); cinema.showModal(); v.play().catch(() => {}) }; $('#shut').onclick = () => cinema.close(); cinema.onclose = () => cinema.querySelector('video').pause(); cinema.onclick = e => { if (e.target === cinema) cinema.close() }
const copy = $('#copy'); copy.onclick = () => navigator.clipboard.writeText($('#ask').textContent).then(() => { copy.textContent = 'Copied'; setTimeout(() => copy.textContent = 'Copy', 1800) }, () => getSelection().selectAllChildren($('#ask')))
