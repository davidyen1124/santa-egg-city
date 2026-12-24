import {
  group,
  ball,
  block,
  line,
  loop,
  egg,
  bake,
  sweat,
  sides,
  sin,
  cos,
  PI,
  fur,
  red,
  green,
  boot,
  white,
  black,
  pink,
  brown,
  dark,
} from './toys.js'

function scarf(body, s) {
  const cloth = s < 0 ? green : red
  const knit = group(body, 0, -0.389, 0)
  loop(knit, cloth, 0, 0, 0, 0.923, 0.947, 0.195, -0.037)
  loop(knit, cloth, 0, -0.083, 0, 0.932, 0.958, 0.17, -0.037)
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.35
    const stitch = group(knit, 1.128 * sin(a), -0.075, 1.128 * cos(a))
    stitch.rotation.y = a
    if (s > 0) {
      line(
        stitch,
        fur,
        [
          [0, -0.174, -0.071],
          [0.025, -0.08, -0.007],
          [0, 0.06, 0],
          [0.025, 0.168, -0.057],
        ],
        0.044,
      )
    } else {
      for (let j = 0; j < 3; j++)
        ball(stitch, fur, 0, 0, 0.008, 0.026, 0.127, 0.022, 14).rotation.z = (j * PI) / 3
    }
  }
  const end = group(body, s * 0.71, -0.521, 0.59)
  block(end, cloth, s * 0.4, -0.034, 0, 0.957, 0.342, 0.166)
  for (let i = 0; i < 5; i++) {
    const y = (i - 2) * 0.069
    line(
      end,
      cloth,
      [
        [s * 0.844, y, 0],
        [s, 1.1 * y, 0],
        [s * 1.11, y * 1.37, 0],
      ],
      0.028,
    )
  }
  for (const x of [0.56, 0.726]) block(end, fur, x * s, -0.032, 0.0, 0.071, 0.33, 0.173, 0.025)
  ball(knit, cloth, s * 0.757, -0.046, 0.724, 0.245, 0.244, 0.25)
  return end
}

function headpiece(body, s) {
  if (s < 0) {
    line(
      body,
      red,
      [
        [-0.98, 0.21, 0],
        [-0.696, 0.941, 0],
        [0, 1.32, 0],
        [0.696, 0.941, 0],
        [0.98, 0.21, 0],
      ],
      0.096,
    )
    for (const k of sides) {
      ball(body, red, k * 0.941, 0.34, 0.188, 0.291, 0.434, 0.303)
      ball(body, ['c80e27', 0], k * 1.081, 0.338, 0.319, 0.163, 0.287, 0.229)
    }
  } else {
    line(
      body,
      brown,
      [
        [-0.781, 0.768, 0],
        [-0.452, 1.108, 0.223],
        [0, 1.231, 0.28],
        [0.452, 1.108, 0.223],
        [0.781, 0.768, 0],
      ],
      0.073,
    )
    for (const k of sides) {
      const horn = group(body, k * 0.43, 1.148, 0)
      line(
        horn,
        brown,
        [
          [0, 0, 0],
          [k * 0.132, 0.237, 0],
          [k * 0.587, 0.388, 0],
          [k * 0.694, 0.592, 0],
        ],
        0.122,
      )
      line(
        horn,
        brown,
        [
          [k * 0.364, 0.32, 0],
          [k * 0.39, 0.605, 0],
        ],
        0.099,
      )
      line(
        horn,
        brown,
        [
          [k * 0.171, 0.262, 0],
          [k * 0.119, 0.527, 0],
        ],
        0.092,
      )
    }
  }
}

export function citizen(s) {
  const root = group(),
    body = group(root, 0, 1.776, 0)
  egg(body, 0, 0, 0, 0.964)
  headpiece(body, s)
  const tail = scarf(body, s),
    legs = [],
    hands = []
  for (const k of sides) {
    const leg = group(body, k * 0.48, -0.91, 0)
    line(
      leg,
      boot,
      [
        [0, 0, 0.03],
        [k * 0.174, -0.214, 0],
        [k * 0.14, -0.566, 0.022],
      ],
      0.071,
    )
    ball(leg, boot, k * 0.21, -0.614, 0.026, 0.242, 0.115, 0.136).rotation.z = k * 0.074
    legs.push(leg)
    const hand = group(body, k * 0.876, -0.281, 0)
    line(
      hand,
      boot,
      [
        [0, 0, 0],
        [k * 0.281, 0.061, 0.041],
        [k * 0.578, 0.284, 0.041],
      ],
      0.064,
    )
    ball(hand, boot, k * 0.59, 0.336, 0.063, 0.167, 0.17, 0.155, 20)
    ball(hand, boot, k * 0.496, 0.394, 0.167, 0.087, 0.092, 0.099, 18)
    hands.push(hand)
    const eye = group(body, k * 0.237, 0.763, 0.6)
    if (s < 0) {
      ball(eye, white, 0, 0, 0.044, 0.222, 0.206, 0.163)
      ball(eye, black, 0.061, 0.017, 0.194, 0.067, 0.065, 0.046, 22)
      ball(eye, white, 0.076, 0.035, 0.237, 0.015, 0.015, 0.009, 12)
    } else {
      line(
        eye,
        dark,
        [
          [k * 0.135, 0.077, 0.006],
          [-k * 0.089, -0.019, 0.14],
          [k * 0.129, -0.089, 0.127],
        ],
        0.038,
      )
    }
    line(
      eye,
      dark,
      [
        [k * 0.153, 0.184, -0.088],
        [k * 0.026, 0.241, -0.079],
        [-k * 0.057, 0.306, -0.152],
      ],
      0.036,
    )
    const cheek = group(body, k * 0.522, 0.413, 0.624)
    cheek.rotation.y = k * 0.57
    cheek.rotation.x = -0.28
    ball(cheek, ['ffaaa5', 0.12], 0, 0, 0.035, 0.181, 0.093, 0.036)
    for (let j = -1; j <= 1; j++)
      ball(cheek, pink, j * 0.069, 0, 0.071, 0.02, 0.071, 0.019, 14).rotation.z = -0.39
  }
  const mouth = group(body, 0, 0.267, 0.838)
  mouth.rotation.x = -0.326
  ball(mouth, ['e67d62', 0.12], 0, 0, 0.018, 0.291, 0.389, 0.11, 36)
  ball(mouth, ['601f22', 0.13], 0, 0.004, 0.045, 0.272, 0.365, 0.109, 36)
  ball(mouth, ['ff7376', 0.23], 0, -0.196, 0.129, 0.209, 0.14, 0.049)
  const tear = sweat(body, 0.699 * s, 0.506, 0.59, s * 0.31)
  bake(root)
  function pose(t, panic, still, leap) {
    const cycle = still ? 0 : t * 6.45 + s * 1.65
    const stride = still ? 0.84 : sin(cycle)
    body.position.y = 1.736 + 0.123 * Math.abs(stride) + leap
    body.rotation.z = -s * (0.23 + 0.055 * stride + 0.15 * panic) + leap * s * 0.53
    body.rotation.y = -s * 0.246 + 0.056 * stride
    tail.rotation.z = -s * (0.54 + 0.143 * cos(cycle))
    for (let i = 0; i < 2; i++) {
      const swing = sides[i] * stride
      hands[i].rotation.z = sides[i] * (0.071 + 0.575 * swing + panic * 0.394)
      legs[i].rotation.z = sides[i] * (0.39 + 0.682 * swing)
      legs[i].rotation.x = 0.631 * swing
    }
    mouth.scale.y = 1 + 0.057 * stride + 0.1 * panic
    tear.scale.setScalar(0.74 + 0.123 * stride + 0.24 * panic)
  }
  return { root, body, pose }
}
