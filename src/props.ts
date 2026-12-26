// Things that are not people.
import { Group, InstancedMesh, Matrix4, Mesh, Object3D, Quaternion, Vector3, type BufferGeometry, type MeshStandardMaterial } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clay } from './clay'
import { model } from './models'
import { shinyMat } from './actor'
const mats = new Map<string, MeshStandardMaterial>()
export function matOf(kind: string | undefined, s = 1) {
  const k = (kind ?? '') + Math.round(s * 4); let m = mats.get(k); if (m) return m
  m = kind === 'shiny' ? shinyMat() : kind === 'glow' ? clay({ s, glow: '#ffb84a', glowI: 0.75, rough: 0.4 }) : kind === 'glowlow' ? clay({ s, glow: '#ffc05a', glowI: 0.22 }) : clay({ s }); mats.set(k, m); return m
}
export class Prop extends Group {
  node: Record<string, Group> = {}
  constructor(public what: string, s = 1, shadow = true) {
    super(); const d = model(what); this.scale.setScalar(s)
    const get = (n: string): Group => { let g = this.node[n]; if (!g) { this.node[n] = g = new Group(); const q = d.nodes[n]; if (q) { g.position.fromArray(q.at); g.userData.at = g.position.clone(); (q.on ? get(q.on) : this).add(g) } else this.add(g) } return g }
    for (const n of Object.keys(d.nodes)) get(n)
    for (const p of d.parts) { const m = new Mesh(p.geo, matOf(p.mat, s)); m.castShadow = shadow; m.receiveShadow = true; m.userData.prop = this; get(p.node).add(m) }
  }
}
/** A single lump of a model with several (hats, hands). */
export function piece(name: string, node: string, s = 1, color?: string) { const p = model(name).parts.find((q) => q.node === node)!, m = new Mesh(p.geo, color ? clay({ s, color }) : matOf(p.mat, s)); m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; return m }
/** All of a model's lumps as one shape. */
const whole = new Map<string, BufferGeometry>()
export function solid(name: string) { let g = whole.get(name); if (!g) { const l = model(name).parts.map((p) => { const c = p.geo.clone(), at = model(name).nodes[p.node]?.at; if (at) c.translate(at[0], at[1], at[2]); return c }); g = l.length > 1 ? mergeGeometries(l.map((c) => (c.index ? c : c))) : l[0]; whole.set(name, g) } return g }
/** Many of the same: at = [x, y, z, turn, scale, tilt?] */
export function many(name: string, at: number[][], shadow = true) {
  const m = new InstancedMesh(solid(name), clay({ s: 1 }), at.length), o = new Object3D(); at.forEach(([x, y, z, r = 0, s = 1, t = 0], i) => { o.position.set(x, y, z); o.rotation.set(t, r, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); return m
}
export const M4 = new Matrix4(), Q4 = new Quaternion(), S4 = new Vector3()
