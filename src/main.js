import { world } from './world.js'
import { choir } from './audio.js'

const $ = (s) => document.querySelector(s)
const canvas = $('#stage')
const button = $('#throw')
const dialog = $('dialog')
const audio = choir()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
const town = world(canvas, context)

const events = [
  ['sneeze', '哈⋯⋯噎啾！'],
  ['rain', '板橋局部有蛋！'],
  ['disco', '蛋黃舞廳開張！'],
  ['rocket', '聖誕老公公升空了！'],
  ['jump', '還我安靜的平安夜！'],
]
const protests = [
  '我許願的是雪！',
  '我只是來看燈的！',
  '誰叫你加蛋的！',
  '我看起來像早餐店嗎？',
  '我連殼都還沒剝！',
  '拜託，手下留蛋！',
  '這裡是板橋，不是鐵板！',
]
let count = 0,
  kind = '',
  age = 0,
  elapsed = 5,
  combo = 0,
  selected = -1,
  t = 0
let caption,
  held = null,
  last = performance.now(),
  next = 0
function animate(el, frames, options) {
  if (reduced.matches) return
  el.getAnimations().forEach((a) => a.cancel())
  return el.animate(frames, options)
}
function say(words, ms = 1210) {
  const text = $('#joke')
  text.textContent = words
  text.hidden = false
  clearTimeout(caption)
  animate(
    text,
    [
      { transform: 'scale(.6)', opacity: 0 },
      { transform: 'scale(1.16)', opacity: 1, offset: 0.11 },
      { transform: 'scale(1)', offset: 0.23 },
      { transform: 'scale(1) translateY(-3px)', opacity: 1, offset: 0.8 },
      { transform: 'scale(.98) translateY(-19px)', opacity: 0 },
    ],
    ms,
  )
  caption = setTimeout(() => {
    text.hidden = true
  }, ms)
}
function impact(a) {
  selected = a < 0.31 ? 0 : a > 0.69 ? 1 : -1
  elapsed = 0
  count++
  combo = Math.min(1, combo + 0.22)
  $('#score span').textContent = count
  animate($('#score'), [{ scale: 1 }, { scale: 1.151 }, { scale: 1 }], 226)
  let effect = ''
  if (count % 5 === 0) {
    const [type, gag] = events[(count / 5 - 1) % events.length]
    effect = kind = type
    age = 0
    say(gag, 1460)
  } else if (count === 1) say('噎！', 810)
  else if (count % 5 === 3 && !kind) say(protests[Math.floor(count / 5) % protests.length])
  audio.hit(count, effect)
  town.burst(count, effect, reduced.matches)
}
function fire(a = 0.5, b = 0.88) {
  audio.unlock()
  audio.toss()
  town.launch(a, b)
}
function press(id, a, b) {
  if (held || dialog.open) return
  held = { id, a, b }
  fire(a, b)
  button.classList.add('pressing')
  next = performance.now() + 385
}
function release(id) {
  if (id !== undefined && held?.id !== id) return
  held = null
  button.classList.remove('pressing')
}

for (const el of [canvas, button]) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return
    el.setPointerCapture(e.pointerId)
    const stage = el === canvas
    press(e.pointerId, stage ? e.clientX / innerWidth : 0.5, stage ? e.clientY / innerHeight : 0.88)
  })
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(name, (e) => release(e.pointerId))
  el.oncontextmenu = (e) => e.preventDefault()
}
button.addEventListener('click', (e) => {
  if (e.detail === 0) fire()
})
canvas.addEventListener('pointermove', (e) => {
  const a = e.clientX / innerWidth,
    b = e.clientY / innerHeight
  town.aim(a, b)
  if (e.pointerId === held?.id) Object.assign(held, { a, b })
})
canvas.addEventListener('pointerleave', () => town.aim(0.5, 0.5))
window.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.code === 'Space' && (!e.target.closest('button') || e.target === button)) {
    e.preventDefault()
    if (!e.repeat) press('key', 0.5, 0.88)
  }
})
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') release('key')
})
$('#sound').onclick = () => $('#sound').setAttribute('aria-pressed', audio.toggle())
$('#help').onclick = () => {
  release()
  dialog.showModal()
}
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})
dialog.querySelector('form').onsubmit = (e) => {
  // Finish the action before the next animation frame can consume a pending throw.
  const action = e.submitter?.value
  if (action === 'reset') {
    count = 0
    combo = 0
    elapsed = 5
    kind = ''
    $('#score span').textContent = 0
    $('#joke').hidden = true
    town.clear()
  } else if (action === 'resume') fire()
}
dialog.onclose = () => {
  town.aim(0.5, 0.5)
  button.focus({ preventScroll: true })
}
window.addEventListener('blur', () => release())
document.addEventListener('visibilitychange', () => {
  last = performance.now()
  release()
})
window.addEventListener('resize', town.resize)
new ResizeObserver(town.resize).observe(canvas)

function draw(now) {
  const dt = Math.max(0, Math.min(0.08, (now - last) / 1000))
  last = now
  requestAnimationFrame(draw)
  if (dialog.open || document.hidden) return
  if (held && now >= next) {
    next = now + 162
    fire(held.a, held.b)
  }
  const still = reduced.matches
  if (!still) t += dt
  elapsed += dt
  age += dt
  if (age > 1.91) kind = ''
  combo *= Math.exp(-dt * 1.125)
  const hit = still ? 0 : Math.max(0, 1 - elapsed / 0.345) ** 2
  town.tick({ dt, t, still, hit, kind, age, combo, elapsed, selected, onHit: impact })
}
draw(performance.now())
