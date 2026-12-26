// Bits of clay that fly about: crumbs, snow puffs, feathers, drops, stars. One instanced mesh each.
import { Color, DynamicDrawUsage, Euler, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Quaternion, SphereGeometry, Vector3, type BufferGeometry } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { clay, tinted } from './clay'
import { solid } from './props'
import { rand, pick } from './util'
interface Bit { p: Vector3; v: Vector3; r: Vector3; w: Vector3; s: number; sx: number; t: number; life: number; g: number; drag: number; grow: number; floor: number; c: Color }
const V = () => new Vector3(), m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), sv = V(), white = new Color('#ffffff')
const lumpy = () => { let g: BufferGeometry = new IcosahedronGeometry(1, 3); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.1 * Math.sin(x * 4 + y * 3) + 0.08 * Math.sin(z * 5 + 1) + 0.05 * Math.sin(y * 9 + x * 5); P.setXYZ(i, x * k, y * k, z * k) } g.computeVertexNormals(); return tinted(g) }
class Swarm {
  mesh: InstancedMesh; bits: Bit[] = []
  constructor(geo: BufferGeometry, public n: number, o: Parameters<typeof clay>[0] = {}) { this.mesh = new InstancedMesh(geo, clay({ s: 0.35, ...o }), n); this.mesh.instanceMatrix.setUsage(DynamicDrawUsage); for (let i = 0; i < n; i++) this.mesh.setColorAt(i, white); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true }
  add(b: Partial<Bit> & { p: Vector3 }) { if (this.bits.length >= this.n) this.bits.shift(); this.bits.push({ v: V(), r: new Vector3(rand(6), rand(6), rand(6)), w: V(), s: 0.1, sx: 1, t: 0, life: 1, g: 9, drag: 0.4, grow: 0, floor: -99, c: white, ...b }) }
  update(dt: number) {
    let i = 0; const keep: Bit[] = []
    for (const b of this.bits) { b.t += dt; if (b.t > b.life) continue; keep.push(b); b.v.y -= b.g * dt; b.v.multiplyScalar(Math.exp(-b.drag * dt)); b.p.addScaledVector(b.v, dt); b.r.addScaledVector(b.w, dt); if (b.p.y < b.floor) { b.p.y = b.floor; if (b.v.y < -1.5) b.v.y *= -0.35; else b.v.set(0, 0, 0); b.w.multiplyScalar(0.3); b.v.x *= 0.6; b.v.z *= 0.6 }
      const k = b.t / b.life, s = b.s * Math.min(1, b.t * 14 + 0.3) * (1 + b.grow * k) * (k > 0.72 ? (1 - k) / 0.28 : 1); m4.compose(b.p, q.setFromEuler(e.set(b.r.x, b.r.y, b.r.z)), sv.set(s * b.sx, s, s)); this.mesh.setMatrixAt(i, m4); this.mesh.setColorAt(i, b.c); i++ }
    this.bits = keep; if (this.mesh.count || i) { this.mesh.count = i; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor!.needsUpdate = true } this.mesh.visible = i > 0
  }
}
const C = new Map<string, Color>(), col = (h: string) => { let c = C.get(h); if (!c) C.set(h, (c = new Color(h))); return c }
export class Fx {
  group = new Group(); private ball = new Swarm(lumpy(), 260); private feather: Swarm; private star: Swarm; private wet = new Swarm(tinted(new SphereGeometry(1, 12, 9)), 90, { rough: 0.12, deep: 0.1, wax: 2 })
  /** Snow that keeps falling round the camera. */
  private flakes: InstancedMesh; private F: { p: Vector3; s: number; w: number }[] = []; snow = 0; private sn = 0; wind = 0; /** no snow indoors: none in front of this z */ wall = 1e9
  constructor(public n = 150) {
    const f = solid('snow').clone().scale(0.32, 0.12, 0.9); this.feather = new Swarm(f, 70); this.star = new Swarm(solid('star').clone(), 50, { glow: '#ffc04a', glowI: 0.3 }); this.flakes = new InstancedMesh(lumpy(), clay({ s: 0.2, wax: 0.8 }), n); this.flakes.frustumCulled = false; this.flakes.instanceMatrix.setUsage(DynamicDrawUsage); this.flakes.visible = false
    for (let i = 0; i < n; i++) this.F.push({ p: new Vector3(rand(-7, 7), rand(-7, 7), rand(-7, 7)), s: rand(0.03, 0.08), w: rand(6) }); this.group.add(this.ball.mesh, this.feather.mesh, this.star.mesh, this.wet.mesh, this.flakes)
  }
  /** Crumbs of clay. */
  crumbs(p: Vector3, n: number, colors: string[], o: { v?: number; s?: number; g?: number; floor?: number; up?: number; life?: number } = {}) { const v = o.v ?? 3; for (let i = 0; i < n; i++) this.ball.add({ p: p.clone(), v: new Vector3(rand(-v, v), rand(0, v) + (o.up ?? v * 0.5), rand(-v, v)), w: new Vector3(rand(-9, 9), rand(-9, 9), 0), s: rand(0.4, 1.2) * (o.s ?? 0.09), life: rand(0.7, 1.3) * (o.life ?? 1.1), g: o.g ?? 12, floor: o.floor ?? -99, c: col(pick(colors)) }) }
  /** A soft puff that swells and shrinks away. */
  puff(p: Vector3, n = 7, color = '#ffffff', s = 0.28, v = 1.6) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rand(0.5); this.ball.add({ p: p.clone(), v: new Vector3(Math.cos(a) * v * rand(0.6, 1.1), rand(0.1, 0.7) * v, Math.sin(a) * v * rand(0.6, 1.1)), w: new Vector3(rand(-1, 1), 0, rand(-1, 1)), s: s * rand(0.6, 1.1), life: rand(0.45, 0.8), g: -0.5, drag: 3.2, grow: 0.8, c: col(color) }) } }
  feathers(p: Vector3, n = 6, color = '#d8743c') { for (let i = 0; i < n; i++) this.feather.add({ p: p.clone(), v: new Vector3(rand(-2, 2), rand(1.5, 4), rand(-2, 2)), w: new Vector3(rand(-3, 3), rand(-4, 4), rand(-3, 3)), s: rand(0.18, 0.3), life: rand(1.2, 2), g: 3, drag: 1.9, c: col(color) }) }
  stars(p: Vector3, n = 6, v = 3.4) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; this.star.add({ p: p.clone(), v: new Vector3(Math.cos(a) * v, Math.sin(a) * v + 1, rand(0.4, 1.4)), r: new Vector3(0, 0, rand(6)), w: new Vector3(0, 0, rand(-7, 7)), s: rand(0.16, 0.28), life: rand(0.5, 0.8), g: 5, drag: 2.4 }) } }
  drops(p: Vector3, n = 8, color = '#9fe0ff', v = 3) { for (let i = 0; i < n; i++) this.wet.add({ p: p.clone(), v: new Vector3(rand(-v, v), rand(0.4, 1.3) * v, rand(-v, v)), s: rand(0.04, 0.11), life: rand(0.5, 0.9), g: 13, c: col(color) }) }
  clear() { for (const s of [this.ball, this.feather, this.star, this.wet]) { s.bits = []; s.update(0) } }
  update(dt: number, eye: Vector3, look: Vector3) {
    for (const s of [this.ball, this.feather, this.star, this.wet]) s.update(dt); this.sn += (this.snow - this.sn) * Math.min(1, dt * 1.5); const k = this.sn; this.flakes.visible = k > 0.02; if (!this.flakes.visible) return
    const R = 7, c = sv.copy(look).sub(eye).normalize().multiplyScalar(9).add(eye), cx = c.x, cy = c.y, cz = c.z, wrap = (v: number, m: number) => { const d = (v - m) / R; return m + (d - 2 * Math.floor((d + 1) / 2)) * R }; const T = V()
    this.F.forEach((f, i) => { f.w += dt; f.p.y -= dt * (0.9 + f.s * 6); f.p.x += dt * (0.25 * Math.sin(f.w * 1.3) + this.wind); T.set(wrap(f.p.x, cx), wrap(f.p.y, cy), wrap(f.p.z, cz)); if (Math.abs(f.p.x - T.x) > 0.01 || Math.abs(f.p.y - T.y) > 0.01 || Math.abs(f.p.z - T.z) > 0.01) f.p.copy(T); const near = T.distanceTo(eye) < 5.5 || T.z > this.wall ? 0 : 1; m4.compose(T, q.setFromEuler(e.set(f.w, f.w * 0.7, 0)), S.setScalar(f.s * k * near)); this.flakes.setMatrixAt(i, m4) }); this.flakes.instanceMatrix.needsUpdate = true
  }
}
const S = V()
