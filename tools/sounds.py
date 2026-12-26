#!/usr/bin/env python3
"""Build mono SFX. Run with numpy and ffmpeg. Optional arguments select clips.
Times in seconds. Each C is a recording excerpt (duration BEFORE rate change),
then speed, relative dB, start on the timeline, optional treble cutoff.
"""

from concurrent.futures import ThreadPoolExecutor
import array, html, json, os, re, subprocess, sys, time, urllib.request
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = f"{ROOT}/tools/.sounds", f"{ROOT}/public/audio/s"
RATE, PAD = 44100, 0.06
jobs, loops, limits, SYN = {}, {}, {}, {}
rng = np.random.default_rng(2512)


def C(src, start=0, dur=None, rate=1, db=0, at=0, lp=6500):
    return (src, start, dur, rate, db, at, lp)


def add(name, *layers, d=None, loop=None):
    jobs[name] = layers
    if d:
        limits[name] = d
    if loop:
        loops[name] = loop


def wet(i, r=1, g=0, t=0):
    s, a = [(515621, 0), (442772, 0.053), (271666, 0.02), (500912, 0.007), (546086, 1.87), (546089, 2.05)][
        i % 6
    ]
    return C(s, a, 0.235, r, g, t, 3200)


def pop(r=1, g=0, t=0):
    return C(523687, 0, 0.16, r, g, t, 3200)


def wood(r=1, g=0, t=0):
    return C(218460, 0, 0.15, r, g, t, 2600)


def thud(r=1, g=0, t=0):
    return C(742356, 0.044, 0.15, r, g, t, 2000)


def wind(r=1, g=0, t=0):
    return C(683096, 0.32, 0.72, r, g, t, 2700)


def bell(r=1, g=0, t=0):
    return C(541360, 0, 0.21, r, g, t, 5200)


def cork(r=1, g=0, t=0):
    return C(622150, 0.119, 0.215, r, g, t, 3600)


def soft(r=1, g=0, t=0):
    return C(728541, 0.034, 0.4, r, g, t, 2200)


def slap(i, r=1, g=0, t=0):
    return C(654051, [1.66, 3.55, 5.47][i % 3], 0.28, r, g, t, 3600)


def splash(i, r=1, g=0, t=0):
    return C(532886 if i % 2 else 524524, 1.83 if i % 2 else 0.49, 0.8, r, g, t, 4200)


def creak(i, r=1, g=0, t=0):
    return C([506665, 502511, 456814][i % 3], [0.05, 0.065, 0.74][i % 3], 0.78, r, g, t, 3500)


def leaves(r=1, g=0, t=0, a=0.34):
    return C(551037, a + 0.88, 0.74, r, g, t, 5200)


def snow(i, r=1, g=0, t=0):
    return [
        C(154397, 0.052, 0.205, r * 0.84, g, t, 1800),
        thud(1.29 * r, g - 2, t),
        C(334200, 0.11 + i * 0.04, 0.235, r * 0.72, g - 3, t, 3600),
        soft(1.23 * r, g - 6, t),
    ]


# Air in a cavity squeezed by soft walls. Nonlinear pitch bend and damped
# partials, plus an unpitched friction attack. Always mixed with real foley.
def blub(f, d=0.15, end=2.3, g=0, t=0, wobble=0):
    a = np.arange(round(d * RATE)) / RATE
    u = a / d
    hz = f * (1 + (end - 1) * (1 - (1 - u) ** 2)) * (1 + wobble * np.sin(57 * a) * np.exp(-5 * a))
    p = np.cumsum(hz) * 2 * np.pi / RATE
    x = sum(np.sin(h * p + 0.3 * h) * np.exp(-(3.4 + h * 0.8) * u) / h**1.65 for h in range(1, 6))
    x += rng.normal(size=len(x)) * 0.055 * np.exp(-32 * u)
    key = "cavity " + str(len(SYN))
    SYN[key] = x * np.minimum(1, 650 * a)
    return C(key, db=g, at=t, lp=2600)


for i, r in enumerate([0.92, 1.09, 0.98, 1.18, 1.02, 0.87]):
    add(f"squish_{i + 1}", wet(i, 1.16 * r), pop(0.38 * r, -6), blub(203 * r, 0.12, 1.58, -8), d=0.21)
    add(f"key_{i + 1}", thud(1.22 * r), wood(0.46 * r, -4), wet(i, 1.57 * r, -3, 0.007), d=0.155)
    add(
        f"lump_up_{i + 1}",
        blub(151 * 1.16**i, 0.19, 2.55),
        pop(0.37 * 1.16**i, -4),
        wet(i, 1.4, -9, 0.012),
        d=0.21,
    )
    k = 0.69 + i * 0.106
    add(
        f"squeeze_{i + 1}",
        C(330250, 0.25, 0.46, k),
        C(559079, 0.75, 0.54, k, -3),
        C(571275, 0.17, 0.38, k, -7, 0.035),
        wet(i, k, -4),
        C(350917, 0.1, 0.19, 0.32 + i * 0.047, -5, 0.025, 2100),
        d=0.57,
    )
for i, r in enumerate([1, 0.84, 1.13]):
    add(
        f"stomp_{i + 1}",
        thud(0.69 * r),
        C(495117, 0.031, 0.28, 0.72 * r),
        wet(i + 2, 0.76 * r, -2),
        soft(0.84 * r, -4),
    )
    add(
        f"reform_{i + 1}",
        blub(109 * r, 0.32, 4.4),
        wet(i + 2, 0.91, -2),
        cork(0.7 * r, -3, 0.112),
        blub(253 * r, 0.13, 2, -4, 0.103),
    )
    add(f"stretch_{i + 1}", C(876917, [5.62, 8.12, 7.15][i], 0.72, r), C(645710, 0.15, 0.8, r, -5), d=0.62)
    add(
        f"pop_out_{i + 1}",
        cork(0.84 * r),
        pop(0.59 * r, -2),
        wet(i + 1, 1.4, -6),
        blub(260 * r, 0.126, 1.93, -5),
    )
    add(
        f"egg_splat_{i + 1}",
        C([495117, 495118, 515621][i], [0.031, 0.077, 0][i], 0.27, r),
        wet(i + 3, 0.76 * r, -2, 0.011),
        slap(i, 0.79, -6),
    )
    add(f"chirp_{i + 1}", C(200331, [2.255, 2.78, 3.36][i], 0.31, 0.87))
    add(f"backslap_{i + 1}", slap(i, 0.83 * r), C(388035, 0.297, 0.33, 0.79 * r, -1), soft(1.2, -4))
    add(f"boing_{i + 1}", C([540790, 95613, 82545][i], [0.021, 0.04, 0.01][i], 0.76, 0.88), thud(1, -8))
    add(
        f"hamster_{i + 1}",
        *[
            C(445958, 0, 0.18, 0.51 * r * (1 + j % 2 * 0.24), -2 * j, 0.156 * j, 3800)
            for j in range(2 + i % 2)
        ],
        C(288941, 0.14, 0.32, 0.63 * r, -5, 0, 3800),
    )
    add(f"snow_thud_{i + 1}", *snow(i, r), soft(0.69 * r), C(411678, 2.55, 0.4, r, -4), thud(0.94 * r))
    add(
        f"penguin_{i + 1}",
        C([316920, 673255, 885690][i], [0.22, 1.16, 0.09][i], 0.56, [0.77, 1.21, 0.74][i]),
        C(662393, 0, 0.35, 0.79 * r, -5),
    )
    add(
        f"heave_{i + 1}",
        *[
            C(218895, a, 0.49, s * r, -j, 0.033 * j)
            for j, (a, s) in enumerate(zip([0, 1.18, 2.59, 5.7][i:] + [0, 1.18], [0.88, 1.41, 1.09]))
        ],
        C(795468, 0, 0.41, 0.97 * r, -2),
    )
    add(f"creak_{i + 1}", creak(i, r))
    add(
        f"gag_{i + 1}",
        C(218895, [0, 2.59, 5.7][i], 0.43, 0.75 * r),
        C(531755, 0.15, 0.35, 0.87, -4, 0.035),
        wet(i, 1, -6),
    )
for i, r in enumerate([1, 0.92, 1.13, 0.84]):
    add(f"letter_{i + 1}", thud(1.08 * r), C(267482, 0, 0.22, r, -4), wet(i, 1.38, -7))
    add(f"poke_{i + 1}", pop(1.19 * r), wet(i, 2, -6), d=0.085)
    add(
        f"choke_{i + 1}",
        C(218895, [0, 1.17, 2.58, 5.69][i], 0.22, r),
        C(531755, 0.15, 0.32, 1.19 * r, 0, 0.073),
        pop(0.48 * r, -4, 0.141),
        C(202800, 0.077, 0.101, 0.77 * r, -4, 0.029),
        d=0.37,
    )
    add(f"egg_hit_{i + 1}", wood(0.72 * r), thud(1.58 * r, -3), d=0.151)
    add(f"egg_soft_{i + 1}", blub(177 * r, 0.119, 1.72), wet(i, 1.25, -2), pop(0.53 * r, -4), d=0.186)
    add(
        f"cluck_{i + 1}",
        C([424076, 424076, 536501, 885690][i], [0.09, 1.44, 0.72, 0.09][i], [0.61, 0.32, 0.62, 0.41][i]),
    )
    add(
        f"bonk_{i + 1}",
        C([882289, 529567, 218460, 882289][i], [0, 0.16, 0, 0][i], 0.46, 0.77 * r),
        thud(r, -4),
    )
    add(f"puff_{i + 1}", C(571275, 0.168, 0.31, 1.08 * r), wet(i, 1.22, -3), blub(148 * r, 0.29, 2.8, -5))
    add(
        f"tree_rustle_{i + 1}",
        leaves(0.78 * r, 0, 0, 0.31 + 0.61 * i),
        creak(2, 0.88 * r, -7),
        C(569485, 0.38, 0.54, r, -10),
    )
    add(
        f"whoosh_{i + 1}",
        C(
            [719637, 719636, 142348, 683096][i],
            [0.04, 0.05, 1.89, 0.3][i],
            [0.16, 0.18, 0.2, 0.6][i],
            [1, 1, 0.8, 1.25][i],
        ),
    )
    add(f"snow_step_{i + 1}", *snow(i, r))
for i, r in enumerate([1, 0.81]):
    add(
        f"snap_{i + 1}",
        C(187354, 0.603, 0.16, 0.8 * r),
        slap(i, 0.95 * r, -2),
        C(95613, 0.04, 0.45, 1.26 * r, -4),
    )
    add(f"lump_down_{i + 1}", blub(510 * r, 0.298, 0.23), wet(i + 3, 0.74, -3), pop(0.35 * r, -4, 0.127))
    add(
        f"cannon_{i + 1}",
        cork(0.58 * r),
        thud(0.73),
        wind(1.34 * r, -3),
        C(187767, 0.14, 0.85, 1.33 * r, -6),
        pop(0.43 * r, -3),
    )
    add(
        f"egg_crack_{i + 1}",
        C([244721, 244735][i], [0.18, 0.098][i], 0.52, 1.08),
        wet(i + 3, 1.22, -9, 0.104),
    )
    add(f"gulp_{i + 1}", C(531755, 0.15, 0.41, r), blub(226 * r, 0.17, 0.59, -7, 0.08))
    add(f"hen_flap_{i + 1}", C(240469, 0.03, 0.57, r), C(405552, 0.05, 0.6, 1.35 * r, -4))
    add(f"slide_ice_{i + 1}", C(593623, [0.11, 3.27][i], 0.86, r), C(540146, 3.3, 0.58, 0.8 * r, -8))
    add(
        f"snowman_burst_{i + 1}",
        *snow(i, 0.78 * r),
        C(82121, 0, 0.28, 0.69 * r, -2),
        wind(1.3 * r, -4),
        wet(i + 1, r, -2, 0.12),
    )
    add(
        f"sign_spin_{i + 1}",
        *[
            C(816971, 0.155, 0.19, 1.21 * r - j * 0.089, -j * 1.4, j * 0.092 + j * j * 0.009, 3200)
            for j in range(6)
        ],
        wind(r, -5),
    )
    add(f"splash_{i + 1}", splash(i))
    add(f"baton_{i + 1}", wood(1.39 * r), C(268108, 0, 0.091, r, -4))
    add(f"snow_head_{i + 1}", cork(0.73 * r), wind(2, -5), *snow(i, r, -1, 0.31 / r))
    add(
        f"crowd_scream_{i + 1}",
        *[
            C(353923, 0.08 + j * 0.09, 0.82, s * r, -5 - j, 0.038 * j, 3200)
            for j, s in enumerate([1.21, 0.85, 1.48, 1.01])
        ],
        C(635110, 0, 0.84, r, -1),
        C(316920, 0.215, 0.52, 1.19 * r, -4, 0.14),
        C(673255, 1.21, 0.5, 1.28 / r, -6, 0.28),
        C(635110, 0, 0.6, 1.22 / r, -3, 0.31),
        C(207779, 0.23, 0.7, 1.32 * r, -3, 0.015),
    )
    add(
        f"umbrella_{i + 1}",
        C(320144, 0, 0.57, r),
        C(457037, 0.04, 0.14, r, 0, 0.1),
        C(442857, 0, 0.51, 0.82 * r, -4),
        soft(1.14 * r, -1, 0.06),
    )
    add(f"drip_{i + 1}", blub(536 * r, 0.12, 2.02), C(539823, 0.955, 0.21, r, -3))
    add(
        f"teeth_{i + 1}",
        C(457475, 0.515, 0.058, 1.24 * r, -4),
        wood(1.22 * r),
        C(209014, 0.187, 0.14, 0.76 * r, -3),
        C(568758, 0.13, 0.15, r, -4, 0.019),
    )
    add(f"flutter_{i + 1}", C(489974, 0.17 + i * 0.65, 0.67, 1.19 * r), C(828802, 0, 0.44, r, -4))
    add(f"sparkle_{i + 1}", *[C(104815, 0.22, 0.43, 1.04 * r * 1.14**j, -j, j * 0.094) for j in range(5)])
    add(f"ui_tap_{i + 1}", C(268108, 0, 0.067, r), pop(0.76 * r, -4), d=0.092)
    add(f"cheer_short_{i + 1}", C([393402, 870656][i], [0.2, 0.35][i], 1.15, 1.26))
for i in range(5):
    r = 0.63 * 1.17**i
    add(f"uvula_{i + 1}", C(95613, 0.04, 0.51, r), wet(i, 1.11, -1), blub(205 * r, 0.34, 1.35, -2, 0, 0.52))
for i, (s, a, r) in enumerate([(344040, 0.083, 1), (202800, 0.074, 0.93), (508900, 0.195, 1.25)]):
    add(f"hiccup_{i + 1}", C(s, a, 0.51, r), pop(0.59 * r, -8, 0.054))


# A recorded glockenspiel and bottle, retuned from measured spectral peaks.
def chime(m, g=0, t=0, d=1.2):
    r = 440 * 2 ** ((m - 69) / 12) / 1863.3
    return C(352493, 0, d * r, r, g, t, 3000)


for n, m in zip("e4 f4 g4 a4 b4 c5 d5 e5 f5".split(), [64, 65, 67, 69, 71, 72, 74, 76, 77]):
    add("note_" + n, chime(m))
for i, m in enumerate([72, 74, 76, 79, 81, 84, 86, 88]):
    r = 440 * 2 ** ((m - 69) / 12) / 2115.3
    add(f"ice_knock_{i + 1}", C(506913, 0, 0.44, r), wood(1.1 * r, -9), chime(m, -6, 0, 0.65), d=0.73)
for k, a, b in [
    ("ding_1", 76, 72),
    ("ding_2", 79, 74),
    ("gps_1", 72, 79),
    ("gps_2", 74, 81),
    ("error", 66, 59),
]:
    add(k, chime(a, 0, 0, 0.41), chime(b, -2, 0.2, 0.55), wood(0.72, -12))
add(
    "egg_roll",
    C(443959, 0.034, 0.68, 0.66, -8, 0, 1300),
    *[wood(0.54 + 0.06 * np.cos(i), -4 - i * 0.57, 0.072 * i) for i in range(14)],
    d=1,
)
add("send", wind(1.61), chime(81, -2, 0.21, 0.7))
add(
    "keyboard_lift",
    C(162367, 15.78, 1.4, 1, -2),
    C(262510, 0.32, 1.21, 1, -3),
    wind(0.69),
    wet(1, 0.65, -4),
    d=1.2,
)
add(
    "glass_burst",
    C(267889, 0, 0.68, 0.78, -5, 0, 3400),
    C(82121, 0, 0.27, 0.59),
    wet(1, 0.61),
    wind(1.25, -3),
)
add(
    "hohoho_crash",
    *snow(2, 0.76),
    C(411678, 2.55, 0.44, 0.7),
    C(593623, 0.18, 0.77, 0.83, -3),
    wind(0.6, -5),
    *[
        bell(0.8 + i * 0.07, -2 - i * 0.57, t)
        for i, t in enumerate([0.01, 0.08, 0.21, 0.33, 0.57, 0.66, 0.94])
    ],
    d=1.2,
)
add(
    "hamster_land",
    soft(0.53),
    C(339365, 0.04, 0.39, 0.74),
    thud(0.61),
    wet(1, 0.67, -3),
    C(195436, 4.85, 0.74, 1, -6),
)
add(
    "bell_out",
    cork(1, -3),
    *[
        bell(0.91 + 0.06 * (i % 2), -1 - i, t)
        for i, t in enumerate([0, 0.19, 0.32, 0.41, 0.48, 0.53, 0.57])
    ],
)
add("sock_out", C(320144, 0.16, 0.6, 1.27), wet(3, 0.68), slap(1, 0.84, -3))
add("receipt_out", C(489974, 0.38, 0.89, 1.2), C(828802, 0, 0.41, 1, -2, 0.26))
add("drumstick_out", thud(0.8), wet(2, 0.84), C(267481, 0, 0.36, 0.87, -2))
add(
    "tree_out",
    C(330250, 0.25, 0.43, 0.88),
    leaves(0.92, -1, 0.14),
    cork(0.72, -1, 0.23),
    bell(0.87, -3, 0.31),
    bell(1, -4, 0.57),
    d=0.9,
)
add(
    "postbox",
    C(202012, 0.134, 1.21, 0.69),
    C(816971, 0.15, 0.48, 0.77, -1, 0.23),
    thud(0.73, -3, 0.24),
    d=1.21,
)
add("bowling", C(514385, 0.15, 1.22, 0.81), d=1.5)
add("hen_hit", C(673255, 1.16, 0.7), C(405552, 0.05, 0.6, 1, -3), soft(1.2, -2))
add("tree_shake", leaves(0.84), bell(0.83, -3, 0.13), bell(0.94, -4, 0.37), creak(1, 1, -5))
add(
    "pole_hit",
    C(369428, 0.075, 1.2, 0.62),
    C(369428, 0.075, 1.2, 0.613, -1),
    C(882289, 0, 0.45, 0.7),
    thud(0.82),
    d=1.5,
)
add(
    "chimney_plug",
    *[wood(r, -1, t) for r, t in [(1, 0), (0.83, 0.11), (0.66, 0.2)]],
    thud(0.77, 0, 0.32),
    wet(3, 0.81, -1, 0.32),
    C(267481, 0, 0.34, 0.72, -3, 0.32),
)
add(
    "house_swell",
    creak(2, 0.64),
    creak(0, 0.81, -3, 0.39),
    creak(1, 1.1, -4, 0.82),
    C(876917, 8, 1.5, 0.88, -4),
    d=1.5,
)
add("leek_grow", C(645710, 0.09, 1.15), C(497092, 0.09, 1, 0.99, -5), wet(3, 0.68), d=1)
add("leek_pop", cork(0.59), wet(1, 0.68), C(164683, 0.23, 0.17, 0.74), splash(0, 1.4, -5, 0.06))
add(
    "tub_launch",
    C(592572, 0, 1.55, 0.78),
    splash(1, 0.72),
    C(754321, 3, 1.55, 1, -3),
    C(187767, 0.14, 1.36, 1, -3),
    wind(0.61, -3),
    d=1.6,
)
add(
    "burp_wind",
    C(399767, 0, 1.4, 0.77, 0, 0, 1700),
    wind(0.45, -2),
    C(210220, 2, 2, 0.82, -6, 0, 1200),
    d=2,
)
add("breath_in", C(635110, 0.01, 0.96), C(207779, 0.14, 1.04, 1.1, -1), C(207779, 0.14, 1, 0.89, -2, 0.06))
add("applause", C(462362, 0.025, 2.56, 1, 0, 0, 3100), d=2.5)
add("plug_pull", C(159399, 0, 1.32, 1.18), C(457037, 0.04, 0.14, 0.82), cork(0.85, -1))
add("sneeze_in", C(207779, 0.12, 1.07, 0.75), C(656052, 0.2, 0.58, 0.65, -3, 0.42), wind(0.55, -5), d=1.4)
add(
    "sneeze",
    C(130978, 0.31, 1.08, 0.67),
    C(130978, 0.307, 0.86, 0.88, -4),
    wind(0.48, -2),
    leaves(0.68, -3, 0.32),
    splash(1, 0.89, -6, 0.19),
    d=1.6,
)


def tumble(n, d):
    return [wood(rng.uniform(0.39, 0.89), rng.uniform(-10, -2), rng.uniform(0, d)) for _ in range(n)]


add("rumble", C(195436, 4.13, 2.21), *tumble(94, 1.85), d=2)
add(
    "cough_big",
    C(743360, 0.28, 0.47, 0.59, 0, 0, 1300),
    C(187767, 0.14, 0.7, 1, -1, 0.32),
    wind(1, -1, 0.25),
    wet(1, 0.74, -5),
    d=1,
)
add(
    "hen_sit",
    C(405552, 0.05, 0.59),
    soft(0.8),
    *[thud(1 + i * 0.08, -2, 0.14 + i * 0.034) for i in range(5)],
    wet(1, 0.76, -2, 0.14),
)
add(
    "lights_on",
    C(348224, 0, 0.07),
    *[
        chime([72, 76, 79, 81, 84][i % 5] + i // 10 * 5, -3 + rng.uniform(-4, 1), 0.041 * i, 0.52)
        for i in range(30)
    ],
    *[bell(0.58 + i * 0.019, -7, i * 0.13) for i in range(10)],
    d=1.6,
)
add("cheer", C(863035, 0.16, 2.22, 1.09), d=2)
add(
    "enter_press",
    thud(0.76),
    wood(0.44),
    wet(1, 0.8),
    C(470710, 0.5, 0.36, 0.68, -2),
    C(457037, 0.04, 0.14, 0.61, -4, 0.065),
)
add(
    "freeze",
    C(754321, 3.04, 2.79, 1.11, 0, 0, 6000),
    C(813328, 1, 3.51, 1.42, -3),
    *[C(244735, 0.321, 0.26, 1.12 + 0.064 * i, -3 - i * 0.32, 0.09 + i**1.32 * 0.08) for i in range(12)],
    *[C(506913, 0, 0.29, 0.62 + i * 0.06, -10, 0.43 + i * 0.27) for i in range(6)],
    d=2.4,
)
add("record_stop", C(71853, 0.037, 0.41, 0.85), C(159399, 0, 1.26, 1.37, -4))
add("fanfare", C(397355, 0.018, 1.33, 1.59), C(170583, 0.017, 0.54, 0.97, -2, 0.22), d=0.8)

# First number is cycle length, second the overlap beyond it.
add(
    "stretch_loop",
    C(876917, 5.63, 2.4, 1.02, -4),
    C(645710, 0.13, 1.03, 0.49),
    C(330250, 0.28, 1.49, 0.72, -4),
    loop=(1.76, 0.22),
)
add(
    "egg_fly_loop",
    wind(0.51),
    wind(0.67, -2, 0.68),
    wind(0.58, -1, 1.34),
    C(741363, 0, 1.3, 0.49, -7),
    loop=(2, 0.48),
)
add("tick_loop", C(434841, 4.56, 2.18), loop=(2, 0.08))
add("hum", C(210220, 3, 5, 0.67), C(162367, 15.78, 2.58, 0.5, -7), loop=(4, 0.57))
add("hover_loop", C(162367, 2.4, 2.96, 0.92), C(210220, 2, 3.1, 0.85, -3), loop=(2.4, 0.31))
add(
    "hooves_loop",
    *[
        C(197212, 0.289, 0.154, r, 0, 0.004 + 0.2 * i)
        for i, r in enumerate([1, 0.87, 1.14, 0.94, 1.02, 0.9, 1.13, 0.95])
    ],
    *[C(334200, 0.12, 0.17, 0.91, -6, 0.004 + 0.2 * i) for i in range(8)],
    loop=(1.6, 0),
)
add(
    "bathwater_loop",
    C(539823, 0.49, 4.16, 0.88),
    C(754321, 3, 4.6, 1, -9),
    splash(0, 0.75, -5, 0.43),
    splash(1, 0.69, -7, 2.17),
    loop=(3.8, 0.47),
)
add(
    "egg_rain_loop",
    *tumble(276, 4.62),
    C(443959, 0, 1, 0.41, -5),
    C(443959, 0, 1, 0.42, -5, 2.2),
    loop=(4, 0.43),
)
add(
    "mouth_loop",
    C(332820, 0, 5),
    C(539823, 0.57, 4, 0.68, -9),
    *[thud(0.66, -4, t + 0.75 * i) for i in range(7) for t in (0.03, 0.23)],
    loop=(4.5, 0.19),
)
add("ice_loop", C(210220, 15, 6), loop=(5, 0.72))


def get(url):
    for i in range(2):
        try:
            with urllib.request.urlopen(
                urllib.request.Request(url, headers={"User-Agent": "asset-fetch/1.0"}), timeout=12
            ) as r:
                return r.geturl(), r.read()
        except Exception as e:  # rate limits
            err = e
            if i == 0:
                time.sleep(3)
    raise err


def meta_load():
    p = f"{SRC}/meta.json"
    return json.load(open(p)) if os.path.exists(p) else {}


META = meta_load()


def source(src):
    """Path of a source file, fetching it (and checking a Freesound page says CC0) if missing."""
    os.makedirs(SRC, exist_ok=True)
    path, key = f"{SRC}/{src}.mp3", str(src)
    if not os.path.exists(path) or not os.path.getsize(path) or key not in META:
        url, page = get(f"https://freesound.org/s/{src}/")
        page = page.decode("utf8", "replace")
        if (
            not re.search(r'href="https?://creativecommons\.org/publicdomain/zero/1\.0/?"', page)
            or "creativecommons.org/licenses/" in page
        ):
            sys.exit(f"{src}: not CC0")
        mp3 = (
            re.search(r"https://cdn\.freesound\.org/previews/\d+/%d_\d+-[lh]q\.mp3" % src, page)
            .group(0)
            .replace("-lq", "-hq")
        )
        title = html.unescape(re.search(r'property="og:title" content="([^"]*)"', page).group(1))
        data = get(mp3)[1]
        open(path, "wb").write(data)
        user = url.split("/people/")[1].split("/")[0]
        META[key] = dict(title=title.removesuffix(f" by {user}"), user=user, url=url, licence="CC0 1.0")
        json.dump(META, open(f"{SRC}/meta.json", "w"), indent=0)
    return path


def decode(path, start=0.0, dur=None, rate=1.0, filters=None, channels=1):
    chain = [
        f"atrim=start={start}" + (f":duration={dur}" if dur else ""),
        "asetpts=PTS-STARTPTS",
        f"aresample={RATE}",
    ]
    if rate != 1.0:
        chain += [f"asetrate={int(RATE * rate)}", f"aresample={RATE}"]
    if filters:
        chain.append(filters)
    raw = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            path,
            "-vn",
            "-af",
            ",".join(chain),
            "-ac",
            str(channels),
            "-ar",
            str(RATE),
            "-f",
            "f32le",
            "-",
        ],
        capture_output=True,
        check=True,
    ).stdout
    return array.array("f", raw)


def loudness(x, channels):
    """Integrated LUFS; short material is repeated so the meter has enough to gate on."""
    if not len(x):
        raise ValueError("Empty audio cut")
    y = x
    while len(y) / channels < RATE * 3:
        y = np.concatenate((y, x))
    r = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-nostats",
            "-f",
            "f32le",
            "-ar",
            str(RATE),
            "-ac",
            str(channels),
            "-i",
            "-",
            "-af",
            "ebur128",
            "-f",
            "null",
            "-",
        ],
        input=y.tobytes(),
        capture_output=True,
        check=True,
    )
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr.decode())[-1])


def encode(name, x, channels, kbps):
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "f32le",
            "-ar",
            str(RATE),
            "-ac",
            str(channels),
            "-i",
            "-",
            "-map_metadata",
            "-1",
            "-c:a",
            "aac",
            "-b:a",
            f"{kbps}k",
            "-movflags",
            "+faststart",
            f"{OUT}/{name}.m4a",
        ],
        input=x.tobytes(),
        check=True,
    )


def render(name):
    layers = []
    for src, a, d, r, g, t, lp in jobs[name]:
        if src in SYN:
            x = SYN[src].copy()
        else:
            if name in loops:
                lp = {"mouth_loop": 620, "hum": 320, "ice_loop": 1200}.get(name, 1650)
            if name.startswith("gag_"):
                lp = 960
            x = np.asarray(
                decode(
                    source(src),
                    a,
                    d,
                    r,
                    f"highpass=f={560 if name == 'tick_loop' else 43},lowpass=f={lp},lowpass=f={lp}",
                ),
                dtype=float,
            )
        assert x.size and np.max(abs(x)), (name, src)
        n = min(len(x) // 2, round(RATE * 0.016))
        x[-n:] *= np.linspace(1, 0, n)
        if t:
            x[:35] *= np.linspace(0, 1, 35)
        layers.append((round(t * RATE), x * (10 ** (g / 20) / np.max(abs(x)))))
    y = np.zeros(max(t + len(x) for t, x in layers))
    for t, x in layers:
        y[t : t + len(x)] += x
    if name in loops:
        n, f = [round(s * RATE) for s in loops[name]]
        if f == 0 and len(y) < n:
            y = np.pad(y, (0, n - len(y)))
        assert len(y) >= n + f, name
        p = np.linspace(0, np.pi / 2, f)
        y[:f] = y[:f] * np.sin(p) + y[n : n + f] * np.cos(p)
        y = y[:n]
        if name == "tick_loop":
            y = np.roll(y, round(0.003 * RATE) - np.argmax(abs(y) > 0.62 * np.max(abs(y))))
    else:
        # Trim to the front of the strike, preserving swells on longer cues.
        hit = (
            name.split("_")[0]
            in "key stomp letter poke snap egg cannon pop backslap bonk baton ui enter teeth ice squish thud snow".split()
            and name not in ["egg_roll", "egg_crack_1", "egg_crack_2"]
        )
        first = np.argmax(abs(y) > np.max(abs(y)) * (0.61 if hit else 0.033))
        y = y[max(0, first - round(RATE * (0.003 if hit else 0.001))) :]
        if name in limits:
            y = y[: round(limits[name] * RATE)]
        n = min(len(y) // 4, int(RATE * (0.16 if len(y) > RATE else 0.032)))
        y[-n:] *= np.linspace(1, 0, n) ** 1.4
        y[:40] *= np.linspace(0, 1, 40)
    y = np.tanh(y / np.max(abs(y)) * (1.02 if name.startswith("note_") else 1.67))
    goal = {"hum": -36, "ice_loop": -30, "tick_loop": -31, "hover_loop": -27, "mouth_loop": -26}.get(
        name, -23 if name in loops else -19
    )
    y *= min(10 ** ((goal - loudness(np.float32(y), 1)) / 20), 0.65 / np.max(abs(y)))
    info = dict(file=name + ".m4a", dur=round(len(y) / RATE, 4))
    if name in loops:
        info.update(loop=[PAD, round(PAD + len(y) / RATE, 5)], dur=round(2 * PAD + len(y) / RATE, 5))
        p = round(PAD * RATE)
        y = np.r_[y[-p:], y, y[:p]]
    encode(name, np.float32(y), 1, 96)
    return info


def sources_md():
    used = {}
    for name, layers in sorted(jobs.items()):
        for src, *_ in layers:
            key = src if isinstance(src, int) else "cavity"
            used.setdefault(key, set()).add(name)
    rows = [
        "# 噎蛋快樂 · Effects",
        "",
        "Built by `tools/sounds.py` from public Freesound HQ previews and original layers. "
        "All recordings carry [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). "
        "The local recording library retains the licence checks from BigLinda and BlueRibbonPig. "
        "For new recordings I checked the individual “License: Creative Commons 0” labels on Freesound search cards.",
        "",
        "## Original work",
        "",
        "The wet pitch bends use a changing cavity resonance, damped partials and a short friction attack. "
        "These layers sit under recorded pops, squishes, gulps and jaw harp in "
        + ", ".join(sorted(used.pop("cavity")))
        + ".",
        "",
        "The falling eggs use individually timed wood strikes. Snow combines carpet steps, paper compression and pillow impacts. "
        "The penguins combine poultry calls and a horn. The hamster chatters with pitched mouse and rat recordings. "
        "The bell melody uses one recorded glockenspiel bar retuned from 1863.3 Hz. The ice scale adds a struck bottle.",
        "",
        "| Recording | Author | Used in |",
        "|---|---|---|",
    ]
    for src in sorted(used):
        m = META[str(src)]
        assert m["licence"] == "CC0 1.0"
        rows.append(
            f"| [{m['title'].replace('|', '/').strip()}]({m['url']}) | {m['user']} | {', '.join(sorted(used[src]))} |"
        )
    with open(OUT + "/SOURCES.md", "w") as out:
        out.write("\n".join(rows) + "\n")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(SRC, exist_ok=True)
    names = sys.argv[1:] or list(jobs)
    for s in sorted({c[0] for k in names for c in jobs[k] if isinstance(c[0], int)}):
        source(s)
    path = OUT + "/index.json"
    index = json.load(open(path)) if sys.argv[1:] and os.path.exists(path) else {}
    with ThreadPoolExecutor(6) as pool:
        index.update(zip(names, pool.map(render, names)))
    json.dump(index, open(path + ".tmp", "w"), indent=2)
    os.replace(path + ".tmp", path)
    sources_md()
    print(len(index), "clips")
