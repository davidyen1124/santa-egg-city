// 3 · 煙囪 → 醃蔥. Everybody pulls.
import { Vector3 } from 'three'
import type { Actor } from './actor'
import type { Co } from './co'
import { alone, fly } from './fly'
import { many, Prop } from './props'
import type { Scene } from './scenes'
import { S } from './sound'
import { act, outBack, over, PLACES, say, shot, speak, toss, typo, v3, X, type Place } from './stage'
import { clamp, damp, rand, Spring } from './util'
const { sin, max, min, abs, exp } = Math
/** Mouth of the chimney. */
const TOP = v3(-0.65, 4.42, -0.1), HOUSE = v3(-1.5, 0, 0)
const see = (p: Place, up = 0) => ({ at: p.w(0.1, 0, 0.6), box: [8.2, 6.2 + up, 2.4] as [number, number, number], pitch: 0.07, ease: 2.2, tall: { box: [6.4, 7 + up, 2.4] as [number, number, number], pitch: 0.07 } })
export const house: Scene = {
  at: [116, -5, -70], mood: 'house',
  build(p) {
    p.prop('island'); p.group.add(many('pine', [[-5.4, 0, -1.2, 0, 0.9], [-4.6, 0, 1.6, 1, 0.55], [5.4, 0, -1.6, 2, 1], [5.2, 0, 1.4, 0.4, 0.5], [0.6, 0, -3.4, 0, 1.2], [-3.4, 0, -3.2, 1.4, 1.1], [3.6, 0, -3.3, 0.7, 0.9]]), many('snow', [[-4.4, 0, 0.6, 0, 0.7], [1.0, 0, 1.9, 1, 0.45], [4.7, 0, 0.4, 2, 0.6], [-2.6, 0, 2.6, 0, 0.4]]), many('cloud', [[-10, -1.6, -8, 0.2, 2], [11, 0.4, -9, 0, 2.1], [-8, 6.5, -14, 0, 1.9], [9, 7.8, -15, 0.3, 2.1], [0, -5.6, -7, 0, 2.6], [1, 9.4, -20, 0.1, 1.6]], false))
    p.prop('lamppost', 4.5, 0, 2.0, -0.4, 0.72); p.prop('giftR', -3.5, 0, 2.2, 0.4, 0.8); p.prop('giftP', -3.0, 0, 1.7, 0.1, 0.6)
    const an = p.prop('annex', 2.35, 0, 0, 0, 1); an.name = 'annex'; const l = p.prop('leek', TOP.x, TOP.y, TOP.z); l.name = 'leek'; l.visible = false
  },
  set(p) {
    const h = p.bring('house', HOUSE.x, HOUSE.y, HOUSE.z); h.mood('calm'); const g = p.bring('grandma', 2.35, 0.12, 0.5, 0, 0.9); g.mood('bliss'); p.still(); const an = p.group.getObjectByName('annex') as Prop; an.node.lid.position.set(0, 2.2, 0); an.node.lid.rotation.set(0, 0, 0); an.node.lid.visible = true; p.group.getObjectByName('leek')!.visible = false; X.fx.snow = 0.8; X.fx.wall = 1e9; X.span = 6.5; X.lamp = p.w(0, 2.4, 0)
  },
  *play(p, direct) {
    const c = X.carpet, { ed, ime } = c, e = X.egg, [h, g] = p.actors, an = p.group.getObjectByName('annex') as Prop, leek = p.group.getObjectByName('leek') as Prop, body = h.node.body; let swell = 0, swellTo = 0, creak = 1.5
    const seat0 = () => p.at.clone().add(X.eye.tall ? v3(0.3, 6.6, -2.4) : v3(-4.3, 4.9, -2.6)); p.onSize = () => { if (X.place === p && !pulling) c.goto(seat0()) }; let pulling = false
    const breathe = p.tick((dt, t) => { swell = damp(swell, swellTo, 5, dt); const s = 1 + swell * (0.16 + 0.03 * sin(t * 11)); body.scale.set(s, 1 + swell * 0.07, s); h.node.roof.position.y = (h.node.roof.userData.at as Vector3).y + swell * 0.16 + 0.03 * swell * sin(t * 23); h.lump.at.value.set(p.at.x + HOUSE.x, p.at.y + 1.1, p.at.z + 1, 0.85); h.lump.up.value = swell * 0.42 * (1 + 0.25 * sin(t * 7)); h.mouth!.position.z = 1.04 + h.lump.up.value * 0.95 + 0.03; if (swell > 0.5 && (creak -= dt) < 0) { creak = rand(1, 1.8); h.hit(-1.2); S.play('creak', { v: 0.55 }) } g.node.gran.position.y = (g.node.gran.userData.at as Vector3).y + 0.03 * sin(t * 1.7) })
    let hum = 0; const wash = p.tick((dt) => { if ((hum -= dt) < 0) { hum = 0.5; X.fx.puff(p.w(2.35 + rand(-0.6, 0.6), 1.5, 0.5), 1, '#ffffff', 0.07, 0.4) } })
    yield fly(p, direct, { to: () => p.at.clone().add(TOP).add(v3(0, -0.2, 0)), see: see(p), secs: 2.5, arc: 6, yaw: -0.6, seat: seat0(), song: 'house' }); alone(p, PLACES); S.loop('bathwater_loop', 0.3)
    // down the chimney
    X.side.run(over(0.3, (k) => { e.position.y = p.at.y + TOP.y - 0.2 - 1.2 * k; e.scale.setScalar(1 - 0.3 * k) })); S.play('chimney_plug'); X.fx.puff(p.w(TOP.x, TOP.y + 0.1, TOP.z), 9, '#6b5a5a', 0.2, 1.6); yield 0.35; e.visible = false; h.mood('choke'); h.hit(-4); swellTo = 1; S.play('gulp'); S.play('house_swell', { delay: 0.1 }); X.eye.shake(0.5); g.mood('angry'); yield 0.75
    yield say('f1', g, 'shout'); ed.look = p.w(-1.5, 2, 0); yield say('f2', ed, 'flat', 0.15)
    X.side.run((function* (): Co { yield 0.2; yield 0.1 })()); yield typo('煙囪', '醃蔥', { cy: 0.1, said: () => {
      speak('f3', ime, 'smug'); leek.visible = true; S.play('leek_grow'); X.side.run(over(0.75, (k) => { grow = outBack(k, 2.2) })); X.fx.crumbs(p.w(TOP.x, TOP.y, TOP.z), 12, ['#c9d88a', '#7ab84a'], { v: 2.4 }) }, hold: 1.2 })
    ed.mood('scared'); g.mood('confused'); yield say('f4', g, 'eww', 0.1)
    // 拔蘿蔔. The keyboard hangs over the leaves and everybody on it takes hold
    const team: Actor[] = [ed]; pulling = true; const hold = v3(TOP.x, 0, TOP.z), pullY = new Spring(0, 90, 11); let pull = 0, want = 0, dragging = false, strainS = 0; const H0 = 1.95, topY = () => TOP.y + H0 + pullY.x, over_ = () => p.at.clone().add(v3(hold.x + 0.55, topY() - 1.45, -1.35))
    c.goto(over_(), 0, 4); speak('f5', ed, 'scream')
    const rope = p.tick((dt, t) => {
      if (dragging || want) pull = damp(pull, want, 9, dt); pullY.to(pull, dt); const len = max(0.35, grow * (1 + pullY.x * 0.62)), w = 1 / Math.sqrt(max(0.4, 1 + pullY.x * 0.3)); leek.scale.set(w * min(1, grow), 1, w * min(1, grow)); leek.node.bulb.position.y = -0.35; leek.node.stem.scale.y = len; leek.node.stem.position.y = -0.1; leek.node.top.position.y = 1.4 * len - 0.12; leek.rotation.z = 0.03 * sin(t * 3) + 0.02 * pullY.x * sin(t * 37); h.node.stack.scale.set(1 + 0.1 * abs(pullY.x), 1 + 0.14 * max(0, pullY.x), 1 + 0.1 * abs(pullY.x)); if (pulling) { const q = over_(); c.goto(q, 0, 9) }
      strainS = damp(strainS, dragging ? clamp(pull / 1.3) : 0, 10, dt); S.loop('stretch_loop', strainS > 0.05 ? strainS * 0.6 : 0, 0.8 + strainS * 0.7); for (const a of team) if (strainS > 0.3) a.lean.v += Math.sin(t * 40) * 0.5
      const grip = v3(hold.x, topY() - 0.35, hold.z + 0.05).add(p.at); for (const [i, a] of team.entries()) { const q = a.rig.worldToLocal(grip.clone().add(v3((i % 2 ? 0.1 : -0.1), i * 0.14 - 0.2, 0.1))); a.hands = [q.clone().add(v3(0.09, 0.05, 0)), q.clone().add(v3(-0.09, -0.05, 0))] }
    }); let done = 0, power = 1.0
    const help = function* (who: string, x: number, z: number, s: number, ry: number, line: string, f: 'shout' | 'happy' | 'smug' | 'flat', y = 0.4): Co { const a = p.bring(who, 0, 0, 0, ry, s); c.tilt.add(a); a.position.set(x, 9, z); S.play('whoosh', { r: 0.8 }); yield over(0.36, (k) => (a.position.y = y + 9 * (1 - k * k))); S.play(who === 'hamster' ? 'hamster_land' : 'snow_thud'); c.bump(who === 'hamster' ? -8 : -4); a.hit(-6); for (const q of team) q.hit(3); X.eye.shake(who === 'hamster' ? 0.7 : 0.3); a.mood('happy'); speak(line, a, f); team.push(a) }
    /** Pull until it snaps back (or, the last time, does not). */
    /* every pull that was not enough loosens it a little: whoever keeps trying gets it out */
    const heave = function* (last: boolean): Co {
      let off = false, peak = 0, tired = 1; const up = (k: number) => { want = clamp(k, 0, 1) * 2.0 * power; dragging = k > 0.01; if (k > 0) for (const a of team) a.face('strain', 0.2); if (k > peak + 0.25) { peak = k; S.play('heave', { v: 0.8 }); X.eye.shake(0.2); h.hit(2) } if (k >= 0.92) off = true }, auto = () => X.side.run((function* (): Co { yield over(0.7, (k) => up(k)) })())
      act({ label: '往上拔', kind: 'drag', dir: [0, 1], at: () => p.w(hold.x, topY() - 0.4, 0.5), who: [ed, ...team], drag: (_x, y, end) => { if (off) return; up(end ? 0 : max(0, y * 1.25 * tired)); if (end) { if (peak > 0.2) tired += 0.25; peak = 0 } }, auto, wait: 0.2 }); yield () => off; act(null); void auto
      if (last) { yield () => X.t > X.sayEnd - 0.35; return } want = 2.1 * power; yield 0.12; dragging = false; want = 0; pull = 0; pullY.x = -0.15; pullY.v = -9; S.play('snap'); S.play('boing', { delay: 0.06 }); X.eye.shake(0.8); h.hit(-7); h.face('scream', 0.8); swellTo += 0.12; c.bump(-6); for (const a of team) { a.hit(-6); a.face('dizzy', 0.9) } X.fx.crumbs(p.w(TOP.x, TOP.y + 0.2, 0), 10, ['#7ab84a', '#f3ecd0'], { v: 3 }); g.face('shock', 0.7); yield 0.45
    }
    yield () => X.t > X.sayEnd - 0.2; shot({ at: p.w(-0.1, 1.2, 0.4), box: [7, 8, 2.4], pitch: 0.06, ease: 3.4, tall: { at: p.w(-0.1, 0.5, 0.4), box: [5.9, 9, 2.4] } }); yield heave(false); yield help('santa', 0.75, 0.3, 0.98, -0.45, 'f6', 'happy'); yield 0.5; yield () => X.t > X.sayEnd - 0.35; yield help('hamster', 2.35, -0.25, 1.0, -0.6, 'f7', 'shout'); power = 1.12; yield 0.4; yield heave(false)
    yield help('deer', 1.5, -1.5, 0.8, -0.9, 'f8', 'smug', 0.3); yield 0.7; yield () => X.t > X.sayEnd - 0.35; yield help('hen', -2.7, 0.75, 0.8, 0.5, 'f9', 'flat'); power = 1.25; yield 0.35; yield heave(true); done = 1; void done
    // out it comes
    S.loop('stretch_loop', 0); pulling = false; rope(); S.play('leek_pop'); S.play('cannon'); X.eye.shake(1.4); swellTo = 0; h.mood('oh'); h.hit(12); h.node.stack.scale.setScalar(1); X.fx.puff(p.w(TOP.x, TOP.y + 0.3, 0), 18, '#ffffff', 0.4, 4.5); X.fx.crumbs(p.w(TOP.x, TOP.y, 0), 26, ['#7ab84a', '#f3ecd0', '#ffffff'], { v: 6, s: 0.13 }); p.fling(leek, v3(-2.2, 11, 2.5), { floor: -60, w: v3(1, 2, 5) }); c.goto(p.at.clone().add(v3(1.2, 9.6, -3)), 0, 3); for (const a of team) { a.hands = [v3(0.9, a.H * 0.8, 0.3), v3(-0.9, a.H * 0.8, 0.3)]; a.mood('scream') }
    e.visible = true; e.scale.setScalar(1); e.trail = 1; e.spin.set(9, 4, 2); e.position.copy(p.w(TOP.x, TOP.y, TOP.z)); X.side.run(toss(e, p.w(-1, 12, -1), 0.8, 0.5)); S.play('burp_wind', { delay: 0.15 }); yield 0.45; shot({ ...see(p, 2.6), ease: 3 })
    // the bath goes too
    S.play('tub_launch'); S.loop('bathwater_loop', 0); wash(); const lid = an.node.lid; an.node.lid.parent!.remove(lid); p.group.add(lid); lid.position.set(2.35, 2.2, 0); p.fling(lid, v3(3.4, 9, -1), { floor: -60 }); X.eye.shake(1); g.mood('scream'); speak('f10', g, 'scream'); let v = 1.5; const go = p.tick((dt) => { v += 11 * dt; g.position.y += v * dt; g.rotation.z = 0.12 * sin(X.t * 13); X.fx.drops(p.w(2.35 + rand(-0.4, 0.4), g.position.y + 0.1, 0.2), 3, '#9fe0ff', 1.2) }); yield 1.5; S.play('splash'); yield () => X.t > X.sayEnd - 0.1
    const deer = team.find((a) => a.who === 'deer')!; for (const a of team) a.mood(a === deer ? 'eww' : 'eww'); h.mood('bliss'); X.fx.puff(p.w(-1.5, 0.9, 1.4), 12, '#c9e88a', 0.3, 2.4); yield say('f11', deer, 'eww', 0.1); go(); an.add(lid); lid.visible = false; breathe(); for (const a of team) if (a !== ed) { a.visible = false; a.hands = [null, null] } ed.hands = [null, null]; ed.mood('scared'); void exp
    e.position.copy(p.w(-1, 11, -1))
  },
}
let grow = 0
