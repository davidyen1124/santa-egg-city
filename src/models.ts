// Unpacks the sculptures (tools/sculpt.mjs).
import { BufferAttribute, BufferGeometry } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { url } from './clay'
import { grab } from './util'
export interface Part { node: string; mat?: string; geo: BufferGeometry }
export interface EyesDef { on: string; list: number[][]; lid: string }
export interface Def {
  parts: Part[]; nodes: Record<string, { at: number[]; on?: string }>; height: number; eyes?: EyesDef; brows?: { on: string; list: number[][]; len: number; r: number; color: string }
  mouth?: { on: string; at: number[]; tilt: number; w: number; bend: number; lift: number }; arms?: { on: string; at: number[]; r: number[]; color: string; cuff?: string; hand: string; len: number; kind: string; hs: number }
}
let buf: ArrayBuffer, index: Record<string, [number, number]>, base = 0
const made = new Map<string, Def>()
export async function loadModels(progress: (f: number) => void = () => {}) {
  await MeshoptDecoder.ready; const r = await grab(url('m/clay.bin')), total = Number(r.headers.get('content-length')) || 3e6; let n = 0
  const count = new TransformStream<Uint8Array, Uint8Array>({ transform(c, k) { n += c.length; progress(Math.min(1, n / total)); k.enqueue(c) } })
  buf = await new Response(r.body!.pipeThrough(count).pipeThrough(new DecompressionStream('gzip') as unknown as TransformStream<Uint8Array, Uint8Array>)).arrayBuffer()
  const hl = new DataView(buf).getUint32(0, true); index = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); base = 4 + hl
}
export const MODELS = () => Object.keys(index)
export function model(name: string): Def {
  const had = made.get(name); if (had) return had
  const at = index[name]; if (!at) throw Error('no model ' + name)
  const o = base + at[0], hl = new DataView(buf).getUint32(o, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o + 4, hl))), b = o + 4 + hl
  d.parts = d.parts.map((p: { node: string; mat?: string; n: number; r: number; ni: number; pos: number[]; nor: number[]; col: number[]; idx: number[] }) => {
    const n = p.n, dec = (q: number[], st: number) => { const o = new Uint8Array(n * st); MeshoptDecoder.decodeVertexBuffer(o, n, st, new Uint8Array(buf, b + q[0], q[1])); return o.buffer }
    const P = new Int16Array(dec(p.pos, 8)), pos = new Float32Array(n * 3), k = p.r / 4095; for (let i = 0; i < n; i++) { pos[i * 3] = P[i * 4] * k; pos[i * 3 + 1] = P[i * 4 + 1] * k; pos[i * 3 + 2] = P[i * 4 + 2] * k }
    const g = new BufferGeometry(), I = new Uint32Array(p.ni); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(I.buffer), p.ni, 4, new Uint8Array(buf, b + p.idx[0], p.idx[1]))
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(dec(p.nor, 4)), 4, true)); g.setAttribute('tint', new BufferAttribute(new Uint8Array(dec(p.col, 4)), 4, true))
    g.setIndex(new BufferAttribute(n > 65535 ? I : Uint16Array.from(I), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return { node: p.node, mat: p.mat, geo: g }
  })
  made.set(name, d); return d
}
