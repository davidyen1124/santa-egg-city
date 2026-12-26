# How it's built

Vite 8, TypeScript, three.js (WebGL 2). No framework, no server, no storage except one session note for getting back to the same scene. Served by GitHub Pages from `/santa-egg-city/`, so every path is
relative (`url()` in `src/clay.ts`). `npm run dev` is port 5370, `npm run preview` 5371.

## The page
| File | What it does |
|---|---|
| `src/main.ts` | renderer, loop, pointer and keyboard input, loading bar, jumping to a scene (`#3` in the address starts there), getting the graphics back after a phone took them away |
| `src/scenes.ts` | the list of scenes. Each has `build` (once), `set` (stand everybody in their place) and `play` (a generator: the script of the scene) |
| `src/s0.ts` … `src/s7.ts` | the eight scenes; 液氮 is the end of `s7` |
| `src/stage.ts` | `X`, the stage everything hangs on; `Place` (a set), `say`/`speak` (now), `remark` (waits its turn), `told` (everybody has finished), `act` (what the visitor can do now, and the clay hand that shows it), `typo` (a word is stamped flat and gets up wrong), the egg, `Lump` (something in a throat) |
| `src/co.ts` | generator scripts: `yield 0.5` waits, `yield () => ready` waits for something, `yield other()` waits for another script |
| `src/fly.ts` | the flights. Camera and keyboard sit on springs, so both are aimed at where the egg *will* be |
| `src/camera.ts` | a shot names the **box that has to be seen** (`tall:` for upright screens); the camera works out where to stand, with the caption's strip left free |
| `src/actor.ts` | a figure: joints, eyes, lids, brows, swapped mouths, rolled arms, squash springs. Poses change 12 times a second; what a finger holds moves at once |
| `src/clay.ts` | the clay: triplanar thumbprints and tool marks, wax, baked creases, bulges (swallowed eggs), ice |
| `src/letters.ts`, `src/glyphs.json` | clay words, extruded from the outlines of 粉圓 |
| `src/eggs.ts` | 288 eggs: a hash grid, instanced |
| `src/carpet.ts` | the keyboard, 小編 and the input method |
| `src/shadow.ts` | asks the graphics chip once whether it can compare depths; the iPhone simulator's can't, and gets shadows that are compared by hand |
| `src/sound.ts` | WebAudio: effects with several takes, loops, music with loop points, voices with their loudness curve for the mouths |
| `src/ui.ts`, `src/style.css` | caption, two buttons, 錯字本, the last three buttons |
| `src/warm.ts` | draws every set once, tiny, behind the loading bar, so no shader is built during the film |

Everybody exists once (`CAST`) and is carried from set to set (`Place.bring`). The sets stand far apart in one world, so a flight is a real flight.

**Rules worth keeping.** Never move the camera by itself outside a shot. Every action needs `auto` (keyboards, VoiceOver) and must work by touching the thing itself. Something that has to survive a turned
phone goes into `p.onSize`. A machine that can't keep up gets fewer pixels (`pace`), never fewer things.

## The tools
| Command | Makes |
|---|---|
| `npm run models` | sculpts everything (`tools/models/*.mjs`, distance fields → surface nets → simplified → colour and creases per vertex → meshopt + gzip) → `public/m/clay.bin`. `node tools/sculpt.mjs santa,hen` does some |
| `npm run textures` | thumbprints and smears → `public/t/` |
| `node tools/glyphs.mjs` | outlines of the clay letters (add a character there when a word changes) |
| `zsh tools/fonts.sh` | cuts the typeface to the characters in use. **Run it after changing any text** |
| `node tools/voices.mjs record a1 b2`, then `mix` | ElevenLabs lines (key outside the repository) → `public/audio/v/`, `src/voice.json`. The script is `tools/lines.mjs`, voices and takes `tools/cast.json` |
| `python3 tools/music.py`, `tools/loops.py` | songs from a local ACE-Step server; chosen takes and loop points in `tools/loops.json` |
| `python3 tools/sounds.py` | effects from CC0 recordings → `public/audio/s/` |
| `tools/choir.py` | tunes sung takes of 「噎」 to Silent Night |
| `node tools/pictures.mjs heads｜icon｜og` | caption heads, favicon and share picture, photographed from the running film (needs `npm run dev`) |
| `npm run check` | types, and that every line, sound, song, character and picture that is named exists. The deploy stops without it |

`tools/look.html` (dev server only) shows single sculptures: `/tools/look.html?m=santa,hen&f=choke&a=30`.

## Things that went wrong once
- A camera on a critically damped spring runs `2v/k` behind. Tell it where the egg will be, or the egg leaves the picture.
- Frozen things must keep their light and dark, or the last title can't be read against the window.
- A line that answers a tap has to be a `remark`. With `speak` a quick finger cuts every joke in half.
- A pull upwards is measured against the room between the finger and the top of the screen (`travel` in `main.ts`). On a phone lying down a fixed distance could not be reached, and the film stood still.
- Whether a key was hit is decided on the screen, not on the desk: a key that has risen is somewhere else in the picture than its place on the desk.
- `webglcontextlost` in the middle of the film: three.js uploads everything again by itself, except the environment map, which was painted by the graphics chip (`Studio.relight`).
- Several headless browsers at once on a machine that is baking in Blender: Metal answers `Failed to allocate host memory`. That isn't the page.
