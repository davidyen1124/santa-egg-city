// The whole script. id | who | mood | words   (words = the caption; `say` in cast.json changes only what the voice is given)
// E 小編 · I 輸入法 · S 聖誕老公公 · H 哈姆 · D 麋鹿 · G 阿嬤 · C 企鵝指揮 · N 雪人 · K 母雞 · T 剩蛋樹 · B 小雞
// Written the way people talk in Taipei. Formal sentences make every voice slide towards a mainland newsreader (輸入法 may be formal: she is a machine).
export const SCRIPT = `
a1 E [tired] 晚上十一點五十九分，我還在加班。
a2 E [tired] 打完「耶誕快樂」，我就可以回家了啦。
a3 I [polite][warm] 您好，請選字喔。
a4 I [cheerful][polite] 噎蛋快樂，已經幫您送出囉。
a5 E [shocked] 欸！我選的是耶誕欸！
a6 I [gentle][polite] 不客氣。
a7 E [nervous] 等一下，天上那個是什麼？
a8 S [jolly][loud] 齁！齁！齁——
a9 E [panicked] 聖誕老公公噎到了啦！
a10 I [polite] 已經幫您開啟飛航模式。
a11 E [screaming] 我不是說這種飛——啊——！

b1 E [panicked] 快點，幫他拍背！
b2 E [panicked] 拍背沒有用啦，要用哈姆立克！
b3 I [polite] 哈姆，立刻。
b4 H [excited][shouting] 哈姆來了！立刻！
b5 H [excited] 抱好了！用力擠，不要客氣！
b6 S [surprised] 啊，我的襪子！我找了三年欸！
b7 S [surprised] 欸，那張發票我還沒對獎！
b8 H [excited] 還有喔！裡面還有喔！
b9 H [shouting] 出來了！
b10 S [relieved][sighs] 齁——舒服。
b11 H [proud] 收工！立刻！
b12 K [annoyed] 看我幹嘛？不是我生的喔。

d1 D [relaxed] 這條路我跑三十年了，閉著眼睛都會到啦。
d2 E [shocked] 怎麼連麋鹿都噎到了！
d3 I [polite] 迷路，已經幫您更新。
d4 D [confused] 欸？啊這裡是哪裡？
d5 I [polite] 前方五十公尺，請迴轉。
d6 D [annoyed] 免啦免啦，我認得路！
d7 D [confused] 奇怪欸，這個昨天不在這裡啊！
d8 I [polite] 前方有企鵝，請直走。
d9 K [angry] 欸！有行人啦！
d10 I [polite] 重新規劃路線。
d11 D [stubborn] 我沒有迷路，是路自己跑掉了啦。
d12 I [polite] 您已經撞到目的地。
d13 D [proud] 看吧，我就說會到嘛。

f1 G [angry] 是誰把我的煙囪塞住啦？我在洗澡欸！
f2 E [careful][slow] 這次我用講的。煙囪，抽菸的菸，煙囪的囪。
f3 I [polite] 好的，醃蔥。
f4 G [confused] 奇怪，怎麼有一股蔥味？
f5 E [panicked] 拔掉！快點把它拔掉！
f6 S [jolly] 來來來，我也來幫忙！
f7 H [shouting] 哈姆也來！立刻！
f8 D [casual] 借過喔，借過一下。
f9 K [annoyed] 我只是路過而已喔。
f10 G [screaming] 啊——我還沒沖水啦！
f11 D [disgusted] 哇，你晚餐吃什麼啦？

g1 C [dignified] 各位團員，來，深呼吸——
g2 I [polite] 平安噎。這次您打對了喔。
g3 E [annoyed] 我根本沒有打！
g4 C [stern] 不准停！噎到也要唱完！
g5 N [confused] 可是老師，我們是雪人，哪來的喉嚨啊？
g6 C [annoyed] 不要問！唱就對了！
g7 C [crying][moved] 嗚……這是我們唱得最好的一次。

j1 E [panicked] 小心聖誕樹！
j2 I [polite] 剩蛋樹。最近很多人在打這個字喔。
j3 E [angry] 我受夠了！我要把你的插頭拔掉！
j4 I [gentle][polite] 沒關係，我在雲端。
j5 E [panicked] 蛋卡在樹上了，快搖！
j6 K [annoyed] 這個不是我生的。
j7 K [annoyed] 這個也不是。
j8 K [angry] 皮蛋？皮蛋是鴨子生的啦！
j9 K [curious] 欸，滷蛋這顆，我好像認識欸。
j10 T [sleepy] 我想……打……噴嚏……
j11 E [screaming] 大家快閃開！

k1 E [shocked] 慘了，這次換你噎到了！
k2 H [shouting] 戳那個小舌頭！立刻！
k3 S [curious] 嘴巴張大一點喔。齁，有蛀牙欸。
k4 D [impressed] 哇，裡面好寬喔，可以停車欸。
k5 G [curious] 你晚餐吃得不錯嘛。
k6 I [polite] 您已經十秒鐘沒有打字了喔。
k7 H [excited] 要出來了！再一下！

m1 K [tired] 唉，站了一整天，我坐一下喔。
m2 E [whispering] 不要動。都不要動。
m3 E [crying][happy] 打對了！雞用屁股打，都比我準啦！
m4 B [happy] 媽媽！
m5 K [smug] 我就說不是我生的嘛。
m6 I [confused] 媽……查無此字。
m7 E [whispering] 好，誰都不要碰。你，幫我按送出。
m8 I [cheerful][polite] 偵測到錯字，已經幫您自動更正。
m9 E [nervous] 等一下，更正成什麼？
m10 I [cheerful][polite] 液氮快樂！

n1 B [cold][plaintive] 媽媽！好冷喔！
n2 I [gentle][polite] 不客氣。
`.trim().split('\n').filter(Boolean).map((l) => { const [, id, who, tags, text] = l.match(/^(\S+) (\S) ((?:\[[^\]]+\])+) (.+)$/); return { id, who, tags, text } })
