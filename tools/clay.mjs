// Two tileable height maps, made once and shipped as grey pictures; the page turns them into light (src/clay.ts).   node tools/clay.mjs
//   prints.webp   skin of everything: thumbprints, nail marks, pits, tool scratches
//   smear.webp    left half: height of thumb-smeared clay, stroke over stroke · right half: a number per stroke, for its colour
import sharp from 'sharp'
import fs from 'node:fs'
const { sin, cos, PI, floor, min, max, abs, sqrt, exp, atan2, round } = Math
const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
const ss = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
/** Smooth noise that repeats every `per` cells. */
const noise = (seed, per) => { const r = rng(seed), g = Float32Array.from({ length: per * per }, r); return (u, v) => { u *= per; v *= per; const i = floor(u), j = floor(v), a = u - i, b = v - j, w = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), at = (x, y) => g[((y % per) + per) % per * per + ((x % per) + per) % per]; return (at(i, j) * (1 - w) + at(i + 1, j) * w) * (1 - q) + (at(i, j + 1) * (1 - w) + at(i + 1, j + 1) * w) * q } }
fs.mkdirSync('public/t', { recursive: true })

const only = process.argv[2]
if (!only || only === 'prints') { // ── prints
  const N = 1024, h = new Float32Array(N * N).fill(0), r = rng(4711), n1 = noise(3, 6), n2 = noise(9, 23), n3 = noise(17, 90), n4 = noise(5, 180)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N; h[y * N + x] = (n1(u, v) - 0.5) * 0.5 + (n2(u, v) - 0.5) * 0.24 + (n3(u, v) - 0.5) * 0.09 + (n4(u, v) - 0.5) * 0.05 }
  const each = (cx, cy, R, f) => { for (let y = floor(cy - R); y <= cy + R; y++) for (let x = floor(cx - R); x <= cx + R; x++) f(((y % N) + N) % N * N + ((x % N) + N) % N, x - cx, y - cy) }
  // thumbs: a shallow dent, ridges that run round a core and drift away below it, worn in patches
  const put = []
  for (let t = 0; t < 4000 && put.length < 26; t++) {
    const cx = r() * N, cy = r() * N, R = 74 + r() * 46, near = put.some(([a, b, q]) => { let dx = abs(a - cx), dy = abs(b - cy); dx = min(dx, N - dx); dy = min(dy, N - dy); return sqrt(dx * dx + dy * dy) < (R + q) * 0.74 }); if (near) continue; put.push([cx, cy, R])
    const a = r() * PI * 2, c = cos(a), s = sin(a), wave = 9.2 + r() * 2.4, kind = r(), wn = noise(100 + t, 8), depth = 0.5 + r() * 0.5, ph = r() * 9
    each(cx, cy, R * 1.5, (i, dx, dy) => {
      const X = (dx * c + dy * s) / R, Y = (-dx * s + dy * c) / R / 1.28, d = sqrt(X * X + Y * Y); if (d > 1.3) return
      const w = wn((X + 1) / 2, (Y + 1) / 2) - 0.5, loop = kind < 0.55 ? sqrt(X * X * 1.5 + (Y + 0.12) * (Y + 0.12) * (Y < -0.12 ? 1.6 : 0.42)) : kind < 0.8 ? sqrt(X * X + Y * Y * 0.8) + atan2(Y, X) * wave / R / (2 * PI) : Y * 0.8 + exp(-X * X * 7) * 0.34
      const ridge = sin((loop + w * 0.1) * R / wave * 2 * PI + ph), edge = 1 - ss(0.7, 1.02, d + w * 0.16), worn = ss(0.22, 0.5, wn((Y + 1.3) / 2.6, (X + 1.7) / 3.1))
      h[i] += -0.42 * depth * (1 - ss(0.3, 1.04, d)) + 0.16 * depth * exp(-((d - 1) * (d - 1)) * 90) + ridge * 0.15 * edge * worn
    })
  }
  for (let k = 0; k < 16; k++) { // nails
    const cx = r() * N, cy = r() * N, a = r() * PI * 2, R = 26 + r() * 18, dp = 0.3 + r() * 0.35; each(cx, cy, R * 1.3, (i, dx, dy) => { const X = dx * cos(a) + dy * sin(a), Y = -dx * sin(a) + dy * cos(a) + (X * X) / R * 0.35, t = abs(X) / R; if (t < 1) { const g = exp(-(Y * Y) / 11) * (1 - t * t); h[i] -= g * dp; h[i] += exp(-((Y + 7) * (Y + 7)) / 22) * (1 - t * t) * dp * 0.4 } })
  }
  for (let k = 0; k < 20; k++) { // scratches of a wooden tool
    let x = r() * N, y = r() * N, a = r() * PI * 2; const L = 60 + r() * 170, w = 1.6 + r() * 2.2, dp = 0.12 + r() * 0.18, bend = (r() - 0.5) * 0.012
    for (let q = 0; q < L; q++) { x += cos(a); y += sin(a); a += bend; const g = dp * sin((q / L) * PI) * 0.36; each(x, y, w * 2.4, (i, dx, dy) => { h[i] -= g * exp(-(dx * dx + dy * dy) / (w * w)) }) }
  }
  for (let k = 0; k < 240; k++) { const cx = r() * N, cy = r() * N, R = 1.6 + r() * 4.5, up = r() < 0.35 ? 0.24 : -0.38; each(cx, cy, R * 2.4, (i, dx, dy) => { h[i] += up * exp(-(dx * dx + dy * dy) / (R * R)) }) }
  let lo = 9, hi = -9; for (const v of h) { lo = min(lo, v); hi = max(hi, v) }
  const a = -0.95, b = 0.62, o = Buffer.alloc(N * N); for (let i = 0; i < h.length; i++) o[i] = round(max(0, min(1, (h[i] - a) / (b - a))) * 255)
  await sharp(o, { raw: { width: N, height: N, channels: 1 } }).webp({ quality: 88, smartSubsample: true }).toFile('public/t/prints.webp'); console.log('prints', lo.toFixed(2), hi.toFixed(2), put.length, 'thumbs')
}
if (!only || only === 'smear') { // ── smear: painter's algorithm, thousands of strokes along a flow
  const N = 1024, H = new Float32Array(N * N).fill(0), I = new Float32Array(N * N), r = rng(99), fa = noise(41, 3), fb = noise(43, 4), fib = noise(7, 256), cell = 23, P = []
  for (let j = 0; j < N / cell; j++) for (let i = 0; i < N / cell; i++) for (let k = 0; k < 3; k++) P.push([(i + r()) * cell, (j + r()) * cell, r()])
  P.sort((a, b) => a[2] - b[2])
  // slow swirls, tileable
  const flow = (u, v) => sin(u * 2 * PI + 1.3) * 0.7 + sin(v * 2 * PI * 2 + 0.4 + sin(u * 2 * PI) * 1.2) * 0.5 + (fa(u, v) - 0.5) * 2.4 + (fb(v, u) - 0.5) * 1.5
  for (const [sx, sy] of P) {
    const L = 60 + r() * 95, W = 15 + r() * 10, id = r(), lift = r() * 0.16, off = r() * 50; let x = sx, y = sy; const pts = []
    for (let q = 0; q <= L; q += 4) { const a = flow((((x / N) % 1) + 1) % 1, (((y / N) % 1) + 1) % 1); pts.push([x, y, a, q / L]); x += cos(a) * 4; y += sin(a) * 4 }
    const box = pts.reduce((b, p) => [min(b[0], p[0]), min(b[1], p[1]), max(b[2], p[0]), max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9])
    for (let py = floor(box[1] - W); py <= box[3] + W; py++) for (let px = floor(box[0] - W); px <= box[2] + W; px++) {
      let bd = 1e9, bt = 0, bs = 0; for (const p of pts) { const dx = px - p[0], dy = py - p[1], d = dx * dx + dy * dy; if (d < bd) { bd = d; bt = p[3]; bs = -dx * sin(p[2]) + dy * cos(p[2]) } }
      const w = W * (0.72 + 0.28 * sin(bt * PI * 0.9 + 0.3)), d = sqrt(bd) / w; if (d > 1) continue
      const s = bs / w, dome = sqrt(max(0, 1 - d * d)), trail = sin(s * 17 + off) * 0.05 + sin(s * 31 + off * 2) * 0.03, i = ((py % N) + N) % N * N + ((px % N) + N) % N
      H[i] = lift + dome * 0.5 - (1 - abs(s)) * (bt < 0.14 ? (0.14 - bt) * 1.6 : 0) + trail * ss(0, 0.5, dome) + bt * 0.12 + (fib(px / N, py / N) - 0.5) * 0.03; I[i] = id
    }
  }
  const o = Buffer.alloc(N * 2 * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { o[y * N * 2 + x] = round(max(0, min(1, H[y * N + x] / 0.85)) * 255); o[y * N * 2 + N + x] = round(I[y * N + x] * 255) }
  await sharp(o, { raw: { width: N * 2, height: N, channels: 1 } }).blur(0.6).webp({ quality: 86 }).toFile('public/t/smear.webp')
}
for (const f of ['prints', 'smear']) console.log(f, fs.statSync(`public/t/${f}.webp`).size >> 10, 'KB')
