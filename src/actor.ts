// A clay figure: lumps on a few joints, big eyes, swapped mouths, rolled arms. Poses change twelve times a second; what a finger holds moves at once.
import { BufferAttribute, BufferGeometry, CapsuleGeometry, DynamicDrawUsage, Group, Mesh, Object3D, Quaternion, SphereGeometry, Vector3, Vector4, type MeshStandardMaterial } from 'three'
import { bulge, clay, shade, tinted, type Bulge } from './clay'
import { model, type Def } from './models'
import { clamp, damp, lerp, rand, Spring } from './util'
const { sin, cos, PI, max, abs, exp, sqrt } = Math
export type Mouth = 'smile' | 'flat' | 'sad' | 'small' | 'open' | 'wide' | 'o' | 'choke' | 'grit' | 'wail'
/** lid: how far open (1 normal, 1.4 wide, 0 shut) · slant of the lids · pupil size · brow height · brow slant (+ worried, − angry) · mouth */
type Face = [lid: number, la: number, pup: number, by: number, ba: number, m: Mouth, big: number]
export const FACES = {
  calm: [0.86, 0, 1, 0, 0, 'smile', 1], happy: [1.1, 0, 1.1, 0.4, 0.1, 'open', 1], joy: [0.0, 0, 1, 0.7, 0.15, 'wide', 1.1], smug: [0.45, 0, 0.95, 0.35, -0.12, 'smile', 0.9], shock: [1.5, 0, 0.5, 1, 0.2, 'o', 1.25], scared: [1.5, 0, 0.42, 0.8, 0.55, 'wail', 1.15], scream: [1.6, 0, 0.35, 1.1, 0.4, 'wide', 1.45],
  choke: [1.6, 0, 0.42, 1, 0.5, 'choke', 1.35], strain: [0.32, -0.3, 0.8, -0.4, -0.5, 'grit', 1.25], angry: [0.6, -0.5, 0.75, -0.5, -0.6, 'wail', 1], shout: [1.0, -0.25, 0.8, -0.1, -0.4, 'wide', 1.25], sad: [0.6, 0.4, 1.05, 0.3, 0.6, 'sad', 1], cry: [0.05, 0.3, 1, 0.4, 0.7, 'wail', 1.3], tired: [0.42, 0.15, 0.9, -0.1, 0.25, 'flat', 0.9],
  flat: [0.55, 0, 0.9, 0, 0, 'flat', 0.9], asleep: [0, 0, 1, 0, 0.1, 'small', 0.7], bliss: [0, 0, 1, 0.6, 0.25, 'smile', 1.15], confused: [1.05, 0, 0.75, 0.6, 0.35, 'small', 0.9], proud: [0.6, 0, 1, 0.5, -0.1, 'open', 1], eww: [0.4, 0.2, 0.7, -0.1, 0.4, 'sad', 1.1], oh: [1.3, 0, 0.7, 0.8, 0.15, 'small', 1], dizzy: [1.3, 0, 0.6, 0.6, 0.4, 'wail', 0.9],
} satisfies Record<string, Face>
export type FaceName = keyof typeof FACES
const V = () => new Vector3(), BALL = new SphereGeometry(1, 24, 18), LID = new SphereGeometry(1, 24, 10, 0, PI * 2, 0, PI / 2), a1 = V(), a2 = V(), a3 = V(), a4 = V(), a5 = V(), q1 = new Quaternion(), Y = new Vector3(0, 1, 0)
const mouthGeo = new Map<string, BufferGeometry>()
/** A mouth bent to the curve of a face. */
function mouthOf(m: Mouth, w: number, bend: number) { const k = m + w + '_' + bend; let g = mouthGeo.get(k); if (!g) { g = model('mouths').parts.find((p) => p.node === m)!.geo.clone(); const P = g.attributes.position.array as Float32Array; for (let i = 0; i < P.length; i += 3) P[i + 2] -= (P[i] * P[i] * 1.0 + P[i + 1] * P[i + 1] * 0.55) * bend; mouthGeo.set(k, g) } return g }

/** A rolled piece of clay between two places, sagging at the elbow. */
export class Noodle {
  mesh: Mesh; private R = 11; private S = 14; private p: Float32Array; private n: Float32Array
  constructor(public r0: number, public r1: number, color: string, mat: MeshStandardMaterial, cuff?: string) {
    const { R, S } = this, n = (R + 1) * S + 2, g = new BufferGeometry(), ix: number[] = []; this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3)
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; ix.push(a, b, a + S, b, b + S, a + S) } for (let j = 0; j < S; j++) { ix.push((R + 1) * S, (j + 1) % S, j, (R + 1) * S + 1, R * S + j, R * S + (j + 1) % S) }
    g.setAttribute('position', new BufferAttribute(this.p, 3).setUsage(DynamicDrawUsage)); g.setAttribute('normal', new BufferAttribute(this.n, 3).setUsage(DynamicDrawUsage)); g.setIndex(ix); tinted(g, color); if (cuff) { const t = g.attributes.tint.array as Uint8Array, c = parseInt(cuff.slice(1), 16); for (let i = (R - 1) * S; i < (R + 1) * S; i++) { t[i * 4] = c >> 16; t[i * 4 + 1] = (c >> 8) & 255; t[i * 4 + 2] = c & 255 } } this.cuff = !!cuff
    this.mesh = new Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false
  }
  private cuff: boolean
  /** from, elbow pull, to: all in the parent's space */
  set(a: Vector3, e: Vector3, b: Vector3) {
    const { R, S, p, n } = this; let k = 0
    for (let i = 0; i <= R; i++) {
      const t = i / R, u = 1 - t, x = u * u * a.x + 2 * u * t * e.x + t * t * b.x, y = u * u * a.y + 2 * u * t * e.y + t * t * b.y, z = u * u * a.z + 2 * u * t * e.z + t * t * b.z
      a1.set(2 * u * (e.x - a.x) + 2 * t * (b.x - e.x), 2 * u * (e.y - a.y) + 2 * t * (b.y - e.y), 2 * u * (e.z - a.z) + 2 * t * (b.z - e.z)).normalize(); if (!i) { const m = abs(a1.x) < abs(a1.z) ? 1 : 0; a2.set(m, 0, 1 - m) } a2.addScaledVector(a1, -a2.dot(a1)).normalize(); a3.crossVectors(a1, a2)
      const cu = this.cuff && i >= R - 1, r = lerp(this.r0, this.r1, t) * (1 + 0.05 * sin(i * 2.4)) * (cu ? 1.42 : 1) * (i > 1 ? 1 : i ? 0.93 : 0.6); for (let j = 0; j < S; j++, k += 3) { const w = j / S * PI * 2, c = cos(w), s = sin(w); n[k] = a2.x * c + a3.x * s; n[k + 1] = a2.y * c + a3.y * s; n[k + 2] = a2.z * c + a3.z * s; p[k] = x + n[k] * r; p[k + 1] = y + n[k + 1] * r; p[k + 2] = z + n[k + 2] * r }
      if (i === 0) { p[(R + 1) * S * 3] = x - a1.x * r * 0.4; p[(R + 1) * S * 3 + 1] = y - a1.y * r * 0.4; p[(R + 1) * S * 3 + 2] = z - a1.z * r * 0.4; n.set([-a1.x, -a1.y, -a1.z], (R + 1) * S * 3) } if (i === R) { p.set([x + a1.x * r * 0.3, y + a1.y * r * 0.3, z + a1.z * r * 0.3], (R + 1) * S * 3 + 3); n.set([a1.x, a1.y, a1.z], (R + 1) * S * 3 + 3) }
    }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.normal.needsUpdate = true
  }
}
interface Eye { g: Group; pup: Mesh; lid: Object3D; low: Object3D; r: number }
let shiny: MeshStandardMaterial | undefined
export const shinyMat = () => (shiny ??= clay({ rough: 0.2, deep: 0.35, wax: 1.6 }))
export class Actor extends Group {
  def: Def; rig = new Group(); node: Record<string, Group> = {}; H: number; mat: MeshStandardMaterial; lump: Bulge; lump2: Bulge
  /** Squash and stretch, bounce, sway: springs anyone may kick. */
  sq = new Spring(1, 170, 9); lean = new Spring(0, 90, 8); nod = new Spring(0, 90, 8); turn = new Spring(0, 110, 13)
  want: FaceName = 'calm'; private temp: FaceName | null = null; private tempT = 0; eyes: Eye[] = []; private brows: Mesh[] = []; mouth?: Mesh; private mouthNow: Mouth = 'smile'
  /** World point to look at. */
  look: Vector3 | null = null; private lx = 0; private ly = 0; private blink = rand(1, 4); private bl = 0
  arms: { n: Noodle; hand: Group; at: Vector3; to: Vector3; now: Vector3; vel: Vector3; el: Vector3; rot: number }[] = []
  /** Hand places in the figure's own space; null hangs down. */
  hands: [Vector3 | null, Vector3 | null] = [null, null]
  voice = 0; talk = 0; private step = rand(0.08); t = rand(20); idle = 1; purple = 0; still = false; bounce = 0; /** ice all through: only rings */ frozen = false; ring = 0
  constructor(public who: string, s = 1, o: { seed?: number; noArms?: boolean } = {}) {
    super(); const d = (this.def = model(who)); this.H = d.height; this.lump = bulge(); this.lump2 = bulge(); this.mat = clay({ s, seed: o.seed ?? who.length * 3.7, bulges: [this.lump, this.lump2] }); const depth = shade(this.mat); this.scale.setScalar(s); this.add(this.rig)
    const get = (n: string): Group => { let g = this.node[n]; if (!g) { this.node[n] = g = new Group(); const q = d.nodes[n]; if (q) { g.position.fromArray(q.at); g.userData.at = g.position.clone(); (q.on ? get(q.on) : this.rig).add(g) } else this.rig.add(g) } return g }
    for (const n of Object.keys(d.nodes)) get(n)
    for (const p of d.parts) { const m = new Mesh(p.geo, p.mat === 'shiny' ? shinyMat() : this.mat); if (!p.mat) m.customDepthMaterial = depth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.actor = this; get(p.node).add(m) }
    if (d.eyes) { const on = get(d.eyes.on), W = shinyMat(), lidGeo = tinted(LID.clone(), d.eyes.lid), ball = tinted(BALL.clone(), '#fffdf4'), black = tinted(BALL.clone(), '#17131c'); for (const [x, y, z, r] of d.eyes.list) { const g = new Group(); g.position.set(x, y, z); const b = new Mesh(ball, W); b.scale.setScalar(r); const pup = new Mesh(black, W), hl = new Mesh(ball, W); hl.scale.set(0.24, 0.24, 0.3); hl.position.set(-0.3, 0.42, 0.85); pup.add(hl); const lid = new Group(), low = new Group(), l1 = new Mesh(lidGeo, this.mat), l2 = new Mesh(lidGeo, this.mat); l1.scale.setScalar(r * 1.09); l2.scale.setScalar(r * 1.075); l2.rotation.x = PI; lid.add(l1); low.add(l2); low.rotation.x = 0.78; for (const m of [b, pup, l1, l2]) { m.castShadow = m.receiveShadow = true; m.userData.actor = this } g.add(b, pup, lid, low); on.add(g); this.eyes.push({ g, pup, lid, low, r }) } }
    if (d.brows) for (const [x, y, z] of d.brows.list) { const m = new Mesh(tinted(new CapsuleGeometry(d.brows.r, d.brows.len, 5, 10).rotateZ(PI / 2), d.brows.color), this.mat); m.position.set(x, y, z); m.userData.at = m.position.clone(); m.castShadow = true; get(d.brows.on).add(m); this.brows.push(m) }
    if (d.mouth) { const q = d.mouth, m = (this.mouth = new Mesh(mouthOf('smile', q.w, q.bend), shinyMouth())); m.position.fromArray(q.at); m.position.z += q.lift; m.rotation.x = -q.tilt * 0.8; m.scale.setScalar(q.w); m.receiveShadow = true; m.userData.actor = this; get(q.on).add(m) }
    if (d.arms && !o.noArms) { const q = d.arms, hg = model('hands').parts.find((p) => p.node === q.kind)!.geo, hm = clay({ s: s * q.hs, color: q.hand, bulges: [this.lump] }); for (const k of [1, -1]) { const n = new Noodle(q.r[0], q.r[1], q.color, this.mat, q.cuff), hand = new Group(), h = new Mesh(hg, hm); h.scale.set(q.hs * k, q.hs, q.hs); if (k < 0) h.material = hm; h.castShadow = h.receiveShadow = true; h.userData.actor = this; n.mesh.userData.actor = this; hand.add(h); get(q.on).add(n.mesh, hand); this.arms.push({ n, hand, at: new Vector3(q.at[0] * k, q.at[1], q.at[2]), to: V(), now: new Vector3(q.at[0] * k * 1.3, q.at[1] - q.len, q.at[2]), vel: V(), el: V(), rot: 0 }) } }
    this.pose(0, true)
  }
  /** As if nothing had happened. */
  rest() { this.frozen = false; this.ring = 0; this.want = 'calm'; this.temp = null; this.hands = [null, null]; this.look = null; this.act = undefined; this.voice = 0; this.lump.up.value = this.lump2.up.value = 0; this.visible = true; this.mat.color.set('#ffffff'); this.rig.position.set(0, 0, 0); for (const q of [this.sq, this.lean, this.nod, this.turn]) q.v = 0; for (const g of Object.values(this.node)) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); if (g.userData.at) g.position.copy(g.userData.at) } }
  mood(f: FaceName) { this.want = f; this.temp = null; return this }
  /** A face for a moment. */
  face(f: FaceName, secs = 1) { this.temp = f; this.tempT = secs; return this }
  hit(v = -2.4) { this.sq.v += v; return this }
  head(p = V(), up = 0) { const n = this.def.eyes?.on ?? this.def.mouth?.on; if (n) { this.node[n].getWorldPosition(p); p.y += up } else this.getWorldPosition(p); return p }
  mouthAt(p = V()) { return this.mouth ? this.mouth.getWorldPosition(p) : this.head(p) }
  update(dt: number) {
    if (this.frozen) { this.t += dt; this.ring = max(0, this.ring - dt * 2.2); this.rig.rotation.z = this.lean.x + 0.05 * this.ring * this.ring * sin(this.t * 60); return }
    this.t += dt; this.sq.to(1, dt); this.lean.to(0, dt); this.nod.to(0, dt); this.turn.to(0, dt); if (this.temp && (this.tempT -= dt) <= 0) this.temp = null
    const s = clamp(this.sq.x, 0.35, 2.2), w = 1 / sqrt(s); this.rig.scale.set(w, s, w); this.rig.rotation.set(this.nod.x, this.turn.x, this.lean.x)
    for (const a of this.arms) { const k = 130, c = 14; a.vel.addScaledVector(a2.subVectors(a.to, a.now), k * dt).multiplyScalar(exp(-c * dt)); a.now.addScaledVector(a.vel, dt) }
    this.step -= dt; if (this.step <= 0 || this.still) { this.step = 1 / 12; this.pose(1 / 12) }
    this.limbs()
  }
  private limbs() { const L = this.def.arms!; for (let i = 0; i < this.arms.length; i++) { const a = this.arms[i], k = i ? -1 : 1, d = a4.subVectors(a.now, a.at), l = max(0.01, d.length()), slack = max(0, L.len - l); a.el.copy(a.at).addScaledVector(d, 0.5); a.el.x += k * (0.12 + slack * 0.75); a.el.y -= 0.1 + slack * 0.55; a.el.z -= slack * 0.25; a.n.set(a.at, a.el, a.now); a.hand.position.copy(a.now); a5.subVectors(a.now, a.el).normalize(); q1.setFromUnitVectors(Y, a5); a.hand.quaternion.copy(q1); a.hand.rotateY(a.rot) } }
  private pose(dt: number, first = false) {
    const f = FACES[this.temp ?? this.want] as Face, t = this.t, L = this.def.arms
    this.blink -= dt; if (this.blink < 0) { this.blink = rand(1.6, 5); this.bl = 1 } else this.bl = 0
    // eyes
    let gx = 0, gy = 0; if (this.eyes.length) { const g0 = this.eyes[0].g.parent!; if (this.look) { g0.worldToLocal(a1.copy(this.look)); a1.sub(a2.addVectors(this.eyes[0].g.position, this.eyes[1]?.g.position ?? this.eyes[0].g.position).multiplyScalar(0.5)).normalize(); gx = clamp(a1.x, -0.62, 0.62); gy = clamp(a1.y, -0.55, 0.55); if (a1.z < 0) gx = a1.x < 0 ? -0.62 : 0.62 } else { gx = 0.12 * sin(t * 0.7); gy = 0.05 * sin(t * 0.9) } }
    this.lx = first ? gx : lerp(this.lx, gx, 0.6); this.ly = first ? gy : lerp(this.ly, gy, 0.6)
    this.eyes.forEach((e, i) => {
      const k = i ? -1 : 1, z = sqrt(max(0.05, 1 - this.lx * this.lx - this.ly * this.ly)), ps = 0.52 * f[2]; e.pup.position.set(this.lx, this.ly, z).multiplyScalar(e.r * 0.84); a1.set(this.lx, this.ly, z).normalize(); e.pup.quaternion.setFromUnitVectors(a2.set(0, 0, 1), a1); e.pup.scale.set(e.r * ps, e.r * ps, e.r * 0.3)
      const open = this.bl ? 0 : f[0]; e.lid.rotation.x = lerp(1.32, -0.62, clamp(open / 1.4, 0, 1.15)); e.lid.rotation.z = f[1] * k * 0.9; e.low.rotation.x = lerp(0.1, 0.85, clamp(open, 0, 1)); const big = f[0] > 1.35 ? 1.14 : 1; e.g.scale.setScalar(big)
    })
    this.brows.forEach((m, i) => { const q = m.userData.at as Vector3, r = this.eyes[i]?.r ?? 0.1; m.position.set(q.x, q.y + f[3] * r * 0.55, q.z + 0.01); m.rotation.z = f[4] * (i ? -1 : 1) * -0.9 + 0.06 * sin(i * 3) })
    // mouth: swapped
    let mo: Mouth = f[5], big = f[6]; this.talk = max(0, this.talk - dt); if (this.voice > 0.02 || this.talk > 0) { const v = this.voice > 0.02 ? this.voice : 0.3 + 0.5 * abs(sin(t * 19)); mo = v < 0.16 ? (f[5] === 'smile' ? 'smile' : 'flat') : v < 0.4 ? 'small' : v < 0.7 ? 'open' : 'wide'; big = 1 + v * 0.18 } if (this.temp === 'choke' || (!this.temp && this.want === 'choke')) { mo = 'choke'; big = 1.35 }
    if (this.mouth && this.def.mouth) { const q = this.def.mouth; if (mo !== this.mouthNow || first) { this.mouth.geometry = mouthOf(mo, q.w, q.bend); this.mouthNow = mo } this.mouth.scale.set(q.w * big, q.w * big, q.w) }
    // arms: breathing, or where they were told
    if (L) this.arms.forEach((a, i) => { const k = i ? -1 : 1, h = this.hands[i]; if (h) { a.to.copy(h); if (this.def.arms!.on !== 'root') a.to.sub(this.node[L.on].userData.at ?? a2.set(0, 0, 0)); a.to.y += 0.012 * sin(t * 5 + i) } else a.to.set(a.at.x + k * (0.16 + 0.02 * sin(t * 1.9 + i)), a.at.y - L.len * 0.8 + 0.02 * sin(t * 2.1), a.at.z + 0.16); if (first) a.now.copy(a.to) })
    this.act?.(t, dt)
  }
  /** More posing, on twos. */
  act?: (t: number, dt: number) => void
}
let mm: MeshStandardMaterial | undefined; const shinyMouth = () => (mm ??= clay({ rough: 0.34, deep: 0.4 }))
export { damp, V as vec, Vector4 }
