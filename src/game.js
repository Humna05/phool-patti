import { LEVELS, panelSvg, truckSvg } from './art.js'
import { makeLevel, mirror, par, stars } from './logic.js'

const $ = (id) => document.getElementById(id)
const panel = $('panel')
const HINT_COST = 3
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const place = (cell) => `row ${Math.floor(cell / SIZE) + 1}, column ${(cell % SIZE) + 1}`

const pictures = LEVELS.map((l) => 'data:image/svg+xml,' + encodeURIComponent(panelSvg(l)))
const SAVED = 'phool-patti-stars'
let level = 0
let SIZE = LEVELS[0].size
let picture = pictures[0]
let pixels
let state
const opposite = (cell) => mirror(cell, SIZE)

/** Best stars for each truck, kept on this device only. */
function bestStars() {
  try { return JSON.parse(localStorage.getItem(SAVED)) ?? {} } catch { return {} }
}
function keepStars(won) {
  const all = bestStars()
  all[LEVELS[level].name] = Math.max(won, all[LEVELS[level].name] ?? 0)
  try { localStorage.setItem(SAVED, JSON.stringify(all)) } catch { /* private browsing: nothing is kept */ }
}

/** Looks at the actual picture, so two tiles that look alike are both accepted. */
function fits(src, flip, cell) {
  if ((flip ? opposite(src) : src) === cell) return true
  const n = 24
  const wide = n * SIZE
  const at = (c, x, y) => 4 * ((Math.floor(c / SIZE) * n + y) * wide + (c % SIZE) * n + x)
  let gap = 0
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = at(src, flip ? n - 1 - x : x, y)
      const b = at(cell, x, y)
      for (let k = 0; k < 3; k++) gap += Math.abs(pixels[a + k] - pixels[b + k])
    }
  return gap / (n * n * 3) < 5
}

/* Sound: everything is synthesised, so there are no files to load. */
let audio
let soundOn = true
function tone(freq, at = 0, length = 0.5, type = 'triangle', loud = 0.16) {
  if (!soundOn) return
  audio ??= new (window.AudioContext ?? window.webkitAudioContext)()
  audio.resume()
  const t = audio.currentTime + at
  const o = audio.createOscillator()
  const g = audio.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(loud, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + length)
  o.connect(g).connect(audio.destination)
  o.start(t)
  o.stop(t + length)
  return o
}
function thump(at = 0) {
  const o = tone(150, at, 0.2, 'sine', 0.4)
  o?.frequency.exponentialRampToValueAtTime(55, audio.currentTime + at + 0.16)
}
// Notes climb with every tile put right.
const SCALE = [0, 1, 4, 5, 7, 8, 11, 12, 13, 16, 17, 19, 20, 23, 24, 25, 28, 29].map((s) => 220 * 2 ** (s / 12))
const pluck = (i, at = 0) => { tone(SCALE[i], at, 0.7); tone(SCALE[i] * 2, at, 0.35, 'sine', 0.06) }
function horn() {
  ;[4, 7, 9, 7, 9, 11, 9, 13].forEach((n, i) => { tone(SCALE[n], i * 0.15, 0.2, 'sawtooth', 0.08); tone(SCALE[n] * 1.5, i * 0.15, 0.2, 'square', 0.03); if (i % 2 === 0) thump(i * 0.15) })
}

const tileAt = (cell) => panel.querySelector(`[data-cell="${cell}"]`)
function paint(el, cell, piece) {
  el.dataset.cell = cell
  el.style.left = `${(cell % SIZE) * (100 / SIZE)}%`
  el.style.top = `${Math.floor(cell / SIZE) * (100 / SIZE)}%`
  const art = el.firstChild
  art.style.backgroundImage = `url("${picture}")`
  art.style.backgroundPosition = `${(piece.src % SIZE) * (100 / (SIZE - 1))}% ${Math.floor(piece.src / SIZE) * (100 / (SIZE - 1))}%`
  art.style.transform = piece.flip ? 'scaleX(-1)' : ''
  if (el.tagName === 'BUTTON') el.setAttribute('aria-label', `Loose tile at ${place(cell)}${piece.flip ? ', flipped' : ''}`)
}
function makeTile(cell, piece, loose) {
  const el = document.createElement(loose ? 'button' : 'div')
  el.className = loose ? 'tile' : 'tile fixed'
  el.append(Object.assign(document.createElement('span'), { className: 'art' }))
  paint(el, cell, piece)
  return el
}

function start(seed) {
  const pieces = makeLevel(seed, LEVELS[level], fits)
  state = { seed, pieces, best: par(pieces, SIZE), total: pieces.size, moves: 0, began: 0, hints: 0, over: false, picked: null }
  document.body.classList.remove('won')
  $('win').hidden = true
  $('play').hidden = false
  panel.replaceChildren(...Array.from({ length: SIZE * SIZE }, (_, c) =>
    pieces.has(c) ? makeTile(c, pieces.get(c), true) : makeTile(c, { src: c, flip: false }, false)))
  $('tip').textContent = 'Make both sides match, like a mirror. Drag a loose tile to swap it. Tap to flip it.'
  count()
}
function count() {
  $('left').textContent = state.pieces.size
  $('leftWord').textContent = state.pieces.size === 1 ? 'tile left' : 'tiles left'
  $('moves').textContent = state.moves
  $('moveWord').textContent = state.moves === 1 ? 'move' : 'moves'
}
function spend(cost = 1) {
  state.began ||= Date.now()
  state.moves += cost
}
function settle(cells) {
  for (const cell of cells) {
    const p = state.pieces.get(cell)
    if (!p || !fits(p.src, p.flip, cell)) continue
    state.pieces.delete(cell)
    const old = tileAt(cell)
    const el = makeTile(cell, { src: cell, flip: false }, false)
    el.classList.add('set')
    const focused = document.activeElement === old
    old.replaceWith(el)
    if (focused) panel.querySelector('button.tile')?.focus({ focusVisible: false })
    const done = state.total - state.pieces.size
    pluck(done - 1)
    navigator.vibrate?.(18)
    const tip = LEVELS[level].tips[done]
    if (tip) $('tip').textContent = tip
  }
  count()
  if (!state.pieces.size) finish()
}
function flip(cell) {
  const p = state.pieces.get(cell)
  if (!p || state.over) return
  p.flip = !p.flip
  spend()
  tone(520, 0, 0.09, 'sine', 0.1)
  paint(tileAt(cell), cell, p)
  settle([cell])
}
function swap(a, b) {
  const [ea, eb, pa, pb] = [tileAt(a), tileAt(b), state.pieces.get(a), state.pieces.get(b)]
  state.pieces.set(a, pb).set(b, pa)
  paint(ea, b, pa)
  paint(eb, a, pb)
  spend()
  thump()
  settle([b, a])
}

/* Touch and mouse */
let drag = null
const clearMarks = () => panel.querySelectorAll('.over,.twin').forEach((e) => e.classList.remove('over', 'twin'))
panel.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('button.tile')
  if (!el || drag || state.over || e.button) return
  e.preventDefault()
  el.focus({ focusVisible: false })
  unpick()
  drag = { el, id: e.pointerId, cell: +el.dataset.cell, x: e.clientX, y: e.clientY, box: panel.getBoundingClientRect(), moved: false, over: null }
  panel.setPointerCapture(e.pointerId)
})
panel.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x
  const dy = e.clientY - drag.y
  if (!drag.moved && Math.hypot(dx, dy) < 9) return
  drag.moved = true
  drag.el.classList.add('drag')
  drag.el.style.transform = `translate(${dx}px, ${dy}px)`
  const col = Math.floor(((e.clientX - drag.box.left) / drag.box.width) * SIZE)
  const row = Math.floor(((e.clientY - drag.box.top) / drag.box.height) * SIZE)
  const cell = col >= 0 && col < SIZE && row >= 0 && row < SIZE ? row * SIZE + col : null
  const over = cell !== drag.cell && state.pieces.has(cell) ? cell : null
  if (over === drag.over) return
  clearMarks()
  drag.over = over
  if (over !== null) {
    tileAt(over).classList.add('over')
    tileAt(opposite(over)).classList.add('twin')
  }
})
function drop(e, cancelled) {
  if (!drag || e.pointerId !== drag.id) return
  const d = drag
  drag = null
  clearMarks()
  d.el.classList.remove('drag')
  d.el.style.transform = ''
  if (cancelled) return
  if (!d.moved) flip(d.cell)
  else if (d.over !== null) swap(d.cell, d.over)
}
panel.addEventListener('pointerup', (e) => drop(e, false))
panel.addEventListener('pointercancel', (e) => drop(e, true))

/* Keyboard: Enter flips; Space picks a tile up, then Space on another swaps them. */
function unpick() {
  if (state.picked !== null) tileAt(state.picked)?.classList.remove('picked')
  state.picked = null
}
panel.addEventListener('keydown', (e) => {
  const el = e.target.closest('button.tile')
  if (!el || !['Enter', ' ', 'Escape'].includes(e.key)) return
  e.preventDefault()
  const cell = +el.dataset.cell
  const held = state.picked
  unpick()
  if (e.key === 'Enter') flip(cell)
  else if (e.key === ' ' && held === null) { state.picked = cell; el.classList.add('picked') }
  else if (e.key === ' ' && held !== cell) swap(held, cell)
})
// Screen readers send a click without any pointer events.
panel.addEventListener('click', (e) => { if (e.detail === 0 && !e.pointerType) { const el = e.target.closest('button.tile'); if (el) flip(+el.dataset.cell) } })

$('hint').onclick = () => {
  const cells = [...state.pieces.keys()]
  const cell = cells.find((c) => cells.some((o) => o !== c && [false, true].some((f) => fits(state.pieces.get(o).src, f, c)))) ?? cells[0]
  if (cell === undefined || state.over) return
  const from = cells.find((o) => [false, true].some((f) => fits(state.pieces.get(o).src, f, cell)))
  spend(HINT_COST)
  state.hints++
  count()
  panel.querySelectorAll('.hinted').forEach((e) => e.classList.remove('hinted'))
  for (const c of new Set([cell, from])) {
    tileAt(c).classList.add('hinted')
    setTimeout((el) => el.classList.remove('hinted'), 2400, tileAt(c))
  }
  $('tip').textContent = from === cell ? 'This tile is in the right place. Flip it. (3 moves used)' : 'Swap these two tiles. (3 moves used)'
}
$('again').onclick = () => start(state.seed)
$('next').onclick = () => { start(Math.floor(Math.random() * 1e9)); scrollTo(0, 0) }
$('trucks').onclick = () => {
  const best = bestStars()
  $('list').replaceChildren(...LEVELS.map((l, i) => {
    const b = document.createElement('button')
    const won = best[l.name] ?? 0
    b.innerHTML = `<img src="${pictures[i]}" alt=""><span><strong>${l.name}</strong>${l.level}, ${l.pairs.length} loose tiles</span><span class="stars" role="img" aria-label="${won ? `Best: ${won} of 3 stars` : 'Not finished yet'}">${'★'.repeat(won)}${'☆'.repeat(3 - won)}</span>`
    if (i === level) b.setAttribute('aria-current', 'true')
    b.onclick = () => { $('menu').close(); open(i) }
    return b
  }))
  $('menu').showModal()
}
$('close').onclick = () => $('menu').close()
$('menu').onclick = (e) => { if (e.target === $('menu')) $('menu').close() }
$('nextTruck').onclick = () => open(level + 1)
$('sound').onclick = () => { soundOn = !soundOn; $('sound').setAttribute('aria-pressed', soundOn); if (soundOn) pluck(4) }

function finish() {
  state.over = true
  const seconds = Math.round((Date.now() - state.began) / 1000)
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  const won = stars(state.moves, state.best)
  const truck = LEVELS[level]
  const round = state
  keepStars(won)
  setTimeout(() => {
    if (state !== round) return
    document.body.classList.add('won')
    horn()
    petals()
    $('winTitle').textContent = ['Road ready!', 'Beautiful work!', 'Master painter!'][won - 1]
    $('starRow').textContent = '★'.repeat(won) + '☆'.repeat(3 - won)
    $('starRow').setAttribute('aria-label', `${won} of 3 stars`)
    $('score').textContent = `${state.moves} moves in ${time}. ${won === 3 ? 'Hard to beat.' : `${state.best + 1} or fewer earns 3 stars.`}`
    $('nextTruck').hidden = level === LEVELS.length - 1
    $('next').classList.toggle('main', level === LEVELS.length - 1)
    $('play').hidden = true
    $('win').hidden = false
    $('winTitle').focus({ preventScroll: true })
    $('share').textContent = 'Share'
    $('share').onclick = async () => {
      const text = `Phool Patti 🦚 ${'⭐'.repeat(won)}\nI finished the ${truck.name} truck (${truck.level}) in ${state.moves} moves and ${time}. Can you beat that?\nhttps://humna05.github.io/phool-patti/`
      try {
        if (navigator.share) return await navigator.share({ text })
        await navigator.clipboard.writeText(text)
        $('share').textContent = 'Copied'
      } catch (e) {
        if (e.name !== 'AbortError') $('share').textContent = 'Could not share'
      }
    }
  }, 550)
}
function petals() {
  if (calm) return
  const cv = $('petals')
  const g = cv.getContext('2d')
  cv.width = innerWidth
  cv.height = innerHeight
  const list = Array.from({ length: 90 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.9, v: 2 + Math.random() * 2.5, s: 5 + Math.random() * 7, a: Math.random() * 6, c: ['#ffc21a', '#f47b16', '#d3172e', '#f0468c'][Math.floor(Math.random() * 4)] }))
  const round = state
  let last = performance.now()
  const step = (now) => {
    const k = Math.min(3, (now - last) / 16.7)
    last = now
    g.clearRect(0, 0, cv.width, cv.height)
    if (state !== round) return
    let live = false
    for (const p of list) {
      p.y += p.v * k
      p.a += 0.05 * k
      if (p.y > cv.height + 20) continue
      live = true
      g.save()
      g.translate(p.x + Math.sin(p.a) * 18, p.y)
      g.rotate(p.a)
      g.fillStyle = p.c
      g.beginPath()
      g.ellipse(0, 0, p.s, p.s * 0.5, 0, 0, 7)
      g.fill()
      g.restore()
    }
    if (live) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

/** Loads a truck, then starts it once its picture can be compared tile by tile. */
function open(i) {
  level = i
  SIZE = LEVELS[i].size
  picture = pictures[i]
  const image = new Image()
  image.onload = () => {
    if (level !== i) return
    const cv = document.createElement('canvas')
    cv.width = cv.height = 24 * SIZE
    const g = cv.getContext('2d', { willReadFrequently: true })
    g.drawImage(image, 0, 0, cv.width, cv.height)
    pixels = g.getImageData(0, 0, cv.width, cv.height).data
    $('body').innerHTML = truckSvg(LEVELS[i])
    panel.style.setProperty('--n', SIZE)
    panel.setAttribute('aria-label', `${LEVELS[i].name} panel, ${SIZE} by ${SIZE} tiles`)
    start(7)
  }
  image.src = picture
}
open(0)
