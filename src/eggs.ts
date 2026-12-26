// Every egg in Taiwan, falling, rolling and piling up. Spheres in the sums, eggs in the picture.
import { DynamicDrawUsage, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { clay } from './clay'
import { solid } from './props'
import { S } from './sound'
import { rand } from './util'
export const KINDS = ['egg_tea', 'egg_lu', 'egg_pi', 'egg_salt', 'egg_quail', 'egg_soft', 'egg_peeled', 'egg_fried'] as const
const CELL = 0.62, m4 = new Matrix4(), q = new Quaternion(), ax = new Vector3(), sv = new Vector3(), pv = new Vector3()
export class Eggs extends Group {
  x: Float32Array; v: Float32Array; Q: Float32Array; /** 0 not there · 1 hangs on the tree · 2 loose · 3 blown away */ st: Uint8Array; s: Float32Array; private meshes: InstancedMesh[]; private grid = new Map<number, number[]>(); per: number; r = 0.27; private hush = 0
  /** things they cannot go through: x, z, radius, height */ posts: number[][] = []; /** ground: half widths of the oval */ rx = 7.4; rz = 5.4; hang: Vector3[] = []; on: ((i: number, o: Vector3) => Vector3) | null = null
  constructor(public n: number) {
    super(); this.per = Math.ceil(n / KINDS.length); this.n = n = this.per * KINDS.length; this.x = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.Q = new Float32Array(n * 4); this.st = new Uint8Array(n); this.s = new Float32Array(n)
    this.meshes = KINDS.map((k) => { const m = new InstancedMesh(solid(k), clay({ s: 0.8, rough: k === 'egg_peeled' || k === 'egg_soft' ? 0.3 : 0.45 }), this.per); m.instanceMatrix.setUsage(DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.add(m); return m }); for (let i = 0; i < n; i++) q.setFromAxisAngle(ax.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), rand(3)).toArray(this.Q, i * 4)
  }
  empty() { this.st.fill(0); this.s.fill(0) }
  drop(i: number, vx = 0, vy = 0, vz = 0) { this.st[i] = 2; this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz }
  update(dt: number) {
    const { x, v, st, n, r } = this, D = r * 2 * 0.93; dt = Math.min(dt, 0.025); this.hush -= dt; let hits = 0
    for (let i = 0; i < n; i++) { const a = i * 3; if (st[i] === 1) { this.on!(i, pv); x[a] = pv.x; x[a + 1] = pv.y; x[a + 2] = pv.z } else if (st[i] >= 2) { v[a + 1] -= (st[i] === 3 ? 2 : 14) * dt; x[a] += v[a] * dt; x[a + 1] += v[a + 1] * dt; x[a + 2] += v[a + 2] * dt; if (x[a + 1] < -14) st[i] = 0 } }
    const g = this.grid; for (let it = 0; it < 2; it++) {
      g.clear(); const key = (a: number, b: number, c: number) => (a + 64) * 16384 + (b + 64) * 128 + (c + 64); for (let i = 0; i < n; i++) if (st[i] === 2) { const a = i * 3, k = key(Math.floor(x[a] / CELL), Math.floor(x[a + 1] / CELL), Math.floor(x[a + 2] / CELL)); const l = g.get(k); if (l) l.push(i); else g.set(k, [i]) }
      for (let i = 0; i < n; i++) if (st[i] === 2) {
        const a = i * 3, cx = Math.floor(x[a] / CELL), cy = Math.floor(x[a + 1] / CELL), cz = Math.floor(x[a + 2] / CELL)
        for (let p = -1; p < 2; p++) for (let o = -1; o < 2; o++) for (let c = -1; c < 2; c++) { const l = g.get(key(cx + p, cy + o, cz + c)); if (l) for (const j of l) if (j > i) { const b = j * 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < D * D && d2 > 1e-6) { const d = Math.sqrt(d2), k = (D - d) * 0.5 / d, vn = ((v[b] - v[a]) * dx + (v[b + 1] - v[a + 1]) * dy + (v[b + 2] - v[a + 2]) * dz) / d; x[a] -= dx * k; x[a + 1] -= dy * k; x[a + 2] -= dz * k; x[b] += dx * k; x[b + 1] += dy * k; x[b + 2] += dz * k; if (vn < 0) { const e = vn * 0.62 / d; v[a] += dx * e; v[a + 1] += dy * e; v[a + 2] += dz * e; v[b] -= dx * e; v[b + 1] -= dy * e; v[b + 2] -= dz * e; if (vn < -3) hits++ } } } }
        for (const [px, pz, pr, ph] of this.posts) if (x[a + 1] < ph) { const dx = x[a] - px, dz = x[a + 2] - pz, d = Math.hypot(dx, dz), R = pr + r; if (d < R && d > 1e-4) { x[a] = px + dx / d * R; x[a + 2] = pz + dz / d * R; const vn = (v[a] * dx + v[a + 2] * dz) / d; if (vn < 0) { v[a] -= dx / d * vn * 1.3; v[a + 2] -= dz / d * vn * 1.3 } } }
        const e = (x[a] / this.rx) ** 2 + (x[a + 2] / this.rz) ** 2; if (e < 1 && x[a + 1] < r && x[a + 1] > -0.6) { x[a + 1] = r; if (v[a + 1] < -2) hits++; v[a + 1] *= v[a + 1] < -1.2 ? -0.38 : 0; const f = Math.exp(-2.6 * dt); v[a] *= f; v[a + 2] *= f }
      }
    }
    if (hits && this.hush < 0) { this.hush = 0.05; S.play(Math.random() < 0.6 ? 'egg_hit' : 'egg_soft', { v: Math.min(0.7, 0.25 + hits * 0.05) }) }
    KINDS.forEach((_, k) => { const m = this.meshes[k]; let c = 0; for (let j = 0; j < this.per; j++) { const i = k + j * KINDS.length, a = i * 3; if (!st[i]) continue; this.s[i] += (1 - this.s[i]) * Math.min(1, dt * 12); if (st[i] >= 2) { const sp = Math.hypot(v[a], v[a + 1], v[a + 2]); if (sp > 0.25) { q.fromArray(this.Q, i * 4); ax.set(v[a + 2], 0.2 * v[a + 1], -v[a]).normalize(); q.premultiply(q2.setFromAxisAngle(ax, sp / r * dt * 0.8)); q.toArray(this.Q, i * 4) } } q.fromArray(this.Q, i * 4); m4.compose(pv.set(x[a], x[a + 1], x[a + 2]), q, sv.setScalar(this.s[i] * 1.12)); m.setMatrixAt(c++, m4) } m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = true })
  }
}
const q2 = new Quaternion()
