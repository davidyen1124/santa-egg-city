// 0 · The office, 23:59. ㄧ ㄝ ㄉ ㄢ ˋ
import { Group, Mesh, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Shot } from './camera'
import { KEY } from './carpet'
import { clay, tinted } from './clay'
import type { Co } from './co'
import { Letter } from './letters'
import { many, type Prop } from './props'
import type { Scene } from './scenes'
import { S } from './sound'
import { act, forget, outBack, over, PLACES, remark, say, shot, speak, tapping, toss, v3, X, type Place } from './stage'
import { clamp, damp, rand } from './util'
const { sin, max, min } = Math
const TITLE = [['噎', '#e8392f'], ['蛋', '#ffc53a'], ['快', '#3fae62'], ['樂', '#fff3dc']] as const
interface Office { title: Letter[]; clock: Prop; pane: Prop; lamp: Prop; hole: Vector3; place: (tall: boolean) => void; box: Shot }
const D = new Map<Place, Office>()
export const deskOf = (p: Place) => D.get(p)!
export const WIDE: Shot = { at: v3(0, 0, 0), box: [9.2, 4.6, 5.2], pitch: 0.36, ease: 2.4 }

/** The room. The last scene comes back to it. */
export function buildDesk(p: Place, words: readonly (readonly [string, string])[] = TITLE, party = false) {
  for (let i = 0; i < 11; i++) p.prop('desk', 0, i * -0.59, i ? -0.1 - i * 0.045 : 0, i % 2 ? Math.PI : 0, i ? 0.98 : 1); p.prop('wall', 0, 0, -3.4); for (const x of [-1, 1]) { p.prop('wall', x * 18.95, 0, -3.44); for (let i = 0; i < 10; i++) p.prop('desk', x * 14.7, i * -0.59 - 0.01, i ? -0.1 - i * 0.045 : -0.03, i % 2 ? 0 : Math.PI, 0.99) } p.prop('wall', 0, 18.5, -3.42).scale.y = -1; // upright screens see above the first one
  const pane = p.prop('pane', 0, 0, -3.4); const lamp = p.prop('lamp', party ? -3.4 : -4.7, 0, party ? -2.7 : -1.5, 0.5, party ? 0.9 : 1.25); if (!party) p.prop('mug', 4.6, 0, 1.1, 0.4, 1); if (!party) { p.prop('noodles', 4.5, 0, -0.9, 0.2, 1.15); p.prop('papers', -4.75, 0, 0.75, 0.25, 0.95) } p.prop('cactus', 3.55, 2.12, -2.9, -0.2, 0.75)
  const clock = p.prop('clock', -5.0, 5.4, -3.05, 0, 1.05); if (!party) p.prop('papers', 5.9, 0, -2.2, -0.3, 1.1)
  // the city, a few floors down
  for (const [m, x, y, z, r, s] of [['bldA', -5.6, -4.6, -13, 0.2, 1.6], ['bldC', -1.2, -4.4, -15, -0.1, 1.7], ['bldD', 3.1, -5.4, -13.5, 0.1, 1.5], ['bldB', 7.4, -6, -16, -0.2, 1.7], ['tall', 1.2, -8.2, -25, 0.3, 1.2], ['bldB', -9.5, -6, -18, 0.3, 1.7], ['bldA', 11, -5.5, -20, 0.1, 1.8]] as const) p.prop(m, x, y, z, r, s, false)
  p.group.add(many('snow', [[-1.8, 2.05, -3.62, 0, 0.34], [2.1, 2.05, -3.65, 1, 0.3]], false))
  const title = words.map(([c, h]) => { const l = new Letter(c, h, 5); p.group.add(l); return l }), o: Office = { title, clock, pane, lamp, hole: v3(), box: WIDE, place: (tall) => { const s = tall ? 2.35 : 1.9; title.forEach((l, i) => { const c = tall ? i % 2 : i, r = tall ? 1 - (i >> 1) : 0; l.scale.setScalar(s); l.position.set(tall ? (c - 0.5) * s * 1.02 : (c - 1.5) * s * 1.0, 2.13 + r * s * 0.98, -2.6); l.rotation.set(-0.03, 0, [0.03, -0.045, 0.04, -0.03][i]) }); o.hole.set(-0.303, 0.515, 0.03).multiplyScalar(s).add(title[0].position) } }
  o.place(false); p.onSize = () => o.place(X.eye.tall); D.set(p, o); let t = 0
  p.tick((dt) => { t += dt; const m = clock.node.min; m.rotation.z = -max(0, ((t % 1) < 0.12 ? 0.02 : 0)); for (const l of title) l.squash(l.sy) }); return o
}
/** Everything in its place for typing. */
export function toDesk(p: Place) { const c = X.carpet; c.visible = true; c.scale.setScalar(1); c.fly = false; c.position.copy(p.at).add(v3(0, 0, 1.15)); c.rotation.set(0, 0, 0); c.lie = 0.15; c.ed.rest(); c.ime.rest(); c.ed.position.set(-2.15, 0, -2.5); c.ed.rotation.y = 0.25; c.ime.position.set(2.25, 0.15, -2.3); c.ime.rotation.y = -0.25; c.enter.visible = false; c.want.fill(0); c.hot.fill(0) }

// ───────── the two candidates, which change places under the finger
class Choice extends Group {
  t: Group[] = []; k = [0, 0]; slot = [0, 1]; private x = [0, 1]; on = 0; picked = -1
  constructor() { super(); const g = tinted(new RoundedBoxGeometry(2.9, 1.25, 0.34, 5, 0.17), '#ffffff'); [['1', '耶誕'], ['2', '噎蛋']].forEach(([n, w], i) => { const t = new Group(), b = new Mesh(g, clay({ color: i ? '#ffd45a' : '#f3f0ff', s: 1 })); t.add(b); const l = new Letter(n, '#6a4fd8'); l.scale.setScalar(0.62); l.position.set(-1.05, -0.26, 0.16); t.add(l); [...w].forEach((c, j) => { const q = new Letter(c, '#2b1a4e'); q.scale.setScalar(0.92); q.position.set(-0.22 + j * 0.92, -0.42, 0.16); t.add(q) }); t.traverse((o) => { o.receiveShadow = o.castShadow = false }); this.t.push(t); this.add(t) }); X.hud.add(this) }
  seat(i: number) { const e = X.eye, h = e.half(4), W = h * e.cam.aspect, tall = e.tall, s = min(tall ? (W * 1.6) / 2.9 : (W * 1.5) / 6.1, h * 0.5), q = this.x[i]; return { x: tall ? 0 : (q - 0.5) * 3.1 * s, y: (tall ? (0.5 - q) * 1.42 * s : 0) - h * 0.02, s } }
  update(dt: number) { this.on = damp(this.on, this.picked === -2 ? 0 : 1, 12, dt); this.t.forEach((t, i) => { this.x[i] = damp(this.x[i], this.slot[i], 30, dt); this.k[i] *= Math.exp(-9 * dt); const p = this.seat(i); t.position.set(p.x, p.y, -4 + (i ? 0.06 : 0) + (Math.abs(this.x[i] - this.slot[i]) > 0.1 ? 0.3 * (i ? 1 : -1) : 0)); t.scale.setScalar(p.s * this.on * (1 - this.k[i] * 0.16)); t.rotation.z = 0.03 * sin(X.t * 2 + i * 2) }) }
  /** 0 = 耶誕, 1 = 噎蛋, −1 = beside them */
  hit(x: number, y: number) { const e = X.eye, h = e.half(4), px = (x / e.W * 2 - 1) * h * e.cam.aspect, py = (1 - y / e.H * 2) * h; let b = -1, d = 9; this.t.forEach((_, i) => { const p = this.seat(i), q = Math.hypot(px - p.x, (py - p.y) * 1.6); if (q < d) { d = q; b = i } }); return d < h * 0.9 ? b : -1 }
  swap() { this.slot = [this.slot[1], this.slot[0]] }
}

const SEQ = ['ㄧ', 'ㄝ', 'ㄉ', 'ㄢ', 'ˋ']
export const office: Scene = {
  at: [0, 0, 0], mood: 'desk', build: (p) => { buildDesk(p) },
  set(p) { const o = deskOf(p); toDesk(p); o.pane.visible = true; o.place(X.eye.tall); for (const l of o.title) { l.visible = true; l.squash(1) } const e = X.egg; e.visible = true; e.upright(); X.carpet.ed.mood('tired'); X.carpet.ime.mood('smug'); X.fx.snow = 0.8; X.fx.wall = p.at.z - 3.8; X.span = 7.5; X.lamp = p.w(0, 1, -0.5) },
  *play(p) {
    const o = deskOf(p), c = X.carpet, { ed, ime } = c, e = X.egg; shot({ ...o.box, at: p.at, tall: { box: [6.9, 6.9, 5], pitch: 0.5, v: 0.85 } }); S.loop('tick_loop', 0.25); S.loop('hum', 0.3)
    // the egg sits in the 口 of 噎 and cannot get out
    const stuck = p.tick((dt, t) => { e.position.copy(p.at).add(o.hole); const k = o.title[0].scale.x; e.scale.setScalar(k * 0.56); e.sq.v += (t % 2.6) < dt ? -7 : 0; e.body.rotation.z = 0.1 * sin(t * 2.2) + ((t % 2.6) < 0.4 ? 0.1 * sin(t * 40) : 0) }); ed.look = p.w(0, 0.4, 3); ime.look = p.w(0, 1.5, 9)
    // typing
    let n = 0, started = false; const next = () => { c.want.fill(0); c.hot.fill(0); if (n < 5) { const i = KEY[SEQ[n]].i; c.want[i] = 0.3; c.hot[i] = 1 } }; next()
    const press = () => { if (n >= 5) return; const k = SEQ[n], at = c.at(k, 0.5); if (!started) { started = true; remark('a1', ed); remark('a2', ed) } S.play('key', { x: KEY[k].x / 4 }); c.want[KEY[k].i] = 0; c.press(k, -14); X.fx.crumbs(at, 5, ['#ffd45a', '#fff3dc'], { v: 1.4, s: 0.05 }); X.eye.shake(0.12); X.reach = X.t; X.side.run(eaten(k, at)); n++; next() }
    const tap = (x: number, y: number) => { if (n < 5) { const f = X.eye.px(c.at(SEQ[n], 0.35)); if (Math.hypot(f.x - x, f.y - y) < max(30, 0.1 * min(innerWidth, innerHeight))) { press(); return } } const r = X.ray(x, y).ray, q = v3(), y0 = c.position.y + 0.45, k = (y0 - r.origin.y) / r.direction.y; if (k > 0) { q.copy(r.direction).multiplyScalar(k).add(r.origin); c.board.worldToLocal(q); const near = c.near(q), want = KEY[SEQ[n]]; if (near.d < 1.4 && near.c !== SEQ[n] && Math.hypot(q.x - want.x, q.z - want.z) > (X.eye.tall ? 1.7 : 1.15)) { c.press(near.c); S.play('key', { x: near.c ? KEY[near.c].x / 4 : 0, v: 0.6 }); ime.face('smug', 0.8); return } } press() }
    act({ label: '打注音：ㄧㄝ ㄉㄢˋ', kind: 'tap', at: () => c.at(SEQ[min(4, n)], 0.62), tap, auto: press, wait: 1.4 }); yield () => n >= 5; act(null); yield 0.35
    // choosing
    const q = new Choice(), off = p.tick((dt) => q.update(dt)); S.play('ding'); S.play('pop_out'); ime.mood('happy'); ime.hit(4); remark('a3', ime); let tries = 0, done = false
    const choose = (i: number) => { if (done) return; if (i === 0 && tries < 2) { tries++; q.swap(); S.play('boing', { r: 1 + tries * 0.15 }); S.play('whoosh', { v: 0.5 }); ime.face('smug', 1); ed.face('confused', 1); X.reach = X.t; return } if (i === 0) q.swap(); done = true; q.k[1] = 1; S.play('key'); S.play('squish') }
    act({ label: '選「耶誕」', kind: 'tap', at: () => { const h = q.seat(0); return v3(h.x + h.s * 0.9, h.y - h.s * 0.25, -4).applyMatrix4(X.eye.cam.matrixWorld) }, tap: (x, y) => { const i = q.hit(x, y); if (i >= 0) choose(i) }, auto: () => choose(0), wait: 1.2 }); yield () => done; act(null); q.slot = [2.6, 0.5]; forget(); yield 0.45; q.picked = -2; yield () => X.t > X.sayEnd - 0.1
    S.play('send'); yield say('a4', ime, undefined, 0.2); off(); q.removeFromParent()
    // sent: out of the 噎, through the window
    ed.mood('shock'); stuck(); e.body.rotation.set(0, 0, 0); S.play('cannon'); X.eye.shake(0.7); o.title[0].squash(0.6); X.side.run(over(0.6, (k) => o.title[0].squash(0.6 + 0.4 * outBack(k, 3)))); X.fx.puff(e.position.clone(), 8, '#fff3dc', 0.16); e.spin.set(9, 3, 0); e.trail = 1; e.scale.setScalar(1.5)
    X.side.run((function* (): Co { yield toss(e, p.w(0.4, 4.6, -3.4), 0.42, 0.5); o.pane.visible = false; S.play('glass_burst'); X.fx.crumbs(p.w(0, 4.6, -3.2), 34, ['#fff3dc', '#ffffff', '#bcd8ff'], { v: 5, s: 0.13, floor: 0.1 }); X.eye.shake(0.6); yield toss(e, p.w(5, 9.2, -13), 0.9, 1.5); e.visible = false; e.trail = 0 })())
    yield say('a5', ed, 'shout'); yield say('a6', ime, 'bliss'); yield 0.15
    // somebody is flying past just now
    shot({ at: p.w(0, 2.2, -3.4), box: [6.9, 4.5, 2], pitch: 0.05, ease: 2.6 }); const sl = p.prop('sleigh', 13, 6.4, -12, -Math.PI / 2, 1.15), sa = p.bring('santa', 0, 0.42, -0.2, Math.PI / 2 - 0.55, 1); sl.add(sa); sa.position.set(0, 0.35, -0.15); sa.rotation.y = 1.0; sa.mood('happy'); for (const l of o.title) { const y = l.position.y, up = y - 2.13; X.side.run(over(0.35, (k) => { l.squash(max(0.05, 1 - k)); l.position.y = y - up * k * k; if (k === 1 && up > 0.5) l.visible = false })) } S.play('baton', { v: 0.6 }); ed.look = sl.position; speak('a7', ed)
    let hitT = 0; const ride = p.tick((dt) => { sl.position.x -= dt * (hitT ? 2.6 : 3.6); sl.position.y = (X.eye.tall ? 4.9 : 5.6) + 0.35 * sin(X.t * 2.6) - (hitT ? (X.t - hitT) ** 2 * 1.9 : 0); sl.rotation.z = hitT ? -0.4 * sin((X.t - hitT) * 9) : 0; sl.rotation.x = hitT ? min(0.7, (X.t - hitT) * 0.7) : 0.05 * sin(X.t * 2.6) })
    yield () => sl.position.x < 6.4 && X.t > X.sayEnd - 0.05; speak('a8', sa, 'joy'); sa.hands = [v3(0.6, 1.9, 0.5), v3(-0.6, 1.9, 0.5)]; yield () => sl.position.x < 2.6 && X.t > X.sayEnd - 1.0
    e.visible = true; e.scale.setScalar(1.35); e.position.copy(p.w(sl.position.x - 3, 13.5, -11.4)); e.trail = 1; S.play('whoosh', { r: 0.7 }); yield toss(e, () => sa.mouthAt(), 0.5, 0.1); e.visible = false; e.trail = 0; hitT = X.t; S.hush(); X.sayEnd = X.t; sa.mood('choke'); sa.hit(-4); S.play('gulp'); S.play('choke', { delay: 0.12 }); X.eye.shake(0.5); X.fx.stars(sa.mouthAt(), 7); sa.hands = [v3(0.2, 1.35, 0.6), v3(-0.2, 1.35, 0.6)]
    yield 0.75; S.song(''); S.loop('tick_loop', 0); S.loop('hum', 0); ed.mood('scared'); yield say('a9', ed, 'scream'); S.play('hohoho_crash', { v: 0.6 }); ride(); sl.removeFromParent()
    // 飛航模式
    shot({ ...WIDE, at: p.at, tall: { box: [6.9, 6.9, 5], pitch: 0.5, v: 0.85 } }); speak('a10', ime, 'smug'); S.play('ding'); yield 0.9; S.play('keyboard_lift'); c.lie = 0; S.loop('hover_loop', 0.4); c.seats(1); ed.hit(6); ime.hit(6); c.goto(p.w(0, 1.6, 0.6), 0, 2.4); X.eye.shake(0.8); X.fx.puff(p.w(0, 0.3, 1.2), 14, '#d8b48c', 0.3, 3.4); yield 1.15
    S.song('roof', 0.5); speak('a11', ed, 'scream'); c.goto(p.w(0, 4.4, -6), 0, 3.4); S.play('whoosh', { r: 0.8 }); X.side.run(over(0.7, (k) => c.scale.setScalar(1 - 0.26 * k))); yield 0.55; X.fx.wall = 1e9
    
  },
}
/** What the tired one says while you type. */
/** Every sound that is typed goes into her mouth. */
function* eaten(k: string, at: Vector3): Co { const l = new Letter(k, '#ffd45a', 3), { ime } = X.carpet; l.position.copy(at); l.scale.setScalar(0.5); X.scene.add(l); S.play('pop_out', { v: 0.5 }); ime.face('oh', 0.7); yield toss(l, () => ime.mouthAt().add(v3(0, -0.12, 0)), 0.42, 0.8, (q) => { l.scale.setScalar(0.62 * (1 - 0.6 * clamp((q - 0.6) / 0.4))); l.rotation.z = q * 5 }); l.removeFromParent(); ime.hit(-2.4); ime.face('bliss', 0.5); S.play('gulp', { v: 0.45 }) }
void PLACES; void tapping; void rand
