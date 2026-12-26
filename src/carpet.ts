// The keyboard. In the office it is typed on; after that it flies, with 小編 and the input method on it.
import { Group, Mesh, Vector3, type BufferGeometry, BufferAttribute } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Actor } from './actor'
import { clay, shade, tinted } from './clay'
import { glyph } from './letters'
import { Prop, solid } from './props'
import { v3 } from './stage'
import { damp, Spring } from './util'
const ROWS = ['ㄅㄉˇˋㄓˊ˙ㄚㄞㄢㄦ', 'ㄆㄊㄍㄐㄔㄗㄧㄛㄟㄣ', 'ㄇㄋㄎㄑㄕㄘㄨㄜㄠㄤ', 'ㄈㄌㄏㄒㄖㄙㄩㄝㄡㄥ'], GAP = 0.565, COL = ['#ff8f7a', '#ffc65a', '#8fd6a8', '#8fc4f5'], N = 42
export const KEY: Record<string, { i: number; x: number; z: number; r: number }> = {}
{ let i = 0; ROWS.forEach((r, j) => [...r].forEach((c, k) => { KEY[c] = { i: i++, x: (k - 5) * GAP + [0, 0.2, 0.32, 0.44][j], z: (j - 1.5) * GAP, r: j } })) }
export class Carpet extends Group {
  tilt = new Group(); board: Mesh; ed = new Actor('editor', 1, { seed: 3 }); ime = new Actor('ime', 1, { seed: 8 }); enter = new Prop('enter', 0.72); u = { value: Array.from({ length: N }, () => 0) }; hi = { value: Array.from({ length: N }, () => 0) }; private s = Array.from({ length: N }, () => new Spring(0, 420, 16)); want: number[] = Array(N).fill(0); hot: number[] = Array(N).fill(0)
  /** Flying: bobs, leans into turns. */ fly = false; to = v3(); yaw = 0; k = 1; private v = v3(); private dip = new Spring(0, 60, 7); private bank = 0; private pitch = 0; size = 1; /** between the scenes: shows its keys to the camera whatever the wind does */ air = 0; private f = 0; /** on the desk it stands on its little feet, tilted towards you */ lie = 0; private l = 0
  constructor() {
    super(); this.add(this.tilt); this.tilt.add(new Prop('board')); this.children[0].children[0].position.y = 0.17
    const all: BufferGeometry[] = [], ids: number[] = []; for (const [c, q] of Object.entries(KEY)) { const k = solid('key').clone().translate(q.x, 0.2, q.z), l = glyph(c, 2, 0.35).clone().rotateX(-Math.PI / 2).scale(0.34, 0.5, 0.34).translate(q.x, 0.5, q.z + 0.15); tinted(k, COL[q.r]); { const T = k.attributes.tint.array as Uint8Array, O = solid('key').attributes.tint.array as Uint8Array; for (let i = 3; i < T.length; i += 4) T[i] = O[i] } tinted(l, '#2b1a2e'); for (const g of [k, l]) { const s = simple(g); all.push(s); for (let i = 0; i < s.attributes.position.count; i++) ids.push(q.i) } }
    const g = mergeGeometries(all)!; g.setAttribute('kid', new BufferAttribute(new Float32Array(ids), 1))
    const m = clay({ s: 0.9, bend: 'P.y += uKey[int(kid + .5)];', head: `attribute float kid; uniform float uKey[${N}], uHot[${N}];\n`, dye: 'vTint = mix(vTint, vTint.r + vTint.g > .12 ? vec3(1., .86, .3) : vTint, uHot[int(kid + .5)]);', uniforms: { uKey: this.u, uHot: this.hi } })
    this.board = new Mesh(g, m); this.board.customDepthMaterial = shade(m); this.board.castShadow = this.board.receiveShadow = true; this.board.frustumCulled = false; this.tilt.add(this.board); this.enter.position.set(4.25, 0, 0.2); this.enter.visible = false; this.tilt.add(this.enter, this.ed, this.ime)
  }
  /** Which key is nearest to a place on the board (its own space). */
  near(p: Vector3) { let b = '', d = 9; for (const [c, q] of Object.entries(KEY)) { const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; b = c } } return { c: b, d } }
  press(c: string, v = -9) { const q = KEY[c]; if (q) this.s[q.i].v += v }
  at(c: string, y = 0.55) { const q = KEY[c]; return this.board.localToWorld(v3(q.x, y + this.want[q.i], q.z)) }
  bump(v = -3) { this.dip.v += v }
  /** Takes off: seats for two. */
  seats(k: number) { this.ed.position.set(-1.45, 0.5, 0.15).multiplyScalar(1); this.ime.position.set(1.5, 0.45, 0.1); this.ed.rotation.y = 0.12; this.ime.rotation.y = -0.12; void k }
  goto(p: Vector3, yaw = 0, k = 2.2) { this.fly = true; this.to.copy(p); this.yaw = yaw; this.k = k }
  jump(p: Vector3, yaw = 0) { this.goto(p, yaw); this.position.copy(p); this.v.set(0, 0, 0); this.rotation.y = yaw }
  update(dt: number, t: number) {
    for (let i = 0; i < N; i++) { this.u.value[i] = Math.max(-0.17, this.s[i].to(this.want[i], dt)); this.hi.value[i] = damp(this.hi.value[i], this.hot[i], 10, dt) }
    if (this.fly) { const k = this.k, e = Math.exp(-k * dt), x0 = this.position.x; for (const c of ['x', 'y', 'z'] as const) { const d = this.position[c] - this.to[c], j = (this.v[c] + k * d) * dt; this.position[c] = this.to[c] + (d + j) * e; this.v[c] = (this.v[c] - k * j) * e } void x0; this.f = damp(this.f, 1, 2, dt); this.rotation.y += (this.yaw - this.rotation.y) * (1 - Math.exp(-3 * dt)); const c = Math.cos(this.rotation.y), s = Math.sin(this.rotation.y), side = this.v.x * c - this.v.z * s, fwd = this.v.x * s + this.v.z * c; this.bank = damp(this.bank, this.air ? 0.2 * Math.sin(t * 4.3) : Math.max(-0.5, Math.min(0.5, -side * 0.045)), this.air ? 9 : 4, dt); this.pitch = damp(this.pitch, this.air ? 0.34 + 0.12 * Math.sin(t * 5.7) : Math.max(-0.3, Math.min(0.4, fwd * 0.03 - this.v.y * 0.03)), this.air ? 9 : 4, dt) } else { this.f = 0; this.bank = this.pitch = 0 }
    this.tilt.position.y = this.dip.to(0, dt) + this.f * 0.12 * Math.sin(t * 1.9); this.l = damp(this.l, this.lie, 9, dt); this.tilt.position.y += this.l * 1.6; this.tilt.rotation.set(this.l + this.pitch + this.f * 0.03 * Math.sin(t * 1.3 + 1), 0, this.bank + this.f * 0.035 * Math.sin(t * 1.6)); if (this.fly) for (let i = 0; i < N; i++) if (!this.hot[i]) this.want[i] = 0.05 * Math.sin(t * 5 + i * 0.7) * this.f
    this.ed.update(dt); this.ime.update(dt)
  }
}
function simple(g: BufferGeometry) { for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'tint'].includes(n)) g.deleteAttribute(n); const N = g.attributes.normal; if (N.itemSize === 4) { const o = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) { o[i * 3] = N.getX(i); o[i * 3 + 1] = N.getY(i); o[i * 3 + 2] = N.getZ(i) } g.setAttribute('normal', new BufferAttribute(o, 3)) } return g }
