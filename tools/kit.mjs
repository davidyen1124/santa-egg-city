// The sculptor's table: lumps, dents, colours, and how a finished model is stored.
import { ell, sph, cap, box, cyl, torus, smin, uni, sub, inter, rot, mesh, ss, hypot, flipX, grow, plane } from './sdf.mjs'
export { ell, sph, cap, box, cyl, torus, smin, uni, sub, inter, rot, ss, hypot, flipX, grow, plane }
import { MeshoptEncoder } from 'meshoptimizer'
await MeshoptEncoder.ready
const { min, max, abs, sin, cos, PI, floor, sqrt } = Math
export const rnd = (s) => { let a = s; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646 } }
const H = (i, j, k, s) => { let h = (i * 374761393 + j * 668265263 + k * 1274126177 + s * 1103515245) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295 }
export function noise(x, y, z, s = 0) { const i = floor(x), j = floor(y), k = floor(z), a = x - i, b = y - j, c = z - k, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), w = c * c * (3 - 2 * c), L = (p, q, t) => p + (q - p) * t; return L(L(L(H(i, j, k, s), H(i + 1, j, k, s), u), L(H(i, j + 1, k, s), H(i + 1, j + 1, k, s), u), v), L(L(H(i, j, k + 1, s), H(i + 1, j, k + 1, s), u), L(H(i, j + 1, k + 1, s), H(i + 1, j + 1, k + 1, s), u), v), w) - 0.5 }
/** Made by hand: nothing stays perfectly round. a = how uneven, q = size of the bumps. */
export const hand = (f, a = 0.03, q = 3.2, s = 1) => (x, y, z) => { const d = f(x, y, z); return d > a * 3 ? d - a : d + noise(x * q, y * q, z * q, s) * a * 1.5 + noise(x * q * 2.3, y * q * 2.3, z * q * 2.3, s + 9) * a * 0.55 }
export const move = (f, x, y, z) => (a, b, c) => f(a - x, b - y, c - z)
export const scale = (f, s) => (x, y, z) => f(x / s, y / s, z / s) * s
export const twin = (f) => uni(f, flipX(f))
/** A rolled sausage through points [x, y, z, r]. */
export const roll = (raw, k = 0.02) => { const pts = raw.filter((p, i) => !i || hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1], p[2] - raw[i - 1][2]) > 1e-4); return smin(k, ...pts.slice(1).map((p, i) => cap(pts[i].slice(0, 3), p.slice(0, 3), pts[i][3], p[3]))) }
export const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
/** Presses p onto the surface of f. */
export const onto = (f, p, lift = 0) => { p = [...p]; for (let i = 0; i < 14; i++) { const [x, y, z] = p, e = 0.004, d = f(x, y, z) - lift, g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = hypot(...g) || 1; for (let c = 0; c < 3; c++) p[c] -= (g[c] / l) * d * 0.85 } return p }
export const frontZ = (f, x, y, z0 = 3.4) => { let z = z0; for (let k = 0; k < 200; k++) { const d = f(x, y, z); if (d < 0.0005) return z; z -= max(d * 0.7, 0.0005); if (z < -2) break } return z }
/** Little lumps of clay strewn over a surface. */
export const dots = (f, seed, n, area, r0, r1, sink = 0.35, squash = 0.6) => { const q = rnd(seed), P = []; for (let t = 0; t < 9000 && P.length < n; t++) { const r = r0 + q() * (r1 - r0), p = onto(f, [area[0] + q() * (area[3] - area[0]), area[1] + q() * (area[4] - area[1]), area[2] + q() * (area[5] - area[2])]); if (p[0] < area[0] || p[0] > area[3] || p[1] < area[1] || p[1] > area[4] || p[2] < area[2] || p[2] > area[5]) continue; if (P.every((o) => hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) > (r + o[3]) * 1.15)) P.push([...p, r]) } void sink; void squash; return uni(...P.map((p) => sph(p[0], p[1], p[2], p[3]))) }

/** Box around f < 0, found by coarse sampling. */
function around(f, R = 3.2, st = 0.07) {
  const b = [99, 99, 99, -99, -99, -99], lim = Array.isArray(R) ? R : [-R, -1.2, -R, R, R * 1.6, R]
  for (let x = lim[0]; x <= lim[3]; x += st) for (let y = lim[1]; y <= lim[4]; y += st) for (let z = lim[2]; z <= lim[5]; z += st) { const d = f(x, y, z); if (d > 0.35) { z += floor((d - 0.1) * 0.75 / st) * st; continue } if (d < st * 0.95) { b[0] = min(b[0], x); b[1] = min(b[1], y); b[2] = min(b[2], z); b[3] = max(b[3], x); b[4] = max(b[4], y); b[5] = max(b[5], z) } }
  if (b[0] > 90) throw Error('nothing there')
  return b.map((v, i) => v + (i < 3 ? -1 : 1) * (st + 0.03))
}
const lin = (v) => v
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)].map(lin)
/** One lump: a distance field and its colour. o: node, h (voxel), err, dent (hand-made unevenness), seed, paint: [[hex, (x,y,z) => metres inside], …], box, ao (0 = none) */
export const lump = (f, color, o = {}) => ({ f, color, ...o })
/** model = { nodes: { name: { at: [x,y,z], on: 'parent' } }, lumps: [...], ...anything else goes to the page as it is } */
export function bake(name, model) {
  const { lumps, nodes = {}, ...meta } = model, L = lumps.map((l, i) => { const d = l.dent ?? 0.022; return { node: 'root', ...l, F: d ? hand(l.f, d, l.grain ?? 3.2, (l.seed ?? 0) + i * 7 + 1) : l.f } })
  const W = max(3.2, model.height * 0.5), T = max(5.1, model.height * 1.15 + 1); for (const l of L) l.b = l.box ?? around(l.f, l.R ?? model.R ?? [-W, -1.3, -W, W, T, W], l.st)
  // creases go dark: how much clay is near, looked at from the skin outwards (all lumps of the model, in the pose it was made in)
  const near = (b, x, y, z, m) => x > b[0] - m && x < b[3] + m && y > b[1] - m && y < b[4] + m && z > b[2] - m && z < b[5] + m
  const size = model.size ?? 1, field = (x, y, z, me) => { let d = 9; for (const l of L) if (!(l.ghost && l !== me) && near(l.b, x, y, z, 0.4 * size)) d = min(d, l.f(x, y, z)); return d }
  // pivots are written down where they are in the finished figure; the page gets them relative to the joint they hang on
  const at = (n) => nodes[n]?.at ?? [0, 0, 0], rel = Object.fromEntries(Object.entries(nodes).map(([n, q]) => [n, { ...q, at: q.at.map((v, i) => +(v - at(q.on)[i]).toFixed(4)) }]))
  const by = new Map()
  for (const l of L) {
    const attr = l.paint ? (x, y, z) => [0, 1].map((k) => (l.paint[k] ? max(-0.25, min(0.25, l.paint[k][1](x, y, z) * 5)) : 0)) : null
    const m = mesh(l.F, l.b, l.h ?? 0.028 * size, l.err ?? 0.0026 * size, 0, attr), base = hex(l.color), col = new Uint8Array(m.n * 4), o = at(l.node)
    for (let i = 0; i < m.n; i++) {
      const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], nx = m.nor[i * 3], ny = m.nor[i * 3 + 1], nz = m.nor[i * 3 + 2]
      let c = base; if (l.paint) for (const [h, g] of l.paint) if (g(x, y, z) > 0) c = hex(h)
      let ao = 0; if (l.ao !== 0) for (const [d, w] of [[0.03, 1.5], [0.075, 1.2], [0.17, 0.85], [0.34, 0.42]]) { const e = d * size; ao += max(0, e - field(x + nx * e, y + ny * e, z + nz * e, l)) / e * w * 0.36 }
      if (l.floor !== 0 && model.floor !== 0) ao += 0.2 * max(0, 1 - y / (0.35 * size)) * max(0, 0.6 - ny)
      col[i * 4] = c[0]; col[i * 4 + 1] = c[1]; col[i * 4 + 2] = c[2]; col[i * 4 + 3] = Math.round(255 * max(0.12, 1 - ao * (l.ao ?? 1)))
      m.pos[i * 3] -= o[0]; m.pos[i * 3 + 1] -= o[1]; m.pos[i * 3 + 2] -= o[2]
    }
    const key = l.node + '|' + (l.mat ?? ''); if (!by.has(key)) by.set(key, []); by.get(key).push({ ...m, col })
  }
  const parts = [], chunks = []; let off = 0, verts = 0, tris = 0; const put = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - (b.length % 4)) % 4; chunks.push(b, Buffer.alloc(pad)); const o = off; off += b.length + pad; return o }
  for (const [key, ms] of by) {
    const n = ms.reduce((s, m) => s + m.n, 0), ni = ms.reduce((s, m) => s + m.idx.length, 0), pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let r = 0; for (const m of ms) for (const v of m.pos) r = max(r, abs(v)); let k = 0, q = 0
    for (const m of ms) { for (let i = 0; i < m.n; i++) for (let c = 0; c < 3; c++) { pos[(k + i) * 4 + c] = Math.round(m.pos[i * 3 + c] / r * 4095); nor[(k + i) * 4 + c] = Math.round(m.nor[i * 3 + c] * 42) * 3 } col.set(m.col, k * 4); for (const i of m.idx) idx[q++] = i + k; k += m.n }
    const [node, mat] = key.split('|'), I = Uint32Array.from(idx), [remap, un] = MeshoptEncoder.reorderMesh(I, true, true), V = (a) => { const o = new a.constructor(a.length); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) o[remap[i] * 4 + c] = a[i * 4 + c]; return new Uint8Array(o.buffer) }; if (un > n) throw Error('reorder')
    const enc = (a, st) => { const e = MeshoptEncoder.encodeVertexBuffer(V(a), n, st); return [put(e), e.length] }, ei = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(I.buffer), ni, 4)
    parts.push({ node, ...(mat ? { mat } : {}), n, r: +r.toFixed(5), pos: enc(pos, 8), nor: enc(nor, 4), col: enc(col, 4), idx: [put(ei), ei.length], ni }); verts += n; tris += ni / 3
  }
  let j = Buffer.from(JSON.stringify({ ...meta, nodes: rel, parts })); j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]); const h = Buffer.alloc(4); h.writeUInt32LE(j.length)
  void name; return { bin: Buffer.concat([h, j, ...chunks]), verts, tris }
}
export function pack(list) { let o = 0; const ix = {}; for (const [n, b] of list) { ix[n] = [o, b.length]; o += b.length } let j = Buffer.from(JSON.stringify(ix)); j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]); const h = Buffer.alloc(4); h.writeUInt32LE(j.length); return Buffer.concat([h, j, ...list.map(([, b]) => b)]) }
