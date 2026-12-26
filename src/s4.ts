// 4 · 平安夜 → 平安噎. Six snowmen, one egg, and it is their best performance.
import { Vector3 } from 'three'
import type { Actor } from './actor'
import type { Co } from './co'
import { alone, fly } from './fly'
import { many, piece, Prop } from './props'
import type { Scene } from './scenes'
import { S } from './sound'
import { act, over, PLACES, remark, say, shot, speak, told, toss, typo, v3, X, type Place } from './stage'
import { damp, rand, Spring } from './util'
const { sin, abs, max } = Math
const HATS = ['top', 'bucket', 'bamboo', 'beanie', 'muff', 'pot'] as const, BOW = ['bowR', 'bowG', 'bowY'] as const
/** Stille Nacht, Franz Xaver Gruber, 1818. In C. */
const TUNE = ['g4', 'a4', 'g4', 'e4', 'g4', 'a4', 'g4', 'e4', 'd5', 'd5', 'b4', 'c5', 'c5', 'g4'], LAST = [['d5', 0], ['d5', 0.5], ['f5', 0.72], ['d5', 1.22], ['b4', 1.44], ['c5', 1.94], ['e5', 2.7]] as const
const at = (i: number, tall: boolean): [number, number, number] => (tall ? [(i % 3 - 1) * 1.75, (i < 3 ? 0.4 : 1.7), i < 3 ? 0 : -1.15] : [(i - 2.5) * 1.62, i % 2 ? 0.84 : 0.4, i % 2 ? -1.15 : 0])
const see = (p: Place) => ({ at: p.w(0, 0, 0.3), box: [10.4, 4.5, 3] as [number, number, number], pitch: 0.13, ease: 2.4, tall: { box: [5.6, 6.2, 3] as [number, number, number], pitch: 0.16 } })
export const choir: Scene = {
  at: [166, 1, -88], mood: 'choir',
  build(p) {
    p.prop('island', 0, 0, 0, 0, 1.12); p.prop('risers', 0, 0, 0.0, 0, 1); p.prop('risers', 0, 0.42, 0, 0, 1).visible = false; p.prop('stand', 0.95, 0, 2.05, 0.4, 0.62); p.prop('lamppost', -5.6, 0, 0.8, 0.3, 1.05); p.prop('lamppost', 5.6, 0, 0.8, -0.3, 1.05); const m = p.prop('moon', 3.4, 4.5, -10, -0.25, 1.2, false); m.name = 'moon'
    p.group.add(many('pine', [[-6, 0, -1.8, 0, 1.3], [6.1, 0, -1.7, 1, 1.25], [-4.7, 0, -3, 2, 1.6], [4.9, 0, -3.1, 0.5, 1.5], [-2.6, 0, -4, 0, 1.4], [2.7, 0, -4, 1, 1.5], [0, 0, -4.4, 2, 1.7]]), many('snow', [[-5.4, 0, 2.2, 0, 0.7], [5.2, 0, 2.3, 1, 0.6], [2.9, 0, 3, 2, 0.4]]), many('cloud', [[-11, 1, -10, 0.2, 2.2], [12, -1.6, -8, 0, 2.3], [-8, 8.6, -18, 0, 2], [0, -5, -8, 0, 2.6]], false)); for (const [x, y, z, s] of [[-7.4, 6.4, -9, 0.8], [-3.9, 8.7, -12, 0.6], [8.4, 9.4, -13, 0.7], [0.4, 9.8, -14, 0.6]]) p.prop('star', x, y, z, rand(-0.3, 0.3), s, false)
  },
  set(p) {
    HATS.forEach((h, i) => { const a = p.bring('snowman' + i, 0, 0, 0, 0, 1.02); for (const m of [...a.node.head.children]) if (m.name === 'hat') m.removeFromParent(); const hat = piece('hats', h, 1), bow = piece('hats', BOW[i % 3], 1); hat.name = bow.name = 'hat'; hat.position.set(0, h === 'muff' ? 0.42 : 0.78, h === 'muff' ? 0 : 0.0); bow.position.set(0, -0.06, 0.4); a.node.head.add(hat, bow); a.mood('calm') }); const c = p.bring('penguin', 0, 0, 2.55, 0, 0.98); c.mood('smug'); place(p); p.still(); X.fx.snow = 1; X.fx.wall = 1e9; X.span = 7.5; X.lamp = p.w(0, 1.4, 0)
  },
  *play(p, direct) {
    const c = X.carpet, { ed, ime } = c, e = X.egg, men = p.actors.slice(0, 6), pen = p.actors[6], seat = () => p.at.clone().add(X.eye.tall ? v3(0.2, 4.5, -3.4) : v3(-4.5, 3.25, -3.6)); p.onSize = () => { place(p); if (X.place === p) c.goto(seat()) }
    const cheeks = men.map(() => new Spring(0, 260, 11)), full = men.map(() => 0); let who = 2, lead = 0, sway = 0; const moon = p.group.getObjectByName('moon') as Prop; void moon
    const puff = p.tick((dt, t) => { men.forEach((a, i) => { const k = max(0, cheeks[i].to(full[i], dt)), s = a.scale.x, l = v3(0.3, 1.18, 0.34), r = v3(-0.3, 1.18, 0.34); a.rig.localToWorld(l); a.rig.localToWorld(r); a.lump.at.value.set(l.x, l.y, l.z, 0.2 * s); a.lump2.at.value.set(r.x, r.y, r.z, 0.2 * s); a.lump.up.value = a.lump2.up.value = k * 0.23 * s * (1 + 0.12 * sin(t * 24)); if (full[i]) a.lean.v += sin(t * 31) * 0.35; else a.lean.v += (0.06 * sin(t * 2.4 + i) * sway - a.lean.x) * 30 * dt }); const b = lead ? 0.5 * sin(t * 6.4) : 0; pen.hands = lead ? [v3(0.62, 1.15 + b, 0.3), v3(-0.62, 1.15 - b, 0.3)] : [null, null]; pen.lean.v += lead * sin(t * 6.4) * 0.12 }); 
    yield fly(p, direct, { to: () => men[who].mouthAt(), see: see(p), secs: 2.9, arc: 6, yaw: -0.65, seat: seat(), song: '', near: (k) => { if (k > 0.52 && !said) { said = true; speak('g1', pen, 'smug'); pen.turn.v = 0; S.play('baton', { delay: -0 }) } } }); alone(p, PLACES)
    // breathing in, and the egg with it
    e.visible = false; for (const a of men) a.face('oh', 0.6); S.play('breath_in', { v: 0.7 }); S.play('gulp'); men[who].mood('choke'); men[who].hit(-5); full[who] = 1; S.play('puff'); X.eye.shake(0.4); X.fx.stars(men[who].mouthAt(), 7); yield () => X.t > X.sayEnd; yield 0.3; pen.mood('angry'); yield typo('平安夜', '平安噎', { cy: 0.44, said: () => void speak('g2', ime, 'smug'), hold: 1.7 }); yield say('g3', ed, 'angry', 0.15)
    pen.face('shout', 1.6); lead = 1; sway = 1; S.play('baton'); speak('g4', pen, 'shout'); yield 0.5
    // hiccup after hiccup, and every one is the next note
    let n = 0, busy = false; const sing = (a: Actor, note: string, v = 0.66) => { const low = X.t < X.sayEnd ? 0.75 : 1; S.play('note_' + note, { v: v * low }); S.play('sing_' + note, { v: 0.9 * low }); a.face('shout', 0.5); a.sq.v += 9; X.fx.stars(a.mouthAt(), 3, 2) }
    const hop = () => {
      if (busy || n >= TUNE.length) return; const a = men[who], note = TUNE[n++], from = who; busy = true; X.reach = X.t; full[from] = 0; cheeks[from].v = -8; a.mood('happy'); a.nod.v += 6; S.play('hiccup', { v: 0.55 }); sing(a, note); X.eye.shake(0.1); let next = from; while (next === from) next = Math.floor(rand(6)); if (n % 4 !== 0) next = Math.max(0, Math.min(5, from + (rand() < 0.5 ? -1 : 1) * (rand() < 0.3 ? 2 : 1))); if (next === from) next = (from + 1) % 6; who = next; e.visible = true; e.scale.setScalar(0.85); e.position.copy(a.mouthAt()); e.spin.set(11, 2, 3)
      X.side.run((function* (): Co { yield toss(e, () => men[next].mouthAt(), 0.34, 0.75); if (n >= TUNE.length) { busy = false; return } e.visible = false; men[next].mood('choke'); men[next].hit(-4); full[next] = 1; S.play('gulp', { v: 0.6 }); S.play('puff', { v: 0.4 }); busy = false; last = X.t; if (n === 3) remark('g5', men[(next + 1) % 6], 'confused'); if (n === 6) remark('g6', pen, 'shout') })())
    }; let last = X.t
    act({ label: '戳噎到的雪人', kind: 'tap', at: () => { const q = men[who].mouthAt(); q.y -= 0.12; return q }, who: men, tap: (x, y) => { const q = X.eye.px(men[who].mouthAt()), d = Math.hypot(q.x - x, q.y - y) / Math.min(X.eye.W, X.eye.H); if (d < 0.24) hop() }, auto: hop, wait: 0.3 })
    for (const [i, a] of men.entries()) p.pokes.set(a, () => { if (i === who) hop(); else { a.hit(-3); a.face('shock', 0.6); S.play('snow_thud', { v: 0.6 }) } }); const wait = p.tick(() => { if (!busy && X.t - last > 2 && X.t > X.sayEnd) { last = X.t; hop() } }); yield () => n >= TUNE.length && !busy; act(null); wait(); yield told; p.pokes.clear()
    // and now all together: the egg stays up in the air, everybody blows
    lead = 1; for (const a of men) a.mood('happy'); shot({ ...see(p), box: [10.4, 6, 3], tall: { box: [5.6, 7.4, 3], pitch: 0.1 }, ease: 1.6 }); const t0 = X.t; let up = 0; const float = p.tick((dt) => { up = damp(up, 1, 1.1, dt); e.position.copy(p.w(0.9 * sin(X.t * 1.7), 3.6 + up * 1.2 + 0.18 * sin(X.t * 5), 0.4)) }); e.visible = true; e.trail = 1; pen.mood('cry')
    for (const [i, [note, s]] of LAST.entries()) { yield () => X.t - t0 > s * 1.35 + 0.2; men.forEach((a, j) => { a.sq.v += 6 + (j % 2) * 2; a.face(i === 6 ? 'scream' : 'shout', i === 6 ? 1.6 : 0.5) }); S.play('note_' + note); S.play('choir_' + note); if (i > 3) S.play('choir_' + ({ b4: 'g4', c5: 'e4', e5: 'g4', d5: 'b4' } as Record<string, string>)[note], { v: 0.55 }); X.fx.stars(p.w(rand(-3, 3), 3.5, 0), 4, 3); if (i === 6) X.eye.shake(0.4) }
    yield 0.9; S.play('applause', { v: 0.8 }); X.fx.drops(pen.head(), 8, '#9fe0ff', 1.6); yield say('g7', pen, 'cry', 0.1); float(); lead = 0; sway = 0; puff(); e.scale.setScalar(1); void damp; void Vector3; void abs; void over
  },
}
let said = false
/** Upright phones get two rows of three. */
function place(p: Place) { p.actors.forEach((a, i) => { if (i < 6) a.position.set(...at(i, X.eye.tall)) }) }
