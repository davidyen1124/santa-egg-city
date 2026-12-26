// npm run check: everything the script and the scenes name is really there.   node tools/check.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
const read = (f) => readFileSync(f, 'utf8'), json = (f) => JSON.parse(read(f)), bad = [], need = (ok, msg) => ok || bad.push(msg)
const files = Object.fromEntries(readdirSync('src').filter((f) => f.endsWith('.ts')).map((f) => [f, read('src/' + f)])), src = Object.values(files).join('\n'), html = read('index.html')

// Voices: every line is recorded, says what the page shows, and is used.
const voice = json('src/voice.json'), script = [...read('tools/lines.mjs').matchAll(/^([a-z]+\d+) ([A-Z]) (.+)$/gm)].map((m) => ({ id: m[1], w: m[2] }))
need(script.length > 80, 'the script could not be read')
for (const { id, w } of script) { const v = voice[id]; need(v, `line ${id} is not recorded`); if (!v) continue; need(v.w === w, `line ${id} is said by ${v.w}, the script says ${w}`); need(v.t && !/[[\]]/.test(v.t), `line ${id}: stage directions on the page`); need(existsSync(`public/audio/v/${id}.m4a`), `no file for ${id}`); need(new RegExp(`['"\`]${id}['"\`]`).test(src), `line ${id} is never said`) }
for (const id of Object.keys(voice)) need(script.some((l) => l.id === id), `${id} is recorded but not in the script`)
for (const f of readdirSync('public/audio/v')) need(voice[f.replace('.m4a', '')], `public/audio/v/${f} belongs to no line`)

// Effects and music.
const fx = json('public/audio/s/index.json'), music = json('public/audio/m/index.json'), has = (n) => fx[n] || fx[n + '_1']
for (const [, n] of src.matchAll(/S\.(?:play|loop)\(\s*'([a-z_0-9]+)'\s*[,)]/g)) need(has(n), `no sound “${n}”`)
for (const [, n] of src.matchAll(/\bsnd: '([a-z_0-9]+)'/g)) need(has(n), `no sound “${n}”`)
for (const n of ['e4', 'f4', 'g4', 'a4', 'b4', 'c5', 'd5', 'e5', 'f5']) { need(fx['note_' + n], `no bell ${n}`); need(fx[`sing_${n}_1`] && fx['choir_' + n], `nobody sings ${n}`) }
for (const [, n] of src.matchAll(/S\.song\('([a-z]+)'/g)) need(music[n], `no music “${n}”`)
for (const [, n] of src.matchAll(/\bsong: '([a-z]+)'/g)) need(music[n], `no music “${n}”`)
for (const [n, c] of Object.entries(fx)) need(existsSync('public/audio/s/' + c.file), `no file for ${n}`)
for (const [n, c] of Object.entries(music)) { need(existsSync('public/audio/m/' + c.file), `no file for ${n}`); need(c.loop && c.loop[0] < c.loop[1] && c.loop[1] <= c.dur + 0.05, `${n}: bad loop`) }

// Every character on the page is in the typeface; every clay letter has a shape.
const text = [...Object.values(voice).map((v) => v.t), html.replace(/<!--[\s\S]*?-->/g, ''), ...[...src.matchAll(/'([^'\n]*[\u3000-\u9fff\uff00-\uffef][^'\n]*)'/g)].map((m) => m[1])].join(''), chars = new Set([...text].filter((c) => c > '\u2fff')), font = new Set(json('tools/font.json')), glyphs = json('src/glyphs.json')
need(existsSync('public/fonts/huninn.woff2'), 'no typeface'); for (const c of chars) need(font.has(c), `“${c}” is not in huninn.woff2 (run tools/fonts.sh)`)
for (const [, a, b] of src.matchAll(/\btypo\('([^']+)', '([^']+)'/g)) for (const c of a + b) need(glyphs[c], `no clay letter “${c}” (run tools/glyphs.mjs)`)
for (const [, c] of src.matchAll(/\.become\('(.)'/g)) need(glyphs[c], `no clay letter “${c}” (run tools/glyphs.mjs)`)

// What the page links to, what a shared link shows.
for (const f of ['m/clay.bin', 'heads.webp', 'og.jpg', 'favicon.ico', 'favicon.png', 'icon-180.png', '404.html', 'licenses.txt', ...readdirSync('public/t').map((f) => 't/' + f)]) need(existsSync('public/' + f), `no public/${f}`)
const HOME = 'https://davidyen1124.github.io/santa-egg-city/'; for (const k of ['og:title', 'og:description', 'og:image', 'og:url']) need(html.includes(`property="${k}"`), `no ${k}`); need(html.includes(`content="${HOME}og.jpg"`) && html.includes(`href="${HOME}"`), 'the link preview points somewhere else'); need(/name="robots" content="noindex/.test(html), 'the page is not noindex')
const jpg = readFileSync('public/og.jpg'); let at = 2; while (at < jpg.length && ![0xc0, 0xc2].includes(jpg[at + 1])) at += 2 + jpg.readUInt16BE(at + 2); need(jpg.readUInt16BE(at + 5) === 630 && jpg.readUInt16BE(at + 7) === 1200, 'og.jpg is not 1200 × 630')

let bytes = 0; const add = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) f.isDirectory() ? add(`${d}/${f.name}`) : (bytes += statSync(`${d}/${f.name}`).size) }; add('public')
if (bad.length) { console.error(bad.join('\n') + `\n${bad.length} problems`); process.exit(1) }
console.log(`${script.length} lines, ${Object.keys(fx).length} sounds, ${Object.keys(music).length} songs, ${chars.size} characters: all there. ${(bytes / 1e6).toFixed(1)} MB`)
