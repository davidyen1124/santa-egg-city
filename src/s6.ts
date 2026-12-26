// 6 · Now it is you.
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector3 } from 'three'
import type { Actor } from './actor'
import { clay } from './clay'
import type { Co } from './co'
import { alone } from './fly'
import { Prop } from './props'
import type { Scene } from './scenes'
import { S } from './sound'
import { act, over, PLACES, remark, say, shot, speak, told, v3, world, X, type Place } from './stage'
import { damp, lerp, rand, Spring, ss } from './util'
const { sin, cos, PI, max } = Math
interface Inside { uv: Prop; wall: Mesh; tongue: Prop; up: Group; low: Group }
const I = new Map<Place, Inside>()
/** Half width and half height of the hollow at depth z (the lips are at −4.4, you look out from inside). */
const wide = (z: number): [number, number] => { const lip = ss(-3.1, -4.5, z), back = ss(1.5, 5, z); return [lerp(lerp(3.7, 2.75, lip), 3.3, back), lerp(lerp(2.75, 1.72, lip), 2.9, back)] }
function hollow() { // the walls, seen from inside
  const A = 72, B = 64, P: number[] = [], C: number[] = [], ix: number[] = []; for (let j = 0; j <= B; j++) { const t = j / B, z = lerp(-4.9, 15, t * t * 0.75 + t * 0.25), [w, h] = wide(z); for (let i = 0; i <= A; i++) { const a = i / A * PI * 2, lip = ss(-4.25, -4.75, z), rid = 1 + 0.018 * sin(a * 9 + z * 2.2) + 0.03 * sin(z * 2.6 + sin(a * 2)) * (sin(a) > 0 ? 1 : 0.4) - 0.0 * lip, flare = 1 + lip * 0.16; P.push(cos(a) * w * rid * flare, sin(a) * h * rid * flare, z); const deep = ss(0, 9, z), g = 0.86 + 0.14 * sin(a * 9 + z * 2.2); C.push(lerp(lerp(236, 200, deep), 214, lip) * g, lerp(lerp(112, 52, deep), 62, lip) * g, lerp(lerp(122, 74, deep), 70, lip) * g, lerp(255, 130, deep)) } } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; ix.push(a, b, a + 1, b, b + 1, a + 1) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('tint', new BufferAttribute(new Uint8Array(C.map((c) => Math.max(0, Math.min(255, c)))), 4, true)); g.setIndex(ix); g.computeVertexNormals(); return g
}
const see = (p: Place) => ({ at: p.w(0, -2.15, -2.6), box: [6.7, 4.3, 3] as [number, number, number], pitch: -0.02, ease: 3, tall: { box: [4.6, 4.7, 3] as [number, number, number], pitch: -0.02 } })
/** Who looks in, and from where: x, y, z, turn, tilt, size. */
const SEATS: Record<string, number[]> = { santa: [1.35, -2.05, -6.6, -0.18, 0.12, 1.15], hamster: [-1.5, -2.7, -7.0, 0.2, -0.1, 1.28], deer: [0.1, 3.9, -7.2, 0, PI, 1.05], grandma: [2.35, -3.0, -8.4, -0.3, -0.05, 1.25], hen: [-0.15, -1.9, -5.7, 0, 0.05, 0.72] }
export const mouth: Scene = {
  at: [0, 3.2, 40], mood: 'mouth',
  build(p) {
    const wall = new Mesh(hollow(), clay({ s: 0.75, rough: 0.43, deep: 1.5, wax: 1.1 })); wall.receiveShadow = true; wall.frustumCulled = false; p.group.add(wall); const up = new Group(), low = new Group(); p.group.add(up, low)
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.265, x = sin(a) * 2.75, z = -4.35 + (1 - cos(a)) * 2.6, t = new Prop('tooth', i > 2 && i < 6 ? 1.05 : 0.95); t.position.set(x, 0, z); t.rotation.set(0, PI - a, PI); up.add(t); const b = new Prop(i === 6 ? 'cavity' : 'tooth', i > 2 && i < 6 ? 0.88 : 0.95); b.position.set(x * 0.95, 0, z + 0.12); b.rotation.set(0, i === 6 ? -a : -a, 0); low.add(b) } up.position.y = 1.62; low.position.y = -1.72
    const tongue = p.prop('tongue', 0, -2.35, -0.7, 0, 1.12), uv = p.prop('uvula', 0, 2.95, 1.2, 0, 1.25); I.set(p, { uv, wall, tongue, up, low })
  },
  set(p) { for (const [w, [x, y, z, ry, rz, s]] of Object.entries(SEATS)) { const a = p.bring(w, x, y, z, ry, s); a.rotation.z = rz; a.mood(w === 'hen' ? 'flat' : 'shock'); a.look = p.w(0, 0, 6) } X.fx.snow = 0; X.span = 7; X.lamp = p.w(0, 0.4, -2); const c = X.carpet; c.visible = true; c.scale.setScalar(0.6); c.seats(1); c.jump(p.w(-0.3, -0.2, -11.5), 0) },
  *play(p) {
    const e = X.egg, w = I.get(p)!, c = X.carpet, { ed, ime } = c, by = (n: string) => p.actors.find((a) => a.who === n) as Actor; X.go(p.n); alone(p, PLACES); X.light.cut('mouth'); shot(see(p)); X.eye.cut(); X.fx.clear(); S.song('mouth', 0.3); S.muffle(true); S.play('splash', { v: 0.6 }); S.play('gulp'); S.loop('mouth_loop', 0.4); S.loop('hover_loop', 0); p.onSize = undefined
    const ax = new Spring(0, 40, 2.6), az = new Spring(0, 34, 2.2), pulse = new Spring(0, 70, 7); let shut = 0, shutTo = 0, bob = 0; const live = p.tick((dt, t) => { w.uv.rotation.set(ax.to(0, dt), 0, az.to(0, dt)); w.uv.scale.set(1.25, 1.72 + 0.05 * sin(t * 3), 1.25); const k = pulse.to(0, dt), b = 1 + 0.012 * sin(t * 5.2) - k * 0.1; w.wall.scale.set(b, b, 1); shut = damp(shut, shutTo, 16, dt); w.up.position.y = 1.62 - shut * 0.85 - k * 0.2; w.low.position.y = -1.72 + shut * 0.85 + k * 0.2; w.tongue.rotation.x = 0.04 * sin(t * 2.3) + k * 0.12; w.tongue.position.y = -2.35 + k * 0.3; w.tongue.scale.set(1.12, 1.12 + 0.05 * sin(t * 2.3), 1.12); bob = t; if (!out) { e.position.copy(p.w(0.08 * sin(t * 1.7), -1.15 + 0.06 * sin(t * 3.1) + k * 0.7, 2.6)); e.body.rotation.z = 0.12 * sin(t * 2.7) + k; e.scale.setScalar(1.9) } }); let out = false
    e.visible = true; e.upright(); e.trail = 0; pulse.v = 9; ax.v = 5; X.eye.shake(0.6); S.play('choke', { r: 0.8 }); ed.mood('shock'); ime.mood('smug'); void bob; yield 0.6; yield say('k1', ed, 'shout'); remark('k2', by('hamster'), 'shout')
    // the little tongue
    let n = 0, dir = 1; const LINES: Record<number, () => void> = { 1: () => remark('k3', by('santa'), 'oh'), 2: () => remark('k4', by('deer'), 'happy'), 3: () => remark('k5', by('grandma'), 'smug'), 4: () => remark('k7', by('hamster'), 'shout') }, flick = (x?: number) => { if (n >= 5 || X.t < wait) return; X.reach = X.t; dir = x === undefined ? -dir : x > X.eye.px(world(w.uv, 0, -1, 0)).x ? -1 : 1
      // it is a punchbag at any time; it only helps when nobody is talking about your teeth
      if (!told()) { wait = X.t + 0.16; az.v += dir * 6; ax.v -= 2; pulse.v += 1.5; S.play('uvula', { v: 0.7 }); X.fx.drops(world(w.uv, 0, -1.2, 0), 3, '#ffd0d8', 2); e.body.rotation.z += dir * 0.2; return }
      const i = n++; az.v += dir * (5 + i * 1.4); ax.v -= 3 + i; S.play('uvula', { n: i + 1 }); X.fx.drops(world(w.uv, 0, -1.2, 0), 6, '#ffd0d8', 2); X.side.run((function* (): Co { yield 0.28; pulse.v += 5 + i * 2.4; S.play('gag', { n: Math.min(3, 1 + (i >> 1)) }); X.eye.shake(0.4 + i * 0.12); shutTo = 0.75; for (const a of p.actors) { a.hit(-3); a.face('shock', 0.5) } yield 0.14; S.play('teeth'); shutTo = 0 })()); wait = X.t + 0.55; const l = LINES[i]; if (l) X.side.run((function* (): Co { yield 0.62; l(); wait = X.t + 0.3 })()) }; let wait = 0
    let idle = false; const nag = p.tick(() => { if (!idle && X.t - max(X.reach, X.actAt) > 10 && X.t > X.sayEnd) { idle = true; speak('k6', ime, 'smug') } })
    act({ label: '戳小舌頭', kind: 'tap', at: () => world(w.uv, 0, -1.05, 0.2), tap: (x) => flick(x), auto: () => flick(), wait: 0.5 }); yield () => n >= 5; act(null); nag(); yield 0.75; yield () => X.t > X.sayEnd - 0.5
    // here it comes
    S.play('breath_in', { r: 0.8 }); pulse.v -= 6; shutTo = -0.5; for (const a of p.actors) a.mood('scared'); yield 0.75; out = true; S.play('cough_big'); X.eye.shake(1.4); pulse.v += 14; e.trail = 1; e.spin.set(-10, 2, 4); X.fx.drops(p.w(0, -0.6, 2), 26, '#ffd0d8', 5); const a0 = e.position.clone(); for (const a of p.actors) { a.mood('scream'); const s = Math.sign(a.position.x || rand(-1, 1)); p.fling(a, v3(s * rand(5, 9), a.who === 'deer' ? 9 : rand(3, 7), -rand(9, 14)), { floor: -60, w: v3(rand(-4, 4), rand(-3, 3), s * -5) }) } c.goto(p.w(-3, 2.4, -26), 0, 2.4); yield over(0.42, (k) => { e.position.lerpVectors(a0, p.w(0, 0, -5.4), k); e.scale.setScalar(1.9 - 0.9 * k) }); S.muffle(false); S.loop('mouth_loop', 0); live(); p.still(); void Vector3
  },
}
