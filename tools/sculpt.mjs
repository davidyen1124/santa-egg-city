// Sculpts everything in the film as distance fields, lump by lump → public/m/clay.bin (gzip; the page unpacks it).
//   node tools/sculpt.mjs [name …]     only these (the rest comes from .local/m)      models live in tools/models/*.mjs
// Units: Santa is about 2.2 tall, y up, facing +z, standing on y = 0. One process per model, cached, then packed together.
import fs from 'node:fs'
import os from 'node:os'
import { spawn } from 'node:child_process'
import zlib from 'node:zlib'
import { bake, pack } from './kit.mjs'

const files = fs.readdirSync('tools/models').filter((f) => f.endsWith('.mjs')), M = {}
for (const f of files) Object.assign(M, (await import('./models/' + f)).default)
const args = process.argv.slice(2), DIR = '.local/m'
if (args[0] === '--one') { const t = Date.now(), out = bake(args[1], M[args[1]]()); fs.writeFileSync(`${DIR}/${args[1]}.bin`, out.bin); console.log(args[1].padEnd(12), `${out.verts} v  ${out.tris} t  ${(out.bin.length / 1024) | 0} KB  ${Date.now() - t} ms`); process.exit() }
fs.mkdirSync(DIR, { recursive: true }); fs.mkdirSync('public/m', { recursive: true })
for (const n of args) if (!M[n]) throw Error('no model ' + n)
const todo = (args.length ? args : Object.keys(M)), q = [...todo], bad = []
await Promise.all(Array.from({ length: Math.min(8, os.cpus().length - 4) }, async () => { while (q.length) { const n = q.shift(); await new Promise((r) => spawn(process.execPath, ['tools/sculpt.mjs', '--one', n], { stdio: 'inherit' }).on('exit', (c) => { if (c) bad.push(n); r() })) } }))
if (bad.length) { console.error('failed:', bad.join(' ')); process.exit(1) }
const out = zlib.gzipSync(pack(Object.keys(M).filter((n) => fs.existsSync(`${DIR}/${n}.bin`)).map((n) => [n, fs.readFileSync(`${DIR}/${n}.bin`)])), { level: 9 })
fs.writeFileSync('public/m/clay.bin', out); console.log('clay.bin', (out.length / 1024) | 0, 'KB')
