// Clay words: every character is a thick rolled-out slab that can be stamped flat and get up again.
import { ExtrudeGeometry, Group, Mesh, ShapePath, type BufferGeometry, type MeshStandardMaterial } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { clay, tinted } from './clay'
import GLYPHS from './glyphs.json'
const made = new Map<string, BufferGeometry>()
export const wide = (ch: string) => (GLYPHS as Record<string, number[]>)[ch][0] / 1000
/** One em tall, standing on y = 0, centred. fine = curve steps. */
export function glyph(ch: string, fine = 4, thick = 1) {
  const key = ch + fine + thick, had = made.get(key); if (had) return had
  const r = (GLYPHS as Record<string, number[]>)[ch]; if (!r) throw Error('no letter ' + ch)
  const p = new ShapePath(); for (let i = 1; i < r.length;) { const c = r[i++]; if (c === 0) p.moveTo(r[i++], r[i++]); else if (c === 1) p.lineTo(r[i++], r[i++]); else if (c === 2) p.quadraticCurveTo(r[i++], r[i++], r[i++], r[i++]); else p.bezierCurveTo(r[i++], r[i++], r[i++], r[i++], r[i++], r[i++]) }
  let g: BufferGeometry = new ExtrudeGeometry(p.toShapes(), { depth: 120 * thick, bevelEnabled: true, bevelSize: 26, bevelOffset: -14, bevelThickness: 40 * thick, bevelSegments: fine > 2 ? 3 : 1, curveSegments: fine }).translate(-r[0] / 2, 90, -60 * thick).scale(0.001, 0.001, 0.001)
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.clearGroups(); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); made.set(key, g); return g
}
const mats = new Map<string, MeshStandardMaterial>()
const paint = (hex: string) => { let m = mats.get(hex); if (!m) mats.set(hex, (m = clay({ color: hex, s: 1.5, deep: 0.8, rough: 0.5 }))); return m }
/** A character on its own little joint: scale it from its foot. */
export class Letter extends Group {
  mesh: Mesh; v = 0; sy = 1
  constructor(public ch: string, public color: string, fine = 4) { super(); const g = glyph(ch, fine); if (!g.attributes.tint) tinted(g, '#ffffff'); this.mesh = new Mesh(g, paint(color)); this.mesh.castShadow = this.mesh.receiveShadow = true; this.add(this.mesh) }
  become(ch: string, color = this.color) { this.ch = ch; this.color = color; const g = glyph(ch); if (!g.attributes.tint) tinted(g, '#ffffff'); this.mesh.geometry = g; this.mesh.material = paint(color) }
  /** Squash: 1 standing, 0 flat. */
  squash(s: number) { this.sy = s; const w = 1 + (1 - Math.min(1, s)) * 0.45; this.mesh.scale.set(w, Math.max(0.05, s), w * (1 + (1 - Math.min(1, s)) * 1.2)) }
}
