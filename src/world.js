import * as T from 'three'
import { santaModel } from './santa.js'
import { flatRenderer } from './flat.js'
import { citizen } from './citizens.js'
import { shadow, props, flakes, confetti } from './props.js'
import { group, sin, cos, TAU, PI, V } from './toys.js'

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v))
const rnd = () => Math.random() - 0.5
const skyEggs = [
  [0.119, 0.257, 1.17, -0.64, 0.18, 0.091],
  [0.771, 0.244, 0.613, 0.67, 0.26, 0.063],
  [0.264, 0.396, 0.342, -0.73, 0.29, 0.127],
  [0.686, 0.676, 0.423, 0.43, 0.22, 0.11],
  [0.029, 0.938, 0.973, -0.42, 0.48, 0.059],
  [0.944, 0.895, 1.834, 0.56, 0.22, 0.087],
]
const narrowEggs = [
  [0.105, 0.307, 0.631, -0.62, 0.21, 0.05],
  [0.9, 0.281, 0.531, 0.61, 0.16, 0.053],
  [0.062, 0.592, 0.292, -0.42, 0.24, 0.05],
  [0.921, 0.581, 0.273, 0.32, 0.32, 0.057],
  [0.018, 0.961, 0.663, -0.46, 0.4, 0.09],
  [0.973, 0.912, 0.771, 0.53, 0.36, 0.11],
]

export function world(canvas, context) {
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-9, 9, 5, -5, 0.1, 170)
  camera.position.z = 100
  const town = group(scene)
  const santa = santaModel(),
    cast = [citizen(-1), citizen(1)]
  const shadows = [shadow(), shadow(), shadow()]
  const { sunny, boiled, glasses, hail, smallEgg } = props()
  const snow = flakes(town),
    bits = confetti(town)
  town.add(santa.root, ...cast.map((c) => c.root), ...shadows)
  santa.head.add(glasses)
  glasses.position.set(0, 0.832, 2.057)
  const ambient = skyEggs.map(() => sunny.clone())
  town.add(...ambient)
  const landing = V()
  const tossed = [],
    debris = []
  const renderer = context
    ? new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    : flatRenderer(canvas, { santa, cast, shadows, glasses, ambient, debris, tossed })
  sunny.name = hail.name = 'sunny'
  boiled.name = smallEgg.name = 'boiled'
  let w, u, narrow
  let rocketTime = 2
  let aimX = 0,
    aimY = 0,
    x = 0,
    y = 0,
    shake = 0

  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height) return
    const ratio = width / height
    w = 10 * ratio
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / (width * height)))
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    camera.left = -w / 2
    camera.right = w / 2
    camera.updateProjectionMatrix()
    narrow = ratio <= 1
    // Keep the hat at the bottom edge of the logo. On phones the running
    // bystanders move into the foreground, clear of the throw button.
    const title = document.querySelector('h1').getBoundingClientRect()
    const titleBottom = (title.top / height) * 10 + (title.width / height) * 3.1
    u = narrow ? Math.min((7.76 - titleBottom) / 5.76, w * 0.133) : Math.min(1.047, w * 0.091)
    let baseline = narrow ? 5 - titleBottom - 5.76 * u - 0.083 : -3.37
    if (!narrow && ratio < 1.27) baseline += 0.25 * (1.27 - ratio)
    if (narrow && ratio < 0.61) baseline = Math.min(baseline, -1.82 + Math.max(0, 0.45 - ratio) * 3)
    santa.root.scale.setScalar(u)
    santa.root.position.y = baseline
    shadowAt(0, 0, baseline, 7.42 * u, 0.806 * u)
    const castScale = narrow ? Math.min(0.621, w * 0.096) : clamp((w - 7) * 0.11, 0.61, 1.041)
    const flank = narrow ? w * 0.319 : Math.min(7.3, w * 0.334)
    for (let i = 0; i < 2; i++) {
      const scale = castScale * (i ? 0.871 : 1)
      const side = i * 2 - 1,
        pos = side * flank
      const ground = narrow
        ? -3.04 + Math.max(0, 0.45 - ratio) * 1.43
        : -(ratio < 1.34 ? 3.762 : 3.756 - 0.53 * i)
      const actor = cast[i].root
      actor.position.set(pos, ground, narrow ? 5 : 0)
      actor.scale.setScalar(scale)
      shadowAt(i + 1, pos, ground, scale * 3.61, scale * 0.47)
    }
  }
  function shadowAt(index, cx, cy, width, height) {
    shadows[index].position.set(cx - width * 0.064, cy, -6)
    shadows[index].scale.set(width, height, 1)
  }
  function aim(a, b) {
    aimX = a * 2 - 1
    aimY = 1 - b * 2
  }
  function launch(a, b) {
    const obj = boiled.clone()
    town.add(obj)
    tossed.push({ obj, x: (a - 0.5) * w, y: (0.5 - b) * 10, age: 0, turn: rnd() * 6 })
  }
  function burst(n, kind, still) {
    if (still) return
    if (kind === 'rocket') rocketTime = 0
    shake = kind ? 0.141 : 0.051
    bits.burst(kind ? 85 : 13, landing.x, landing.y, u)
    const rain = kind === 'rain'
    if (kind === 'sneeze') {
      // One big fried egg flies at the lens and slides away.
      const splat = sunny.clone()
      splat.position.z = 22
      town.add(splat)
      debris.push({ obj: splat, age: 0, splat: true })
    }
    const count = rain ? 24 : kind === 'sneeze' ? 16 : kind ? 7 : n % 3 === 0 ? 3 : 1
    for (let i = 0; i < count; i++) {
      const obj = (Math.random() > 0.24 ? hail : smallEgg).clone()
      const dir = i % 2 ? 1 : -1
      const radius = (0.28 + Math.random() * 0.43) * u
      obj.scale.setScalar(radius)
      obj.position.set(
        rain ? rnd() * w : landing.x,
        rain ? 5.5 + Math.random() * 6 : landing.y,
        7 + i * 0.12,
      )
      obj.rotation.set(rnd(), rnd(), rnd() * 5)
      debris.push({
        obj,
        age: 0,
        vx: rain ? rnd() * 3 : dir * (3 + Math.random() * 7) * u,
        vy: rain ? -1 : (4 + Math.random() * 9) * u,
        twist: 5 * rnd(),
        bounced: false,
      })
      town.add(obj)
    }
    while (debris.length > 48) town.remove(debris.shift().obj)
  }
  function tick({ dt, t, still, elapsed, hit, combo, kind, age, selected, onHit }) {
    x += (aimX - x) * (1 - Math.exp(-dt * 9))
    y += (aimY - y) * (1 - Math.exp(-dt * 9))
    const party = kind === 'disco'
    rocketTime += dt
    const rocket = rocketTime < 1.196
    const dance = party ? sin(14 * age) * clamp((1.91 - age) * 3) : 0
    const takeoff = rocket ? Math.sin(PI * clamp((rocketTime - 0.052) / 1.14)) : 0
    const lift = still ? 0 : hit * 0.149 + takeoff * 4.96 + Math.abs(dance) * 0.361
    const spin = still ? 0 : rocket ? TAU * clamp((rocketTime - 0.11) / 1.066) : dance * 0.16
    santa.pose({
      time: t,
      ix: still ? 0 : x,
      iy: still ? 0 : y,
      hit,
      combo,
      lift,
      spin,
      gasp: still ? 0 : clamp(1 - elapsed / 0.17),
      still,
    })
    glasses.visible = party
    shadows[0].material.uniforms.alpha.value = 1 - takeoff * 0.8
    santa.stuck.getWorldPosition(landing)
    for (let i = 0; i < cast.length; i++) {
      const leap = still
        ? 0
        : hit * 0.241 +
          (i === selected ? hit * 1.13 : 0) +
          (kind === 'jump' ? Math.abs(sin(age * 6)) * 1.369 : 0)
      cast[i].pose(t, combo + hit, still, leap)
      shadows[i + 1].material.uniforms.alpha.value = 1 - leap * 0.43
    }
    const drift = narrow ? narrowEggs : skyEggs
    ambient.forEach((o, i) => {
      const [a, b, r, angle, tilt, freq] = drift[i]
      const pulse = sin(t * 1.9 + i)
      o.position.set(
        (a - 0.5) * w + 0.118 * u * sin(t + i) + x * r * 0.216,
        (0.5 - b) * 10 + pulse * freq + y * r * 0.146,
        i < 4 ? -4 : 6,
      )
      o.scale.setScalar(r * (narrow ? Math.min(1, w / 6) : Math.min(1, w / 16)))
      o.rotation.set(
        -0.846 - tilt * 0.26 + 0.113 * cos(t + i),
        0.25 * pulse,
        angle + 0.109 * sin(0.68 * t + i),
        'ZXY',
      )
    })
    for (let i = tossed.length - 1; i >= 0; i--) {
      const b = tossed[i]
      b.age += dt
      const f = still ? 1 : clamp(b.age / 0.276)
      const arc = sin(f * PI)
      b.obj.position.set(
        b.x * (1 - f) + landing.x * f + arc * b.turn * 0.144,
        b.y * (1 - f) + landing.y * f + arc * 1.165 * u,
        16 - 12 * f,
      )
      b.obj.scale.setScalar((0.724 - 0.247 * f) * u)
      b.obj.rotation.z = b.turn * (1 - f)
      if (f >= 1) {
        town.remove(b.obj)
        tossed.splice(i, 1)
        onHit(b.x / w + 0.5)
      }
    }
    for (let i = debris.length - 1; i >= 0; i--) {
      const b = debris[i],
        p = b.obj.position
      b.age += dt
      if (b.splat) {
        const f = clamp(b.age / 0.32)
        const fall = Math.max(0, b.age - 0.5)
        const r = (0.23 + f * f * 1.67 + 0.25 * Math.sin(f * PI)) * u
        p.set(0.85 * u * f, landing.y * (1 - f) + 0.35 * u - 28 * fall * fall, 22)
        b.obj.scale.set(r, r * (1 + fall * 0.45), r)
        b.obj.rotation.z = 2.45 * f - fall * 2
        if (p.y < -8) {
          town.remove(b.obj)
          debris.splice(i, 1)
        }
        continue
      }
      b.vy -= dt * 18
      p.x += dt * b.vx
      p.y += dt * b.vy
      b.obj.rotation.x += b.twist * dt
      b.obj.rotation.z += b.vx * 0.438 * dt
      if (!b.bounced && p.y < -3.48 && b.vy < 0) {
        b.bounced = true
        b.vy *= -0.57
        p.y = -3.48
      }
      if (p.y < -6 || Math.abs(p.x) > w / 2 + 1 || b.age > 3.1) {
        town.remove(b.obj)
        debris.splice(i, 1)
      }
    }
    bits.update(w, 10, t, dt, u)
    snow(w, 10, t, canvas.height / 10)
    shake *= Math.exp(-dt * 14)
    town.position.set(shake * sin(t * 78), shake * cos(t * 81), 0)
    renderer.render(scene, camera)
  }
  function clear() {
    for (const b of [...debris, ...tossed]) town.remove(b.obj)
    debris.length = tossed.length = 0
    bits.clear()
    shake = 0
    rocketTime = 2
  }
  resize()
  return { tick, aim, launch, burst, resize, clear }
}
