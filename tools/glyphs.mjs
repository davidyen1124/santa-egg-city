// Outlines of the clay lettering → src/glyphs.json.   node tools/glyphs.mjs      昭源環方 Chiron GoRound TC, heavy, SIL OFL (art/fonts)
import opentype from 'opentype.js'
import { execFileSync } from 'node:child_process'
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
export const KEYS = ['ㄅㄉˇˋㄓˊ˙ㄚㄞㄢㄦ', 'ㄆㄊㄍㄐㄔㄗㄧㄛㄟㄣ', 'ㄇㄋㄎㄑㄕㄘㄨㄜㄠㄤ', 'ㄈㄌㄏㄒㄖㄙㄩㄝㄡㄥ']
const chars = [...new Set(KEYS.join('') + '0123456789' + '耶誕噎蛋快樂哈姆立克刻麋鹿迷路煙囪醃蔥平安夜聖樹剩液氮送出' + '北極板橋南你家?！')].join(''), venv = process.env.HOME + '/Projects/RiceBallRiot/.venv/bin/python', dir = tmpdir() + '/clay-glyphs'; mkdirSync(dir, { recursive: true })
if (process.argv[1].endsWith('glyphs.mjs')) {
  execFileSync(venv, ['-m', 'fontTools.subset', 'art/fonts/goround.ttf', '--text=' + chars, `--output-file=${dir}/g.ttf`]); execFileSync(venv, ['-m', 'fontTools.varLib.instancer', `${dir}/g.ttf`, 'wght=900', '-o', `${dir}/g9.ttf`, '-q'])
  const b = readFileSync(`${dir}/g9.ttf`), f = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), k = 1000 / f.unitsPerEm, out = {}, n = Math.round
  for (const ch of chars) { const g = f.charToGlyph(ch); if (!g.index) { console.log('no', ch); continue } const r = [n(g.advanceWidth * k)]; for (const c of g.getPath(0, 0, 1000).commands) { if (c.type === 'M') r.push(0, n(c.x), n(-c.y)); else if (c.type === 'L') r.push(1, n(c.x), n(-c.y)); else if (c.type === 'Q') r.push(2, n(c.x1), n(-c.y1), n(c.x), n(-c.y)); else if (c.type === 'C') r.push(3, n(c.x1), n(-c.y1), n(c.x2), n(-c.y2), n(c.x), n(-c.y)) } out[ch] = r }
  writeFileSync('src/glyphs.json', JSON.stringify(out)); console.log(Object.keys(out).length, 'glyphs', JSON.stringify(out).length >> 10, 'KB')
}
