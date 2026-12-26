# 噎蛋快樂 · Merry Chokemas

**[▶ Press send: davidyen1124.github.io/santa-egg-city](https://davidyen1124.github.io/santa-egg-city/)** (sound on, do not eat while playing)

![Santa sits on a giant clay keyboard with an egg stuck in his mouth. A sofa-sized hamster and a grandmother in a bathtub are screaming, a reindeer, a hen and a penguin look on. The input method is smiling.](docs/readme/cover.jpg)

In Taiwan, Christmas is 耶誕 (*yē dàn*). Type it too fast and the input method hands you 噎蛋 (*yē dàn*):
**to choke on an egg**.

I keep wishing people a merry choking-on-an-egg. The input method has never once asked if I meant it.

So this is a plasticine Christmas film you play with your fingers. It is 23:59 on Christmas Eve, the wrong word has just been
sent, and tonight whatever the input method writes comes true. An egg goes down Santa's throat. Every call for help is mistyped too.

## The autocorrect report

| He typed | He got | What turned up |
| --- | --- | --- |
| 耶誕, Christmas | 噎蛋, choking on an egg | The egg. |
| 哈姆立克, the Heimlich manoeuvre | 哈姆立刻, "hamster, immediately" | A hamster. Immediately. |
| 麋鹿, reindeer | 迷路, lost | A reindeer with road signs for antlers. Thirty years on this route. Wrong planet. |
| 煙囪, chimney | 醃蔥, pickled scallion | A scallion the size of a bus, in the chimney. Grandma was in the bath. |
| 平安夜, Silent Night | 平安噎, silent choke | A choir of snowmen passing one egg from throat to throat. In tune. |
| 聖誕樹, Christmas tree | 剩蛋樹, leftover-egg tree | 288 eggs, then a sneeze. |
| 耶誕, again, very carefully | 液氮, liquid nitrogen | The end. |

| Hamster, immediately | Lost | Leftover-egg tree |
| --- | --- | --- |
| ![A giant hamster in a rescue vest squeezes Santa from behind](docs/readme/hamster.jpg) | ![The reindeer gallops round a tiny planet with a hen on its back and signposts on its head](docs/readme/lost.jpg) | ![A huge Christmas tree with a face shakes off hundreds of tea eggs, fried eggs and century eggs](docs/readme/eggs.jpg) |

| Pull | Say ah | 噎～ |
| --- | --- | --- |
| ![The scallion pops out of the chimney, and the grandmother takes off in her bathtub](docs/readme/pull.jpg) | ![The view from inside your own mouth: an egg in front, and everybody looking in between the teeth](docs/readme/mouth.jpg) | ![Six snowmen and a penguin conductor under a big moon](docs/readme/choir.jpg) |

## House rules

- **Touch the thing itself.** A clay hand shows you what to do: slap, squeeze, steer, pull, shake, flick. You can't lose. You can only be less helpful.
- **The input method is never sorry.** She has a customer-service voice and lives in the cloud. Pulling the plug has been tried.
- **The hen didn't lay any of them.** She has said so in every scene. It is her day off.
- **At some point it is your throat.** Everybody will have an opinion about your teeth.
- 錯字本, the book of typos at the top right, jumps to any scene. Nothing is locked. It is a book of mistakes, not of achievements.
- Phone or laptop, upright or sideways. Traditional Chinese, and every line is spoken out loud in Taiwanese Mandarin.

## What it's made of

- **Plasticine, but maths.** Everybody is sculpted from distance fields in [`tools/`](tools/) and shaded with thumbprints, tool marks and a bit of wax. Characters move
  twelve times a second, like real stop motion. Eggs move sixty times a second, because eggs don't wait.
- **One shot, no cuts.** The whole film is one world. Between scenes the camera flies with the egg, and the keyboard comes screaming after it.
- **288 eggs with their own physics**: tea, soy, century, salted, fried and one that isn't sure.
- **A choir that sings one word.** Three voices, one syllable, Silent Night (1818, out of copyright, now also out of breath).
- three.js, TypeScript and Vite. No framework, no engine, no spell-checker.

## Choke at home

```sh
npm ci
npm run dev       # http://127.0.0.1:5370
npm run check     # every line has a voice, every character has a glyph, every egg is accounted for
npm run build
npm run preview   # http://127.0.0.1:5371
```

Pushing `main` publishes it to GitHub Pages, but only if the check passes. Unlike the greeting.

More: [how it's built](docs/DEVELOPMENT.md) · [the story and its rules](docs/DESIGN.md) · [where the sounds come from](public/audio/s/SOURCES.md) ·
[licences](public/licenses.txt)

Voices by ElevenLabs. Music made with ACE-Step on a laptop that also needed a lie-down. Squelches, bonks and one real strike from kind strangers on
Freesound (CC0).

*No eggs were swallowed in the making of this film. One was hatched. She calls the input method Mama.*
