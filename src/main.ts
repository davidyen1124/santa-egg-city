import './style.css'
import { Group, NeutralToneMapping, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import type { Actor } from './actor'
import { Eye } from './camera'
import { Carpet } from './carpet'
import { G, loadClay } from './clay'
import type { Co } from './co'
import { Fx } from './fx'
import { MOODS, Studio, type MoodName } from './light'
import { loadModels } from './models'
import { LINES, S } from './sound'
import { act, forget, Egg, hand, Place, talking, words, X } from './stage'
import { SCENES } from './scenes'
import { shadows } from './shadow'
import { UI } from './ui'
import { clamp, damp, pick, rand } from './util'
import { warm } from './warm'
const cv = document.getElementById('c') as HTMLCanvasElement, bar = document.querySelector('#load i') as HTMLElement
const load: Record<string, number> = {}, prog = (k: string, f: number) => { load[k] = f; const s = Math.round((load.models ?? 0) * 55 + (load.clay ?? 0) * 15 + (load.sets ?? 0) * 12 + (load.warm ?? 0) * 18); bar.style.width = `calc(${s}% - 8px)`; bar.style.minWidth = '22px'; bar.parentElement!.setAttribute('aria-valuenow', String(s)) }
/** Right after a phone took the graphics away there may be none for a moment: try again a few times, then ask. */
async function canvas3d(): Promise<WebGLRenderer> {
  let n = 0; try { n = Number(sessionStorage.getItem('tries')) || 0 } catch { /* private mode */ }
  try { const g = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); try { sessionStorage.removeItem('tries') } catch { /* private mode */ } return g } catch (e) {
    if (n < 4) { try { sessionStorage.setItem('tries', String(n + 1)); setTimeout(() => location.reload(), 700 + n * 900); return await new Promise<never>(() => {}) } catch { /* private mode */ } }
    try { sessionStorage.removeItem('tries') } catch { /* private mode */ } sorry(); throw e
  }
}
function sorry() { const b = document.createElement('button'); b.id = 'retry'; b.textContent = '再試一次'; b.onclick = () => location.reload(); document.getElementById('load')!.replaceWith(b) }
const phone = matchMedia('(pointer:coarse)').matches, gl = await canvas3d(); gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.02; shadows(gl); gl.setClearColor(0x1d2350)
const scene = (X.scene = new Scene()), eye = (X.eye = new Eye()), ui = (X.ui = new UI()); X.hud = new Group(); X.hud.matrixAutoUpdate = false; scene.add(X.hud); X.still = eye.still = matchMedia('(prefers-reduced-motion:reduce)').matches
const places: Place[] = []

// ───────── from scene to scene
/** Voices for this scene and the next; the song comes first. */
const LET = ['a', 'b', 'd', 'f', 'g', 'j', 'k', 'mn'], MUS = ['desk', 'roof', 'planet', 'house', '', 'tree', 'mouth', 'finale']
const heard = (n: number) => [...(MUS[n] ? ['m:' + MUS[n]] : []), ...Object.keys(LINES).filter((i) => LET[n].includes(i[0])).map((i) => 'v:' + i)]
/** The film goes on into the next set by itself; this is only told that it did. */
X.go = (n) => { X.place = places[n]; for (const p of places) p.group.visible = p.n === n || p.n === n - 1; X.mood = SCENES[n].mood; ui.now(n); void S.load(heard(n)).then(() => (n < 7 ? S.load(heard(n + 1)) : undefined)) }
/** Straight to a scene: from the list, or again from the start. */
function jump(n: number) {
  X.co.stop(); X.side.stop(); act(null); S.hush(); S.stopLoops(); S.muffle(false); S.level(1); ui.hush(); ui.unfinish(); for (const w of [...words]) w.gone(); X.fx.clear(); X.talker = null; X.sayEnd = X.t; forget(); G.uIce.value = 0; for (const p of places) { p.pokes.clear(); p.miss = undefined } X.egg.visible = false; X.egg.scale.setScalar(X.egg.s); X.egg.trail = 0
  X.go(n); for (const p of places) p.group.visible = p.n === n; X.light.cut(SCENES[n].mood); X.co.run(film(n)); X.co.update(0); eye.cut(); eye.update(0.001); if (MUS[n]) S.song(MUS[n]); else S.song('')
}
function* film(n: number): Co { for (let i = n; i < SCENES.length; i++) { SCENES[i].set(places[i]); yield SCENES[i].play(places[i], i === n) } }
ui.go = X.jump = (n) => jump(n)

// ───────── finger and keys
const ray = new Raycaster(), ndc = new Vector2(), tmp = new Vector3(); let down: { id: number; x: number; y: number; drag: boolean; u: number } | null = null
const aimRay = (x: number, y: number) => { const r = cv.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); ray.setFromCamera(ndc, eye.cam); return ray }
X.ray = aimRay
/** Who is under the finger. */
function under(x: number, y: number): Actor | null { aimRay(x, y); let best = 999, who: Actor | null = null; const all = [...(X.place?.actors ?? []), ...(X.carpet.visible ? [X.carpet.ed, X.carpet.ime] : [])]; for (const a of all) { if (!a.visible) continue; for (const q of [0.28, 0.7]) { a.localToWorld(tmp.set(0, a.H * q, 0)); const d = ray.ray.distanceToPoint(tmp), l = tmp.distanceTo(eye.at); if (d < a.H * 0.27 * a.scale.x * a.parent!.scale.x && l < best) { best = l; who = a } } } return who }
const NOISE: Record<string, string> = { hen: 'cluck', hamster: 'hamster', penguin: 'penguin', chick: 'chirp', ime: 'ding', tree: 'tree_rustle', snowman: 'snow_thud', house: 'creak' }
/** Everybody can be squashed a little at any time. */
export function poke(a: Actor, x: number) { a.hit(-3.2); a.lean.v += rand(-2, 2); a.face(pick(['shock', 'eww', 'joy', 'angry'] as const), 0.7); S.play('squish', { x, v: 0.8 }); const n = NOISE[a.who]; if (n) S.play(n, { x, v: 0.7, delay: 0.05 }); if (a.who === 'hen') X.fx.feathers(a.head(), 4) }
const unit = () => Math.min(innerWidth, innerHeight) / 2, side = (x: number) => x / innerWidth * 2 - 1
/** A pull upwards has to fit between the finger and the top of the screen: on a phone lying down that is not much. */
const travel = (dir: [number, number] | undefined, y: number) => dir && dir[1] > 0.5 ? Math.max(60, Math.min(unit(), (y - 14) / 0.9)) : unit()
cv.addEventListener('pointerdown', (e) => {
  if (down) return; const a = X.act; if (ui.listOpen) { ui.open(false); return } const who = under(e.clientX, e.clientY), mine = a && who && a.who?.includes(who); down = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false, u: travel(a?.dir, e.clientY) }; try { cv.setPointerCapture(e.pointerId) } catch { /* fine */ }
  if (a?.kind === 'drag') { down.drag = true; X.reach = X.t; a.drag!(0, 0, false); return }
  if (a?.kind === 'tap') { const q = eye.px(a.at()), near = Math.hypot(q.x - e.clientX, q.y - e.clientY) < unit() * 0.5; if (!who || mine || near) { a.tap!(e.clientX, e.clientY); return } }
  if (who) { const f = X.place.pokes.get(who); f ? f() : poke(who, side(e.clientX)) } else if (X.place.miss) X.place.miss(e.clientX, e.clientY)
})
cv.addEventListener('pointermove', (e) => { if (!down || e.pointerId !== down.id || !down.drag) return; const a = X.act; if (a?.kind === 'drag') { X.reach = X.t; a.drag!((e.clientX - down.x) / down.u, (down.y - e.clientY) / down.u, false) } })
const up = (e: PointerEvent) => { if (!down || e.pointerId !== down.id) return; const d = down; down = null; const a = X.act; if (d.drag && a?.kind === 'drag') a.drag!((e.clientX - d.x) / d.u, (d.y - e.clientY) / d.u, true) }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', (e) => e.preventDefault())
X.keys = new Set(); addEventListener('keyup', (e) => X.keys.delete(e.key)); addEventListener('blur', () => X.keys.clear())
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; X.keys.add(e.key); if (e.repeat || ui.listOpen) return; if (e.key === 'm') ui.snd.click(); else if ((e.key === 'Enter' || e.key === ' ' || e.key.startsWith('Arrow')) && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); X.reach = X.t; X.act?.auto() } })
let sound = true; try { sound = localStorage.getItem('sound') !== 'off' } catch { /* fine */ } const snd = (on: boolean) => { sound = on; S.toggle(on); ui.snd.setAttribute('aria-pressed', String(on)); try { localStorage.setItem('sound', on ? 'on' : 'off') } catch { /* fine */ } }; ui.snd.onclick = () => snd(!sound)

// ───────── the loop
let CW = 0, CH = 0, VH = 0, dpr = Math.min(devicePixelRatio, 2), slow = 0, last = 0, dead = false
function size() { const w = cv.clientWidth, h = cv.clientHeight, v = innerHeight; if (w === CW && h === CH && v === VH) return; const same = w === CW && h === CH; CW = w; CH = h; VH = v; if (!same) { gl.setPixelRatio(dpr); gl.setSize(w, h, false); eye.size(w, h) } eye.pad = ui.room(h, Math.min(h, v)); for (const p of places) p.onSize?.() }
/** A machine that cannot keep up gets fewer pixels, never fewer things. */
function pace(dt: number) { if (document.hidden || X.t < 4) return; slow = dt > 0.024 ? slow + dt : Math.max(0, slow - dt * 0.5); if (slow > 2.5 && dpr > 1) { slow = 0; dpr = Math.max(1, dpr - 0.34); CW = 0 } }
export function step(dt: number) {
  X.t += dt; X.dt = dt; G.uTime.value = X.t; X.co.update(dt); X.side.update(dt); talking(); if (X.t > X.sayEnd + 0.9) ui.hush()
  X.light.toward(X.mood, 1 - Math.exp(-2.2 * dt)); X.carpet.update(dt, X.t); for (const p of places) if (p.group.visible) p.update(dt); X.egg.update(dt); eye.update(dt); X.hud.matrix.copy(eye.cam.matrixWorld); X.hud.matrixWorldNeedsUpdate = true; for (const w of [...words]) w.update(dt); hand.update(dt); X.fx.update(dt, eye.at, eye.to); X.light.aim(X.lamp ?? eye.s.at, X.span)
}
function frame(ms: number) { requestAnimationFrame(frame); if (dead) return; const dt = Math.min(0.05, Math.max(0.001, (ms - last) / 1000)); last = ms; size(); pace(dt); step(dt); gl.render(scene, eye.cam) }
async function start() {
  const font = document.fonts.load('20px Huninn', '噎').catch(() => {}); snd(sound); size(); X.light = new Studio(scene, gl, phone ? 1536 : 2048)
  await Promise.all([loadModels((f) => prog('models', f)).then(() => prog('models', 1)), loadClay(gl).then(() => prog('clay', 1)), font, S.index()])
  X.fx = new Fx(phone ? 110 : 170); X.carpet = new Carpet(); X.egg = new Egg(1); scene.add(X.fx.group, X.carpet, X.egg)
  for (let i = 0; i < SCENES.length; i++) { const s = SCENES[i], p = new Place(i, new Vector3(...s.at)); s.build(p); places.push(p); scene.add(p.group); prog('sets', (i + 1) / SCENES.length); await new Promise((r) => setTimeout(r)) }
  size(); await warm(gl, places, (f) => prog('warm', f)); prog('warm', 1); jump(where()); size(); document.body.dataset.mode = 'play'; last = performance.now(); requestAnimationFrame(frame); void S.allFx()
}
/** The phone took the graphics away: the film stands still, gets everything back and goes on. If nothing comes back, load again at the same scene. */
const again = () => { try { sessionStorage.setItem('at', String(X.place?.n ?? 0)) } catch { /* private mode */ } location.reload() }
let gone = 0; cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; clearTimeout(gone); const wait = () => { if (document.hidden) gone = window.setTimeout(wait, 1500); else again() }; gone = window.setTimeout(wait, 5000) })
cv.addEventListener('webglcontextrestored', () => { clearTimeout(gone); if (document.body.dataset.mode !== 'play') return again(); X.light.relight(gl); gl.shadowMap.needsUpdate = true; last = performance.now(); dead = false })
addEventListener('pageshow', (e) => { if (e.persisted) again() })
const where = () => { let n = location.hash.slice(1); try { n ||= sessionStorage.getItem('at') ?? ''; sessionStorage.removeItem('at') } catch { /* private mode */ } return clamp(Number(n) || 0, 0, 7) }
start().catch((e) => { console.error(e); sorry() })
export type { MoodName }; void MOODS; void damp
