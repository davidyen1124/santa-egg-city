// What every scene uses: the world, who is speaking, what the finger is for, clay words and the egg.
import { Group, Mesh, Object3D, Quaternion, Vector3, type Raycaster, type Scene } from 'three'
import { Actor, type FaceName } from './actor'
import type { Eye, Shot } from './camera'
import type { Carpet } from './carpet'
import { clay } from './clay'
import type { Co } from './co'
import { Scripts } from './co'
import type { Fx } from './fx'
import { glyph, Letter } from './letters'
import type { MoodName, Studio } from './light'
import { model } from './models'
import { Prop, solid } from './props'
import { LINES, S } from './sound'
import type { UI } from './ui'
import { clamp, damp, lerp, rand, Spring, ss } from './util'
const { sin, cos, PI, max, min, abs } = Math
export const v3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)

/** What there is to do right now. The hand shows it until somebody does it. */
export interface Act {
  /** for the real button (keyboards, VoiceOver) */ label: string; kind: 'tap' | 'drag'; /** where the hand points */ at: () => Vector3; /** drag direction the hand shows */ dir?: [number, number]
  /** people who count as the thing itself */ who?: Actor[]; tap?: (x: number, y: number) => void; /** how far the finger went, in halves of the short side of the screen; end = let go */ drag?: (dx: number, dy: number, end: boolean) => void; /** the whole gesture, done for you */ auto: () => void; /** no hand */ bare?: boolean; /** hand waits this long */ wait?: number
}
interface World { scene: Scene; eye: Eye; light: Studio; fx: Fx; ui: UI; hud: Group; co: Scripts; side: Scripts; t: number; dt: number; act: Act | null; actAt: number; place: Place; mood: MoodName; talker: Actor | null; sayEnd: number; carpet: Carpet; egg: Egg; still: boolean; go: (n: number) => void; jump: (n: number) => void; span: number; reach: number; keys: Set<string>; lamp: Vector3 | null; ray: (x: number, y: number) => Raycaster }

export const X = { co: new Scripts(), side: new Scripts(), t: 0, dt: 0, act: null, actAt: 0, talker: null, sayEnd: 0, span: 7, reach: 0, lamp: null } as unknown as World

export const CAST = new Map<string, Actor>(), PLACES: Place[] = []
/** A set, floating in the clay sky. */
export class Place {
  group = new Group(); actors: Actor[] = []; ticks: ((dt: number, t: number) => void)[] = []; pokes = new Map<Object3D, () => void>(); /** the finger hit nothing */ miss?: (x: number, y: number) => void; onSize?: () => void
  constructor(public n: number, public at: Vector3) { PLACES.push(this); this.group.position.copy(at); this.group.visible = false }
  put<T extends Object3D>(o: T, x = 0, y = 0, z = 0, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; this.group.add(o); return o }
  prop(name: string, x = 0, y = 0, z = 0, ry = 0, s = 1, shadow = true) { return this.put(new Prop(name, s, shadow), x, y, z, ry) }
  actor(a: Actor, x = 0, y = 0, z = 0, ry = 0) { this.actors.push(a); return this.put(a, x, y, z, ry) }
  tick(f: (dt: number, t: number) => void) { this.ticks.push(f); return () => { this.ticks = this.ticks.filter((q) => q !== f) } }
  /** Somebody of the cast comes on, fresh: they are the same people in every scene. */
  bring(who: string, x = 0, y = 0, z = 0, ry = 0, s = 1) { let a = CAST.get(who); if (!a) CAST.set(who, (a = new Actor(who.replace(/\d$/, ''), 1, { seed: who.length * 3.1 + who.charCodeAt(who.length - 1) }))); for (const p of PLACES) p.actors = p.actors.filter((q) => q !== a); a.rest(); a.scale.setScalar(s); a.rotation.set(0, ry, 0); return this.actor(a, x, y, z, ry) }
  /** World point of a place on this set. */
  w(x: number, y: number, z: number) { return v3(x, y, z).add(this.at) }
  /** Thrown things: they fly, fall, bounce and stay where they stop. */
  private loose: { o: Object3D; v: Vector3; w: Vector3; r: number; floor: number; b: number; n: number; snd?: string; end?: () => void }[] = []
  fling(o: Object3D, v: Vector3, k: { w?: Vector3; r?: number; floor?: number; b?: number; snd?: string; end?: () => void } = {}) { this.loose.push({ o, v, w: k.w ?? v3(rand(-7, 7), rand(-4, 4), rand(-7, 7)), r: k.r ?? 0.2, floor: k.floor ?? 0, b: k.b ?? 0.42, n: 0, snd: k.snd, end: k.end }) }
  still() { this.loose = [] }
  private fly(dt: number) { for (const l of [...this.loose]) { l.v.y -= 15 * dt; l.o.position.addScaledVector(l.v, dt); l.o.rotation.x += l.w.x * dt; l.o.rotation.y += l.w.y * dt; l.o.rotation.z += l.w.z * dt; if (l.o.position.y < l.floor + l.r && l.v.y < 0) { l.o.position.y = l.floor + l.r; if (l.snd && l.n < 3) S.play(l.snd, { v: min(1, 0.2 + -l.v.y * 0.1) * (l.n ? 0.6 : 1) }); l.n++; l.v.y *= -l.b; l.v.x *= 0.62; l.v.z *= 0.62; l.w.multiplyScalar(0.55); if (l.v.y < 0.7) { this.loose = this.loose.filter((q) => q !== l); l.end?.() } } if (l.o.position.y < -60) { this.loose = this.loose.filter((q) => q !== l); l.o.visible = false } } }
  update(dt: number) { this.fly(dt); for (const f of [...this.ticks]) f(dt, X.t); for (const a of this.actors) a.update(dt) }
}

// ───────── speaking
export function speak(id: string, a: Actor | null = null, face?: FaceName) { const L = LINES[id]; X.ui.caption(L.w, L.t); const d = S.say(id); if (X.talker && X.talker !== a) X.talker.voice = 0; X.talker = a; X.sayEnd = X.t + d; if (a && face) a.face(face, d + 0.35); return d }
/** Says a line and waits for its end; over = how much earlier the film goes on. */
export function* say(id: string, a: Actor | null = null, face?: FaceName, over = 0): Co { yield max(0.1, speak(id, a, face) + 0.08 - over) }
export const quiet = () => X.t > X.sayEnd + 0.05
/** A remark on what the visitor just did. It waits its turn, so that a quick finger hears every joke. */
const notes: [string, Actor | null, FaceName?][] = []
export function remark(id: string, a: Actor | null = null, face?: FaceName) { if (told()) speak(id, a, face); else notes.push([id, a, face]) }
/** Everybody has finished. */
export const told = () => quiet() && !notes.length, forget = () => { notes.length = 0 }
export function talking() { if (notes.length && quiet()) speak(...notes.shift()!); const a = X.talker; if (!a) return; const m = S.mouth(); a.voice = X.t < X.sayEnd ? m ?? 0.25 + 0.6 * abs(sin(X.t * 17)) * (sin(X.t * 5.3) > -0.6 ? 1 : 0) : 0; if (X.t > X.sayEnd) { a.voice = 0; X.talker = null } }

// ───────── time
export function* over(secs: number, f: (k: number) => void): Co { const t0 = X.t; for (;;) { const k = min(1, (X.t - t0) / secs); f(k); if (k >= 1) return; yield 0.001 } }
export const until = (f: () => unknown) => f
export const outBack = (k: number, a = 1.7) => { const q = k - 1; return 1 + (a + 1) * q * q * q + a * q * q }, inQ = (k: number) => k * k, outQ = (k: number) => 1 - (1 - k) * (1 - k), io = (k: number) => k * k * (3 - 2 * k)
export const shot = (s: Shot) => X.eye.shot(s)

// ───────── the finger
export function act(a: Act | null) { X.act = a; X.actAt = X.t + (a?.wait ?? 0); X.ui.action(a ? a.label : '', a?.auto) ; if (!a) hand.gone() }
/** Waits until it has been done n times. */
export function* tapping(n: number, a: Omit<Act, 'tap' | 'auto' | 'kind'>, f: (i: number) => void, gap = 0.12): Co { let i = 0, last = -9; const go = () => { if (i >= n || X.t - last < gap) return; last = X.t; X.reach = X.t; f(i++) }; act({ ...a, kind: 'tap', tap: go, auto: go }); yield () => i >= n; act(null) }

/** The animator's own hand, which shows how. It belongs to the screen, so it is as big on every one. */
class Hand extends Group {
  private m?: Prop; private k = 0; private p = v3(); private c = 0
  gone() { /* fades by itself */ }
  update(dt: number) {
    if (!this.m) { if (!X.act) return; this.m = new Prop('bighand', 1, false); this.m.traverse((o) => { o.receiveShadow = false }); this.add(this.m); X.hud.add(this) }
    const a = X.act, show = a && !a.bare && X.t - max(X.actAt, X.reach) > (X.reach > X.actAt ? 3.2 : 0.7); this.k = damp(this.k, show ? 1 : 0, show ? 7 : 14, dt); this.visible = this.k > 0.02; if (!this.visible) { this.c = 0; return }
    const D = 3, e = X.eye, h = e.half(D), W = h * e.cam.aspect, u = min(h, W); if (a) { const q = e.px(a.at()); this.p.set((q.x / e.W * 2 - 1) * W, (1 - q.y / e.H * 2) * h, -D) }
    this.c += dt; const t = this.c % 1.5, s = u * 0.21 * this.k; let ox = 0, oy = 0, press = 0
    if (!a || a.kind === 'tap') { press = ss(0.15, 0.32, t) * (1 - ss(0.42, 0.62, t)); press += ss(0.62, 0.74, t) * (1 - ss(0.8, 1, t)) } else { const [dx, dy] = a.dir ?? [1, 0], w = dy ? -0.12 + ss(0.2, 1.15, t) * 0.62 : sin(this.c * 4.4) * 0.34; press = 1; ox = dx * w * u; oy = dy * w * u }
    // the tip of the finger is at (−.3, 2.05) of the model; it comes up from below, leaning left
    const tilt = -0.35, ph = 1 - press * 0.12, back = (1 - press) * 0.13 * u; this.m.rotation.set(-0.25 - press * 0.2, -0.25, tilt); this.m.scale.setScalar(s * ph); const tx = -0.3, ty = 2.05; this.m.position.set(this.p.x + ox + back - (tx * cos(tilt) - ty * sin(tilt)) * s, this.p.y + oy - back - (tx * sin(tilt) + ty * cos(tilt)) * s * 0.96, -D)
  }
}
export const hand = new Hand()

// ───────── clay words, right in front of the lens
export class Word extends Group {
  L: Letter[] = []; private y: number[] = []; private vy: number[] = []; private s: Spring[] = []; size = 1; private off = v3(); private rolls: number[] = []; falling = false
  constructor(public text: string, color = '#fff3dc', public cy = 0.36, public cx = 0) { super(); [...text].forEach((c, i) => { const l = new Letter(c, color); l.mesh.castShadow = l.mesh.receiveShadow = false; this.L.push(l); this.add(l); this.y.push(9); this.vy.push(0); this.s.push(new Spring(1, 260, 11)); l.visible = false; this.rolls.push((i % 2 ? 1 : -1) * 0.05 + rand(-0.03, 0.03)) }); X.hud.add(this) }
  /** letter i comes down */
  drop(i: number) { this.y[i] = 1.6; this.vy[i] = 0; this.L[i].visible = true }
  kick(i: number, v = 7) { this.s[i].v += v }
  flat = 0
  update(dt: number) {
    const D = 4, e = X.eye, h = e.half(D), W = h * e.cam.aspect, n = this.L.length, z = (this.size = min(h * 0.62, (W * 1.8) / n)); this.position.set(this.cx * W, this.cy * h - z * 0.45, -D); this.rotation.x = 0.06
    this.L.forEach((l, i) => {
      if (this.falling) { this.vy[i] -= 16 * dt; this.y[i] += this.vy[i] * dt; l.rotation.z += this.off.x + (i % 2 ? 1 : -1) * dt * 2 } else if (this.y[i] > 0 || this.vy[i]) { this.vy[i] -= 22 * dt; this.y[i] += this.vy[i] * dt; if (this.y[i] <= 0) { this.y[i] = 0; if (this.vy[i] < -1) { S.play('letter', { v: 0.7, x: (i - n / 2) / n }); this.s[i].v -= 5 } this.vy[i] = 0 } l.rotation.z = this.rolls[i] }
      const q = this.flat > 0 ? lerp(this.s[i].x, 0.07, this.flat) : this.s[i].to(1, dt); if (this.flat > 0) { this.s[i].x = q; this.s[i].v = 0 } l.squash(q); l.scale.setScalar(z); l.position.set((i - (n - 1) / 2) * z * 0.98, this.y[i] * z, 0)
    })
  }
  gone() { this.removeFromParent(); words.delete(this) }
}
export const words = new Set<Word>()
let thumb: Prop | null = null
/** A word is put up, stamped flat by the thumb, and gets up as the wrong one. */
export function* typo(from: string, to: string, o: { cy?: number; said?: () => void; hold?: number; color?: string } = {}): Co {
  const w = new Word(from, o.color ?? '#fff3dc', o.cy ?? 0.34); words.add(w)
  for (let i = 0; i < from.length; i++) { w.drop(i); yield 0.08 } yield 0.55
  thumb ??= (() => { const p = new Prop('thumb', 1, false); p.traverse((m) => { m.receiveShadow = false }); return p })(); const T = thumb; X.hud.add(T); T.visible = true; const z = () => w.size * w.L.length * 0.62, foot = () => w.position.y; S.play('whoosh', { v: 0.6 })
  const at = (k: number) => { T.scale.setScalar(z()); T.position.set(0, foot() + k * z() * 3.2, w.position.z + 0.02); T.rotation.set(0.12, 0, 0) }
  yield over(0.16, (k) => at(1 - inQ(k))); w.flat = 1; X.eye.shake(0.55); S.play('stomp'); yield 0.02; const splat = v3().copy(w.position).applyMatrix4(X.eye.cam.matrixWorld); X.fx.crumbs(splat, 14, ['#fff3dc', '#f3b48c'], { v: 1.5, s: 0.03, g: 5 }); yield over(0.1, () => at(0)); yield over(0.26, (k) => at(outQ(k))); T.visible = false
  yield 0.12; w.flat = 0; S.play('reform'); o.said?.(); for (let i = 0; i < to.length; i++) { const l = w.L[i]; l.become(to[i], to[i] !== from[i] ? '#ff5a4a' : l.color); w.kick(i, 15 + (to[i] !== from[i] ? 6 : 0)) }
  yield o.hold ?? 1.5; w.falling = true; w.L.forEach((_, i) => w.kick(i, 3)); yield 1; w.gone()
}

// ───────── the egg
/** A washed egg with the red stamp every Taiwanese egg has; this one says 噎. */
export class Egg extends Group {
  body = new Group(); spin = v3(); trail = 0; private tt = 0; r = 0.27; sq = new Spring(1, 300, 12)
  constructor(public s = 1) {
    super(); const m = new Mesh(solid('egg'), clay({ s: s * 0.8, rough: 0.42 })); m.castShadow = m.receiveShadow = true; this.body.add(m); this.add(this.body); this.scale.setScalar(s)
    const g = glyph('噎', 2, 0.1).clone(), P = g.attributes.position, z = 0.27; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * z, y = (P.getY(i) - 0.45) * z + 0.02, d = P.getZ(i) * z, q = 1 - (x * x) / 0.0576 - (y * y) / (0.0576 * (y > 0 ? 1.5876 : 1)); P.setXYZ(i, x, y, 0.24 * Math.sqrt(max(0.02, q)) + d * 0.5 + 0.009) } g.computeVertexNormals(); g.setAttribute('tint', tintOf(P.count)); const st = new Mesh(g, clay({ color: '#d8262c', s: 0.4, deep: 0.3 })); st.receiveShadow = true; this.body.add(st)
  }
  update(dt: number) { this.body.rotation.x += this.spin.x * dt; this.body.rotation.y += this.spin.y * dt; this.body.rotation.z += this.spin.z * dt; const s = clamp(this.sq.to(1, dt), 0.5, 1.6); this.body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); if (this.trail && this.visible && (this.tt -= dt) < 0) { this.tt = 0.05; X.fx.puff(this.position, 1, '#fff4dc', 0.1 * this.scale.x, 0.15) } }
  upright() { this.spin.set(0, 0, 0); this.body.rotation.set(0, 0, 0) }
}
import { BufferAttribute } from 'three'
const tintOf = (n: number) => new BufferAttribute(new Uint8Array(n * 4).fill(255), 4, true)
/** The egg flies in an arc. */
export function* toss(o: Object3D, to: Vector3 | (() => Vector3), secs: number, arc = 2, f?: (k: number) => void): Co { const a = o.position.clone(); yield over(secs, (k) => { const b = typeof to === 'function' ? to() : to; o.position.lerpVectors(a, b, k); o.position.y += arc * 4 * k * (1 - k); f?.(k) }) }

// ───────── something in somebody's throat
const THROAT: Record<string, number[][]> = { santa: [[0, 0.62, 0.62], [0, 1.02, 0.6], [0, 1.3, 0.5], [0, 1.45, 0.5]], hamster: [[0, 0.8, 0.8], [0, 1.4, 0.7]], deer: [[0, 1.5, 0.6], [0, 1.95, 0.72], [0, 2.35, 0.8], [0, 2.62, 1.0]], tree: [[0, 1.2, 1.4], [0, 2.9, 1.6]], penguin: [[0, 0.5, 0.36], [0, 0.95, 0.3]] }
export class Lump { x = new Spring(0, 120, 10); to = 0; up = 0; private u = new Spring(0, 200, 12); r = 0.27; constructor(public a: Actor) {} update(dt: number) { const k = clamp(this.x.to(this.to, dt)), p = THROAT[this.a.who], n = p.length - 1, i = min(n - 1, Math.floor(k * n)), f = k * n - i, s = this.a.scale.x, q = v3(lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f), lerp(p[i][2], p[i + 1][2], f)); this.a.rig.localToWorld(q); this.a.lump.at.value.set(q.x, q.y, q.z, this.r * s); this.a.lump.up.value = max(0, this.u.to(this.up, dt)) * s } }
/** Purple face while the air is out. */
export const purple = (a: Actor, k: number) => { a.mat.color.setRGB(lerp(1, 0.72, k), lerp(1, 0.62, k), lerp(1, 1.05, k)) }
const q1 = new Quaternion(); export const faceCam = (o: Object3D) => { o.quaternion.copy(X.eye.facing(q1)) }
export const world = (o: Object3D, x = 0, y = 0, z = 0) => o.localToWorld(v3(x, y, z)), hasModel = (n: string) => !!model(n), TAU = PI * 2
