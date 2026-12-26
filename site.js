// The film, and the sentence for AI assistants.
const $ = s => document.querySelector(s), cinema = $('#cinema'), reel = $('#cinema video')
$('#film').onclick = () => { if (!reel.src) reel.src = '/media/film.mp4'; cinema.showModal(); reel.play().catch(() => {}) }; $('#shut').onclick = () => cinema.close(); cinema.onclose = () => reel.pause(); cinema.onclick = e => { if (e.target === cinema) cinema.close() }
const copy = $('#copy'); copy.onclick = () => navigator.clipboard.writeText($('#ask').textContent).then(() => { copy.textContent = 'Copied'; setTimeout(() => copy.textContent = 'Copy', 1800) }, () => getSelection().selectAllChildren($('#ask')))
