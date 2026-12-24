import {
  group,
  ball,
  egg,
  loop,
  line,
  block,
  morph,
  bake,
  sweat,
  sides,
  sin,
  cos,
  PI,
  fur,
  red,
  cherry,
  boot,
  white,
  gold,
  pink,
  black,
} from './toys.js'

function mitten(parent, side) {
  const arm = group(parent, side * 1.54, 1.9, -0.1)
  // The mitten sits on a curved, raised sleeve.
  ball(arm, red, side * 0.56, 0.46, 0, 0.93, 0.62, 0.57).rotation.z = side * 0.64
  ball(arm, red, side * 0.91, 0.85, 0, 0.68, 0.57, 0.55).rotation.z = side * 0.85
  const cuff = group(arm, side * 1.11, 1, 0.49)
  cuff.rotation.z = -side * 0.61
  ball(cuff, fur, 0, 0, 0, 0.69, 0.255, 0.63)
  loop(cuff, fur, 0, 0.015, 0, 0.48, 0.42, 0.21)
  ball(cuff, red, 0, 0.565, 0, 0.485, 0.65, 0.435, 40)
  ball(cuff, red, -side * 0.454, 0.497, 0.29, 0.226, 0.394, 0.23).rotation.z = side * 0.52
  return arm
}

function hat(head) {
  const hat = group(head, -0.18, 1.24, -0.08)
  hat.rotation.z = 0.115
  ball(hat, red, 0, 0.05, 0, 1.59, 0.92, 1.32, 52)
  ball(hat, red, -0.85, 0.17, -0.04, 1.15, 0.66, 0.85, 40).rotation.z = 0.48
  morph(ball(hat, red, -1.66, -0.095, 0.04, 0.5, 0.93, 0.61, 40), (x, y, z) => [
    x * (1 + 0.25 * y),
    y,
    z,
  ]).rotation.z = -0.59
  ball(hat, fur, -2.259, -0.314, 1.89, 0.455, 0.477, 0.475, 36)
  const brim = group(hat, 0, 0, 0.01)
  brim.rotation.x = 0.08
  loop(brim, fur, 0, 0, 0, 1.58, 1.26, 0.296, 0.28)
  for (let i = 0; i < 18; i++) {
    const a = (i * PI) / 9
    ball(brim, fur, 1.55 * cos(a), 0.26 * sin(a), 1.23 * sin(a), 0.39, 0.274, 0.335, 20)
  }
  return hat
}

function beard(head) {
  // Two overlapping tiers of curls form a broad scalloped beard.
  ball(head, fur, 0, -0.69, 0.62, 1.98, 1.21, 1.046, 54)
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.304,
      c = cos(a)
    const size = 0.405 + 0.045 * c + 0.02 * cos(i * 4)
    ball(head, fur, 1.724 * sin(a), -0.1 - 1.37 * c, 0.6 + 0.56 * c, size, 0.475, size, 32)
  }
  for (const s of sides) {
    ball(head, fur, s * 1.705, 0.16, 0.51, 0.372, 0.5, 0.42)
    ball(head, fur, s * 1.679, -0.4, 1.02, 0.47, 0.402, 0.4)
    ball(head, fur, s * 1.424, -0.783, 1.16, 0.52, 0.52, 0.399)
    ball(head, fur, s * 1.03, -1.08, 1.253, 0.44, 0.49, 0.36)
    const moustache = ball(head, fur, s * 0.666, -0.015, 1.61, 0.643, 0.204, 0.275, 40)
    morph(moustache, (a, b, c) => [
      a,
      b * (1 - 0.34 * s * a) - 0.79 * sin(s * a * 2.23),
      c * (1 - 0.4 * s * a),
    ])
    moustache.rotation.z = -s * 0.216
  }
  ball(head, fur, 0, -1.537, 1.29, 0.457, 0.4, 0.356)
}

function shockMarks(head, s) {
  const marks = group(head, 2.29 * s, 0.813, 1.12)
  for (let i = 0; i < 3; i++) {
    const length = [0.32, 0.635, 0.53][i]
    const a = 0.12 + 0.48 * i
    const spark = block(
      marks,
      ['ffde08', 0.48],
      s * cos(a) * (0.31 + length / 2),
      sin(a) * (0.31 + length / 2),
      0,
      length,
      0.206,
      0.09,
      0.032,
    )
    morph(spark, (x, y, z) => [x, y * (1 + ((s * x) / length) * 0.85), z])
    spark.rotation.z = s * a
  }
  return marks
}

export function santaModel() {
  const root = group(),
    doll = group(root)
  const body = group(doll)
  const arms = [],
    eyes = [],
    legs = [],
    brows = [],
    marks = [],
    drops = []
  for (const s of sides) {
    const leg = group(doll, s * 1.36, 0.65, 0)
    ball(leg, red, s * 0.31, -0.037, 0, 0.46, 0.44, 0.446)
    ball(leg, boot, s * 0.644, -0.219, 0.27, 0.55, 0.431, 0.53).rotation.z = -s * 0.32
    ball(leg, boot, s * 0.822, -0.34, 0.43, 0.553, 0.365, 0.54).rotation.z = -s * 0.22
    ball(leg, ['2e1922', 0.16], s * 0.79, -0.536, 0.37, 0.6, 0.164, 0.58)
    legs.push(leg)
    arms.push(mitten(body, s))
  }
  const coat = ball(body, red, 0, 1.922, 0, 2.25, 1.45, 1.48, 64)
  morph(coat, (x, y, z) => [x * (1 - 0.204 * y), y, z * (1 - 0.16 * y)])
  ball(body, fur, 0, 1.008, 0, 2.258, 0.638, 1.435, 52)
  loop(body, fur, 0, 1.031, 0, 2.087, 1.308, 0.285, -0.272)
  const belt = ball(body, ['3d2630', 0.18], 0, 1.386, 0.01, 2.317, 0.454, 1.53, 64)
  morph(belt, (x, y, z) => [x, Math.sign(y) * Math.pow(Math.abs(y), 0.35) * 0.745 - 0.85 * z, z])
  block(body, gold, 0, 1.04, 1.547, 1.03, 0.724, 0.204, 0.121)
  block(body, boot, 0, 1.04, 1.655, 0.68, 0.387, 0.052, 0.048)

  const head = group(doll, 0, 3.522, 0.42)
  ball(head, ['ffc098', 0.17], 0, 0.345, 0.15, 1.825, 1.535, 1.37, 64)
  const cap = hat(head)
  beard(head)
  for (const s of sides) {
    const eye = group(head, s * 0.638, 0.818, 1.34)
    ball(eye, white, 0, 0, 0, 0.612, 0.57, 0.49, 48)
    const pupil = group(eye, -s * 0.242, -0.11, 0.41)
    ball(pupil, black, 0, 0, 0, 0.086, 0.091, 0.064, 26)
    ball(pupil, white, 0.025, 0.031, 0.053, 0.018, 0.018, 0.018, 12)
    eyes.push({ eye, pupil, s })
    const brow = group(head, s * 0.462, 1.39, 1.634)
    line(
      brow,
      fur,
      [
        [-0.235, 0.01, 0],
        [0, 0.082, 0.026],
        [0.225, 0.052, 0],
      ],
      0.115,
    )
    brows.push(brow)
    ball(head, pink, s * 1.43, 0.222, 1.117, 0.344, 0.235, 0.142).rotation.z = s * 0.18
    for (let j = -1; j < 2; j++)
      ball(
        head,
        ['e95362', 0.21],
        s * 1.42 + 0.09 * j,
        0.218 + 0.024 * j * s,
        1.26,
        0.021,
        0.073,
        0.029,
        14,
      ).rotation.z = s * 0.58
    drops.push(sweat(head, s * 1.66, 0.055, 1.73, s * 0.54))
    drops.push(sweat(head, s * 1.88, 1.01, 1.79, s * 0.89))
    marks.push(shockMarks(head, s))
  }
  const lips = group(head, 0, -0.585, 1.69)
  function warp(a, b, c) {
    return [a * (1 - 0.145 * b), b < -0.52 ? -0.52 + (b + 0.52) * 0.69 : b, c]
  }
  morph(ball(lips, ['ff786a', 0.35], 0, -0.04, 0.008, 0.791, 1.021, 0.212, 56), warp)
  morph(ball(lips, ['401011', 0.12], 0, -0.04, 0.13, 0.655, 0.918, 0.142, 56), warp)
  ball(lips, ['ff6676', 0.22], 0, -0.713, 0.273, 0.483, 0.103, 0.094)
  const stuck = group(lips, 0, -0.187, 0.24)
  egg(stuck, 0, 0, 0, 0.455)
  ball(head, ['ff8880', 0.69], 0, 0.427, 1.897, 0.404, 0.307, 0.328, 46)
  bake(root)

  function pose({ time: t, ix, iy, hit, combo, lift, spin, gasp, still }) {
    const breathe = still ? 0 : sin(3.41 * t)
    const panic = still ? 0 : 0.55 + 0.45 * sin(6 * t) + combo
    const flutter = sin(29 * t)
    // Spin around the belly instead of swinging around the boots.
    doll.position.set(2.74 * sin(spin), lift + 2.74 * (1 - cos(spin)), 0)
    doll.rotation.z = spin
    doll.scale.set(1 + 0.102 * hit + 0.035 * combo, 1 - 0.081 * hit + 0.01 * breathe, 1)
    head.rotation.z = 0.054 + 0.032 * breathe + hit * 0.137 * flutter
    head.rotation.y = ix * 0.145 + 0.044 * panic * sin(6 * t)
    head.rotation.x = -iy * 0.083 - hit * 0.092
    head.position.y = 3.52 + breathe * 0.043 + hit * 0.086
    cap.rotation.z = 0.113 + 0.018 * breathe + 0.093 * hit
    for (let i = 0; i < 2; i++) {
      const { eye, pupil, s } = eyes[i]
      const blink = !still && t % 5.36 > 5.214 && hit < 0.01 ? sin((((t % 5.36) - 5.214) * PI) / 0.146) : 0
      const pop = 1 + hit * 0.14 + combo * 0.041
      eye.scale.set(pop, pop * (1 - 0.94 * blink), pop)
      pupil.position.x = -s * 0.221 + ix * 0.161 + panic * 0.027 * sin(20 * t + i)
      pupil.position.y = -0.139 + iy * 0.14 + hit * 0.114
      pupil.position.z =
        0.49 *
          Math.sqrt(Math.max(0.02, 1 - (pupil.position.x / 0.612) ** 2 - (pupil.position.y / 0.57) ** 2)) +
        0.006
      brows[i].rotation.z = s * (0.26 + 0.103 * breathe + 0.13 * hit)
      brows[i].position.y = 1.39 + hit * 0.143 + panic * 0.023 * cos(9 * t + i)
      arms[i].rotation.z = s * (0.077 * panic * flutter + 0.14 * cos(i * PI + t * 4) * panic + 0.21 * hit)
      legs[i].rotation.z = s * (0.05 * breathe + 0.18 * hit + 0.11 * lift)
      marks[i].scale.setScalar(1 + 0.06 * panic * cos(10 * t) + hit * 0.27)
    }
    drops.forEach((d, i) => {
      const pulse = panic * 0.081 * sin(t * 9.3 + i * 2)
      d.scale.setScalar(0.94 + pulse + hit * 0.395)
      d.position.y = (i % 2 ? 0.96 : 0.049) + pulse
    })
    lips.scale.set(1 + hit * 0.09 + gasp * 0.136, 1 + hit * 0.058, 1)
    stuck.scale.setScalar((1 + 0.08 * breathe + 0.072 * hit) * (1 - gasp * 0.946))
    stuck.rotation.z = 0.1 * panic * sin(t * 8)
  }
  return { root, doll, pose, stuck, head }
}
