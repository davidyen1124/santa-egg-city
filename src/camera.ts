// The camera. A shot names the box that has to be seen; the camera works out where to stand for this screen, with the caption's room left free.
import { PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { G } from './clay'
const { sin, cos, tan, PI, max, min, exp } = Math
export interface Shot { /** foot of the box, in its middle; may be somebody's living position */ at: Vector3; /** width, height, depth */ box: [number, number, number]; yaw?: number; pitch?: number; /** how quickly it gets there */ ease?: number; roll?: number; /** upright phones */ tall?: Partial<Omit<Shot, 'tall'>>; off?: Vector3; /** where the box sits when there is room to spare: 0 up, 1 down */ v?: number }
export class Eye {
  cam = new PerspectiveCamera(30, 1, 0.1, 400); W = 1; H = 1; s: Shot = { at: new Vector3(), box: [4, 3, 1] }; pad = { top: 0, bottom: 0 }; still = false
  /** where the camera wants to stand and look */
  gp = new Vector3(); gc = new Vector3(); private vp = new Vector3(); private vc = new Vector3(); at = new Vector3(0, 2, 9); to = new Vector3(); private q = 0; private snap = true; private roll = 0
  get tall() { return this.W / this.H < 0.85 }
  size(w: number, h: number) { this.W = w; this.H = h; this.cam.aspect = w / h; this.cam.fov = w < h ? 36 : 30; this.cam.updateProjectionMatrix(); this.snap = true }
  shot(s: Shot) { this.s = s }
  cut() { this.snap = true }
  private aim() {
    const s = this.tall && this.s.tall ? { ...this.s, ...this.s.tall } : this.s, H = this.H, T = tan(this.cam.fov * PI / 360), Tx = T * this.cam.aspect * 0.97, Tt = T * (1 - 2 * this.pad.top / H), Tb = T * (1 - 2 * this.pad.bottom / H), yaw = s.yaw ?? 0, pitch = s.pitch ?? 0.1
    const cp = cos(pitch), sp = sin(pitch), cy = cos(yaw), sy = sin(yaw), [w, h, d] = s.box; let r = -99, l = -99, t = -99, b = -99
    // corners on the picture's own axes: right, up, towards the camera
    for (let i = 0; i < 8; i++) { const x = (i & 1 ? 0.5 : -0.5) * w, y = i & 2 ? h : 0, z = (i & 4 ? 0.5 : -0.5) * d, X = x * cy - z * sy, k = x * sy + z * cy, Y = y * cp - k * sp, Z = y * sp + k * cp; r = max(r, X + Tx * Z); l = max(l, -X + Tx * Z); t = max(t, Y + Tt * Z); b = max(b, -Y + Tb * Z) }
    const D = max((r + l) / (2 * Tx), (t + b) / (Tt + Tb)), X = (r - l) / 2, lo = t - Tt * D, hi = Tb * D - b, Y = lo + (hi - lo) * (s.v ?? (this.tall ? 0.6 : 0.5)), o = s.at, put = (Z: number, v: Vector3) => { const k = Z * cp - Y * sp; return v.set(o.x + X * cy + k * sy, o.y + Y * cp + Z * sp, o.z + k * cy - X * sy) }
    put(D, this.gp); put(max(0, D - 12), this.gc); if (D < 12) put(D - 12, this.gc); if (s.off) { this.gp.add(s.off); this.gc.add(s.off) }
  }
  shake(v: number) { this.q = min(1.4, this.q + v) }
  update(dt: number) {
    this.aim(); const k = this.s.ease ?? 2.6
    if (this.snap) { this.at.copy(this.gp); this.to.copy(this.gc); this.vp.set(0, 0, 0); this.vc.set(0, 0, 0); this.snap = false; this.roll = this.s.roll ?? 0 }
    // critically damped: sets off gently, arrives gently
    const e = exp(-k * dt), step = (x: Vector3, v: Vector3, g: Vector3) => { for (const c of ['x', 'y', 'z'] as const) { const d = x[c] - g[c], j = (v[c] + k * d) * dt; x[c] = g[c] + (d + j) * e; v[c] = (v[c] - k * j) * e } }
    step(this.at, this.vp, this.gp); step(this.to, this.vc, this.gc); this.roll += ((this.s.roll ?? 0) - this.roll) * (1 - e); this.q = max(0, this.q - dt * 2.4)
    const a = this.still ? 0 : this.q * this.q * 0.16, t = G.uTime.value * 36, c = this.cam; c.position.set(this.at.x + sin(t) * a, this.at.y + sin(t * 1.31 + 2) * a, this.at.z); c.lookAt(this.to); c.rotateZ(this.roll + sin(t * 0.83) * a * 0.12); c.updateMatrixWorld()
  }
  /** Pixels of a place. */
  px(p: Vector3) { const v = p.clone().project(this.cam); return { x: (v.x + 1) / 2 * this.W, y: (1 - v.y) / 2 * this.H, behind: v.z > 1 } }
  /** A place d in front of the lens, for things that belong to the screen: x, y from −1 to 1. */
  front(x: number, y: number, d: number, o = new Vector3()) { const T = tan(this.cam.fov * PI / 360) * d; return o.set(x * T * this.cam.aspect, y * T, -d) }
  /** Half the picture's height d in front of the lens. */
  half(d: number) { return tan(this.cam.fov * PI / 360) * d }
  facing(q = new Quaternion()) { return q.copy(this.cam.quaternion) }
}
