// Between the scenes the camera flies with the egg, and the keyboard comes screaming after it.
import { Vector3 } from 'three'
import type { Shot } from './camera'
import type { Co } from './co'
import { S } from './sound'
import { over, shot, v3, X, type Place } from './stage'
import { rand } from './util'
export interface Flight { /** where it ends up */ to: () => Vector3; /** what the camera sees there */ see: Shot; song?: string; secs?: number; yaw?: number; arc?: number; /** seat of the keyboard on the new set */ seat: Vector3; seatYaw?: number; near?: (k: number) => void; from?: Vector3; /** no egg this time: the camera goes with the keyboard */ solo?: boolean }
const pos = v3(), low = v3(), lamp = v3()
export function* fly(p: Place, direct: boolean, f: Flight): Co {
  const e = X.egg, c = X.carpet; e.visible = !f.solo; e.scale.setScalar(1); e.trail = f.solo ? 0 : 1; if (f.solo && !direct) e.position.copy(c.position); c.visible = true; c.scale.setScalar(0.74); c.seats(1); c.enter.visible = false; c.hot.fill(0)
  if (direct) { e.position.copy(p.at).add(f.from ?? v3(-9, 8, 4)); c.jump(f.seat, f.seatYaw ?? 0); X.eye.shot(f.see) } else X.go(p.n)
  if (f.song !== undefined) S.song(f.song, 1.2); S.loop('hover_loop', 0.22); if (!f.solo) S.loop('egg_fly_loop', 0.5); if (!direct) S.play('whoosh', { v: 0.8 }); e.body.rotation.set(0, 0, 0); e.rotation.y = direct ? 0 : f.yaw ?? -0.75; e.spin.set(direct ? 7 : 0, 0, direct ? 3 : -7.5)
  const home = X.lamp, yaw = f.yaw ?? -0.75, EASE = 5; if (!direct) X.lamp = lamp
  const a = e.position.clone(), secs = direct ? 1.15 : f.secs ?? 2.5, right = v3(Math.cos(yaw), 0, -Math.sin(yaw)), near = v3(Math.sin(yaw), 0, Math.cos(yaw)), v = v3(), ride = v3(); let there = direct, puff = 0
  if (!direct) { shot({ at: low, box: [4.6, 3.1, 2], yaw, pitch: 0.1, ease: EASE, tall: { box: [4.4, 5, 2], v: 0.5 } }); c.ed.mood('scream'); c.ime.mood('happy'); c.air = 1 }
  yield over(secs, (t) => {
    // sets off gently enough for the camera to stay with it, arrives like a cannonball
    const k = direct ? t : t * t * (1.6 - 0.6 * t), dk = (3.2 * t - 1.8 * t * t) / secs, b = f.to(), arc = direct ? 1.2 : f.arc ?? 7; pos.lerpVectors(a, b, k); pos.y += arc * 4 * k * (1 - k); e.position.copy(pos)
    if (!direct) {
      v.subVectors(b, a).multiplyScalar(dk); v.y += arc * 4 * (1 - 2 * k) * dk; const tall = X.eye.tall, big = 1 + 0.8 * Math.sin(Math.PI * Math.min(1, t * 1.25)); e.scale.setScalar(Math.max(1, big)); lamp.copy(pos)
      // both the camera and the keyboard follow on springs, so they are told where the egg will be by the time they get there
      low.copy(pos).addScaledVector(v, 2 / EASE).y -= tall ? 1.7 : 1.35
      if (t < 0.66) { ride.copy(pos).addScaledVector(v, 2 / 6).addScaledVector(right, f.solo ? 0 : tall ? -0.1 : -2.0).addScaledVector(near, f.solo ? 0 : tall ? -2 : -2.6); ride.y += (f.solo ? -0.6 : tall ? 1.6 : -0.1) + 0.25 * Math.sin(X.t * 7); c.goto(ride, yaw + 0.22, 6) } else c.goto(f.seat, f.seatYaw ?? 0, 2.6)
      if (!there && t > 0.64) { there = true; c.air = 0; shot({ ...f.see, ease: 3.2 }) }
      if ((puff += X.dt) > 0.07) { puff = 0; X.fx.puff(v3(pos.x + rand(-3, 3), pos.y + rand(-2, 1.5), pos.z + rand(-3, 1)), 1, rand() < 0.3 ? '#ffd45a' : '#ffffff', 0.13, 0.3) }
    }
    f.near?.(t)
  })
  X.lamp = home; e.trail = 0; c.air = 0; e.scale.setScalar(1); e.rotation.y = 0; S.loop('egg_fly_loop', 0); c.goto(f.seat, f.seatYaw ?? 0, 2.6); c.ed.mood('scared'); X.eye.shot(f.see)
}
/** The set before is out of the picture. */
export const alone = (p: Place, all: Place[]) => { for (const q of all) q.group.visible = q === p }
