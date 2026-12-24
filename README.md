# 噎蛋城 · Santa Egg City

**[▶ Throw an egg: davidyen1124.github.io/santa-egg-city](https://davidyen1124.github.io/santa-egg-city/)** (sound on,
mouth closed)

![Santa has a whole egg in his mouth and a fried one on his cheek. The caption reads: do I look like a breakfast shop?](docs/readme/cover.jpg)

Every winter, 板橋 in New Taipei turns into 耶誕城, Christmas City. There are lights, a giant tree and a great many
people taking the same photo.

Then somebody typed it wrong. 耶誕城 is Christmas City. 噎蛋城, which sounds exactly the same, is Choking On An Egg City.
The town went with it. Santa was not consulted.

There is one button. It says 再塞一顆！ (Stuff in one more!). You know what to do. So does he.

## What to expect

| Eggs | What happens | The announcement |
| --- | --- | --- |
| 1 | It goes in. | 「噎！」 (Hrk!) |
| 5 | He sneezes. You're standing in front of him. | 「哈⋯⋯噎啾！」 (Ah… CHOKE-choo!) |
| 10 | The weather changes. | 「板橋局部有蛋！」 (Scattered eggs over Banqiao!) |
| 15 | Sunglasses. | 「蛋黃舞廳開張！」 (The Yolk Disco is now open!) |
| 20 | Santa leaves the ground, without the reindeer. | 「聖誕老公公升空了！」 (We have lift-off!) |
| 25 | He asks nicely. | 「還我安靜的平安夜！」 (Give me back my silent night!) |
| 26 | It starts again. | See above. |

In between, there are complaints. 「我許願的是雪！」 (I wished for *snow*!) 「我連殼都還沒剝！」 (I haven't even peeled it!)
「這裡是板橋，不是鐵板！」 (This is Banqiao, not a hotplate!)

| Bless you | The Yolk Disco | Lift-off |
| --- | --- | --- |
| ![A fried egg the size of Santa's head arrives at speed](docs/readme/sneeze.jpg) | ![Santa in sunglasses, dancing, still choking](docs/readme/disco.jpg) | ![Santa leaves the square upside down](docs/readme/lift-off.jpg) |

## House rules

- Tap anywhere, press the button, or use the space bar. Hold it down to see who gives up first.
- **You can aim.** Throw left or right and you'll hit the two locals running for their lives. They're eggs. You're
  throwing eggs at eggs. Take a moment with that.
- 「全部歸蛋」 under the **?** puts the score back to zero, which in Taiwan is also called an egg.
- If your device is set to reduce motion, everyone calms down. Santa still has the egg.

## Run it

```sh
npm ci
npm run dev
npm run build         # one HTML file, everything inside
npm run build:pages   # the website
```

`dist/index.html` is the entire game in a single file. It works offline, so you can keep feeding Santa on a plane.

Pushing `main` publishes it: GitHub Actions builds the site and puts it on GitHub Pages.

More: [development notes](docs/DEVELOPMENT.md) · [art brief and prompts](design/)

*Santa is fine. He does this every year. Please chew your food.*
