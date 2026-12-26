// 1 · The roof. 拍背, then 哈姆立刻.
import { Vector3 } from 'three'
import type { Co } from './co'
import { alone, fly } from './fly'
import { many, piece, Prop } from './props'
import type { Scene } from './scenes'
import { S } from './sound'
import { act, Lump, outBack, over, PLACES, purple, remark, say, shot, speak, tapping, told, toss, typo, v3, world, X, type Place } from './stage'
import { damp, rand } from './util'
const { sin, max } = Math
const seat = () => (X.eye.tall ? v3(0, 4.15, -2.9) : v3(-4.0, 2.05, -2.4)), see = (p: Place) => ({ at: p.at, box: [8.8, 4.1, 3] as [number, number, number], pitch: 0.2, ease: 2.4, tall: { box: [5.2, 6.2, 3] as [number, number, number], pitch: 0.24, v: 0.8 } })
/** What was in there all these years: thing, its noise, how far it is thrown, size. */
const OUT = [['bell', 'bell_out', 1.5], ['sock', 'sock_out', 1.35], ['receipt', 'receipt_out', 1.5], ['drumstick', 'drumstick_out', 1.3], ['cane', 'pop_out', 0.8], ['giftG', 'pop_out', 0.7]] as const
export const roof: Scene = {
  at: [14, -6, -62], mood: 'roof',
  build(p) {
    p.prop('roofslab'); p.prop('tank', -5.6, 0, -2.9, 0.3, 1.0); p.prop('shed', 4.9, 0, -2.9, -0.25, 1.05); p.prop('antenna', 2.4, 0, -3.8, 0.4, 1.15); p.prop('ac', -3.5, 0, -3.8, 0.1, 1); p.prop('ac', -2.0, 0, -3.8, 0, 1); p.prop('line', -0.2, 0, -3.6, 0, 0.95)
    const sl = p.prop('sleigh', 3.0, 0.42, -1.5, -0.9, 0.95); sl.rotation.set(0.5, -0.9, 0.35); p.group.add(many('snow', [[-5.6, 0, 1.2, 0, 1.1], [5.6, 0, 1.4, 1, 1], [3.2, 0, -1.2, 2, 1.35], [-1.2, 0, -2.9, 0.4, 0.8], [6, 0, -0.8, 0, 0.8]]))
    for (const [m, x, y, z, r, s] of [['bldA', -11, -7.5, -6, 0.3, 1.9], ['bldB', -7.6, -10.5, -11, -0.1, 2], ['tall', 6.5, -14.5, -18, 0.2, 1.5], ['bldD', 11.5, -9, -7, -0.3, 1.9], ['bldC', 0.5, -8.6, -12, 0.1, 2.1], ['bldA', 15, -8, -14, 0.2, 2.1], ['bldD', -15, -9, -14, 0.4, 2.1], ['bldB', -2.8, -13, -20, 0.1, 2.1], ['bldC', 12, -9.5, 2, -0.5, 1.6], ['bldC', -12, -9.5, 2.5, 0.5, 1.7]] as const) p.prop(m, x, y, z, r, s, false)
    p.group.add(many('cloud', [[-10, -4.6, 6, 0.2, 1.8], [10, -4.4, 6.5, -0.2, 1.9], [0, -5.4, 8, 0, 2.2], [-17, -5, -4, 0, 2.4], [18, -5, -5, 0.3, 2.4], [-6, -4, -9, 0, 1.6], [8, -5, -11, 0, 2]], false))
    const slab = p.group.children[0]; void slab; const palm = piece('hands', 'five', 2.3, '#f3b48c'); palm.name = 'palm'; palm.visible = false; p.group.add(palm); for (const [m, , s] of OUT) { const o = new Prop(m, s); o.name = 'o_' + m; o.visible = false; p.group.add(o) } const t = new Prop('pine', 0.62); t.name = 'o_tree'; t.visible = false; p.group.add(t)
  },
  set(p) { const sa = p.bring('santa', 0, 0, 0.3, 0.75); sa.mood('choke'); purple(sa, 0.55); sa.hands = [v3(0.16, 1.32, 0.62), v3(-0.16, 1.26, 0.64)]; const h = p.bring('hen', 3.4, 0, 1.2, -0.55); if (X.eye.tall) h.position.set(-1.75, 0, 1.75), h.rotation.y = 0.45; h.mood('flat'); const ha = p.bring('hamster', 0, 0, -1.0, 0, 1.42); ha.visible = false; p.still(); p.group.traverse((o) => { if (o.name.startsWith('o_')) o.visible = false }); X.fx.snow = 1; X.fx.wall = 1e9; X.span = 6.5; X.lamp = p.w(0, 0, 0) },
  *play(p, direct) {
    const c = X.carpet, { ed, ime } = c, [sa, hen, ha] = p.actors, lump = new Lump(sa), get = (n: string) => p.group.getObjectByName(n)!, palm = get('palm'); lump.x.x = 0.62; lump.to = 0.62; lump.up = 0.2; p.onSize = () => { if (X.place === p) c.goto(p.at.clone().add(seat())); if (X.eye.tall) hen.position.set(-1.75, 0, 1.75), hen.rotation.y = 0.45; else hen.position.set(3.4, 0, 1.2), hen.rotation.y = -0.55 }
    let lift = 0, liftTo = 0, strain = 0, gag = 1; const off = p.tick((dt, t) => { lump.update(dt); lift = damp(lift, liftTo, 14, dt); strain *= Math.exp(-7 * dt); sa.rig.position.y = lift + strain * 0.28; if ((gag -= dt) < 0) { gag = rand(1.1, 1.7); if (!ha.visible) { sa.hit(-1.6); sa.nod.v += 2; lump.x.v += 4; S.play('choke', { v: 0.8 }) } } if (sa.want === 'choke') { sa.node.head.rotation.z = 0.07 * sin(t * 21) + (ha.visible ? 0.16 : 0); sa.node.hat.rotation.z = 0.1 * sin(t * 9) } else sa.node.head.rotation.z = 0 })
    hen.look = p.w(0, 1.6, 1); ed.look = ime.look = sa.position.clone().add(p.at).add(v3(0, 1.6, 0)); X.side.run((function* (): Co { yield 1; if (!direct) yield () => X.place === p; alone(p, PLACES) })())
    yield fly(p, direct, { solo: true, to: () => p.at.clone().add(seat()).add(v3(0, 0.6, 0)), see: see(p), secs: 2.3, arc: 5, yaw: -0.2, seat: p.at.clone().add(seat()), song: 'roof' }); alone(p, PLACES); X.egg.visible = false
    // your hand
    ed.mood('scared'); speak('b1', ed); const from = v3(-2.5, 1.75, -0.6), hit = v3(-0.62, 1.05, -0.12); palm.rotation.set(-0.3, 1.5, -1.25); palm.position.copy(from)
    yield tapping(3, { label: '拍背', at: () => world(sa, -0.3, 1.2, 0), who: [sa] }, (i) => { palm.visible = true; X.side.run((function* (): Co { yield over(0.07, (k) => palm.position.lerpVectors(from, hit, k)); S.play('backslap'); sa.hit(-5); sa.nod.v += 5.5; sa.lean.v -= 2.4; X.eye.shake(0.45); X.fx.puff(p.w(hit.x, hit.y, 0.2), 6, '#ffffff', 0.14); sa.face('scream', 0.35); lump.to = 0.97; S.play('lump_up', { n: 4 + i }); yield 0.2; lump.to = 0.62; S.play('lump_down', { delay: 0.05 }); S.play('choke', { delay: 0.18 }); yield over(0.2, (k) => palm.position.lerpVectors(hit, from, k)); if (i === 2) palm.visible = false })()) }, 0.34)
    yield 0.5; yield say('b2', ed, 'shout'); yield typo('哈姆立克', '哈姆立刻', { said: () => void speak('b3', ime, 'smug'), hold: 1.1 })
    // immediately
    ha.visible = true; ha.mood('happy'); ha.rotation.y = 0; S.play('whoosh', { r: 0.7 }); sa.look = p.w(0, 9, 0); sa.face('shock', 0.6); yield over(0.34, (k) => { ha.position.set(0.9, 13 * (1 - k * k), -1.05) }); S.play('hamster_land'); X.eye.shake(1.15); ha.hit(-9); sa.hit(9); hen.hit(8); ed.hit(4); ime.hit(4); c.bump(-3); X.fx.puff(p.w(0.2, 0.1, -0.7), 16, '#ffffff', 0.34, 4); X.fx.feathers(p.w(3.4, 1.2, 1.2), 5); sa.look = null; X.side.run((function* (): Co { yield over(0.5, (k) => { sa.position.y = 1.1 * 4 * k * (1 - k); hen.position.y = 0.8 * 4 * k * (1 - k); sa.rotation.y = 0.75 * (1 - k) }) })()); yield 0.55
    speak('b4', ha, 'shout'); S.play('hamster', { delay: 0.1 }); yield over(0.3, (k) => { ha.position.x = 0.9 - 0.3 * k; ha.rotation.y = -0.3 * k; ha.lean.v += 0.4 }); const hug = (r: number) => { ha.hands = [v3(0.02 - 0.1 * r, 0.6 + 0.1 * r, 1.34 - 0.26 * r), v3(-0.62 + 0.12 * r, 0.56 + 0.1 * r, 1.14 - 0.26 * r)] }; hug(0); sa.hands = [v3(0.95, 1.5, 0.5), v3(-0.95, 1.5, 0.5)]; S.play('squeeze', { n: 1 }); liftTo = 0.22; sa.hit(3)
    yield () => X.t > X.sayEnd - 0.1; speak('b5', ha, 'happy')
    let n = 0, wait = 0; const mouth = () => sa.mouthAt().add(v3(0, 0, 0.2)), tree = get('o_tree'), sq = () => {
      if (n > 8 || X.t < wait) return; X.reach = X.t
      // the tree is stuck until everybody has said what they think of the rest
      if (n === 7 && !told()) { wait = X.t + 0.24; strain = 0.8; sa.hit(5); sa.face('scream', 0.3); ha.hit(-2); X.eye.shake(0.25); S.play('squeeze', { n: 6 }); S.play('tree_rustle', { v: 0.5 }); return }
      const i = n++; wait = X.t + 0.3; strain = 1; hug(1); X.side.run((function* (): Co { yield 0.16; hug(0) })()); sa.hit(6 + i * 0.4); sa.face('scream', 0.4); ha.face('strain', 0.45); ha.hit(-3); ha.nod.v -= 3; X.eye.shake(0.22 + i * 0.05); S.play('squeeze', { n: Math.min(6, 1 + i) }); lump.to = 0.1 + i * 0.1; S.play('lump_up', { n: Math.min(6, 1 + i), delay: 0.06 })
      if (i < 6) { const [m, snd, s] = OUT[i], o = get('o_' + m); o.visible = true; o.position.copy(mouth()).sub(p.at); o.scale.setScalar(s); const k = i % 2 ? -1 : 1; p.fling(o, v3(k * rand(1.8, 3.4), rand(4.6, 6), rand(1.2, 2.2)), { r: m === 'giftG' ? 0.02 : 0.24, snd: i > 3 ? 'snow_thud' : undefined, w: m === 'giftG' ? v3(0, 3, 0) : undefined }); S.play('pop_out'); S.play(snd, { delay: 0.05 }); X.fx.drops(mouth(), 5); if (i === 1) { remark('b6', sa, 'oh'); wait = X.t + 0.5 } if (i === 2) { remark('b7', sa, 'shock'); wait = X.t + 0.5 } if (i === 4) { remark('b8', ha, 'happy'); wait = X.t + 0.5 } }
      else if (i === 6) { tree.visible = true; S.play('stretch'); S.play('tree_rustle'); wait = X.t + 0.5 }
      else if (i === 7) { stuckTree = false; tree.scale.setScalar(0.62); const at = tree.position.clone(); tree.rotation.set(0, 0, 0); tree.position.copy(at); p.fling(tree, v3(-2.4, 5.4, 1.4), { r: 0.02, w: v3(0, 5, 0), snd: 'snow_thud', b: 0.3 }); S.play('tree_out'); S.play('cannon'); X.fx.crumbs(mouth(), 16, ['#2f9a5c', '#e8392f', '#ffc53a'], { v: 3.4 }); wait = X.t + 0.5 }
    }; let stuckTree = true
    const hold = p.tick(() => { if (tree.visible && stuckTree) { const q = mouth().sub(p.at); tree.position.set(q.x, q.y - 0.02, q.z - 0.45); tree.rotation.set(1.35 + 0.05 * sin(X.t * 30), 0, 0); tree.scale.setScalar(0.42) } })
    act({ label: '用力擠', kind: 'tap', at: () => world(sa, 0, 0.75, 0.7), who: [sa, ha], tap: sq, auto: sq, wait: 0.6 }); yield () => n > 8; act(null); hold(); void outBack; void Vector3; void max
    // and there it is
    const e = X.egg; e.visible = true; e.scale.setScalar(1.1); e.trail = 1; e.spin.set(12, 0, 5); e.position.copy(mouth()); lump.up = 0; purple(sa, 0); sa.hit(14); S.play('cannon', { n: 2 }); X.eye.shake(1.2); X.fx.stars(mouth(), 10, 5); X.fx.drops(mouth(), 16, '#9fe0ff', 5); X.fx.puff(mouth(), 9, '#ffffff', 0.24, 3); sa.mood('shock'); shot({ ...see(p), box: [9, 5.6, 3] }); X.side.run(toss(e, p.w(4, 13, -4), 0.75, 0.5)); speak('b9', ha, 'shout'); yield 0.55; ha.hands = [v3(0.95, 2.2, 0.5), v3(-0.95, 2.2, 0.5)]; liftTo = 0; sa.hands = [null, null]; yield () => X.t > X.sayEnd; sa.mood('bliss'); yield say('b10', sa); ha.hands = [v3(0.7, 0.8, 0.9), v3(-0.7, 0.8, 0.9)]; ha.mood('proud'); yield say('b11', ha, 'proud', 0.1)
    e.visible = false; hen.look = X.eye.at; hen.turn.v += 3; S.play('cluck'); yield say('b12', hen, 'angry', 0.2); off(); e.position.copy(p.w(3, 9, -3))
  },
}
