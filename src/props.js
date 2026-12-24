import * as T from 'three'
import { group, ball, bake, egg, morph, line, block, boot, cos, sin, TAU } from './toys.js'

function sunnySide(detail = 48) {
  const root = group()
  morph(ball(root, ['fff4e6', 0.31], 0, 0, 0, 1.02, 0.914, 0.166, detail), (x, y, z) => {
    const a = Math.atan2(y, x)
    const r =
      1 +
      Math.min(1, x * x + y * y) * (0.07 * sin(a * 6 + 0.8) + 0.046 * cos(4 * a + 0.5) + 0.023 * cos(9 * a))
    return [x * r, y * r, Math.sign(z) * Math.pow(Math.abs(z), 0.68)]
  })
  ball(root, ['ffad00', 0.91], -0.063, 0.037, 0.109, 0.489, 0.457, 0.351, detail)
  return bake(root)
}

function shades() {
  const glasses = group()
  for (const s of [-1, 1]) {
    block(glasses, boot, s * 0.65, 0, 0, 1.212, 0.779, 0.25, 0.18)
    block(glasses, ['20152f', 0.54], s * 0.65, 0.027, 0.114, 1.065, 0.623, 0.132, 0.094)
    for (const x of [-0.19, -0.017])
      block(glasses, ['8db7e2', 0.5], s * 0.65 + x, 0.063, 0.191, 0.084, 0.425, 0.01, 0.01).rotation.z =
        -0.49
  }
  line(
    glasses,
    boot,
    [
      [-0.113, 0.158, 0],
      [0, 0.179, 0],
      [0.113, 0.158, 0],
    ],
    0.08,
  )
  return bake(glasses)
}

// A soft oval contact patch below each figure keeps the feet in the snow.
export function shadow() {
  return new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { alpha: { value: 1 } },
      vertexShader: `varying vec2 v;
    void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;
    uniform float alpha;
    void main(){
      float r=dot(v,v);
      float soft=(1.-smoothstep(0.,1.,r))*.26;
      float contact=(1.-smoothstep(.28,.57,r))*.29;
      gl_FragColor=vec4(.19,.20,.55,(soft+contact)*alpha);
    }`,
    }),
  )
}

export function props() {
  const sunny = sunnySide()
  const boiled = group()
  egg(boiled, 0, 0, 0, 1)
  bake(boiled)
  const smallEgg = group()
  egg(smallEgg, 0, 0, 0, 1, undefined, 18)
  return { sunny, boiled, glasses: shades(), hail: sunnySide(24), smallEgg: bake(smallEgg) }
}

export function flakes(parent) {
  const geometry = new T.BufferGeometry()
  const count = 186,
    positions = new Float32Array(count * 3)
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  let seed = 659
  const rand = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296
  const data = Array.from({ length: count }, () => [rand(), rand(), rand()])
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { size: { value: 1 } },
    vertexShader: `uniform float size;
      varying float opacity;
      void main(){
        opacity=.38+.58*fract(position.z*13.7);
        gl_PointSize=size*(.26+opacity*opacity);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying float opacity;
      void main(){ gl_FragColor=vec4(1.,1.,1.,opacity*(1.-smoothstep(.12,.49,length(gl_PointCoord-.5)))); }`,
  })
  const snow = new T.Points(geometry, material)
  snow.frustumCulled = false
  parent.add(snow)
  return (w, h, t, dpr) => {
    material.uniforms.size.value = Math.min(w * 0.014, h * 0.013) * dpr
    for (let i = 0; i < count; i++) {
      const [x, y, z] = data[i]
      positions[i * 3] = (((x + 0.021 * sin(t + z * TAU) + 2) % 1) - 0.5) * w
      positions[i * 3 + 1] = (0.51 - ((y + t * (0.032 + z * 0.036)) % 1)) * h
      positions[i * 3 + 2] = (i < 12 ? 4 : -3) * h + z * 10
    }
    geometry.attributes.position.needsUpdate = true
  }
}

export function confetti(parent) {
  const count = 208,
    obj = new T.Object3D()
  const bits = new T.InstancedMesh(
    new T.PlaneGeometry(1, 0.48),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    count,
  )
  const colors = [0xff3047, 0xffcf0a, 0x1fb66c, 0xff4694, 0x36bafa, 0xff822b]
  for (let i = 0; i < count; i++) bits.setColorAt(i, new T.Color(colors[i % colors.length]))
  bits.frustumCulled = false
  parent.add(bits)
  const active = []
  const idle = Array.from({ length: 19 }, (_, i) => ({
    x: (i * 0.618 + 0.267) % 1,
    y: (i * 0.389 + 0.31) % 1,
  }))
  function burst(n, x, y, s) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU,
        speed = (1 + Math.random() * 8) * s
      active.push({ x, y, vx: cos(a) * speed, vy: sin(a) * speed + s * 4, age: 0, rot: Math.random() * 6 })
    }
    if (active.length > count - idle.length) active.splice(0, active.length - count + idle.length)
  }
  function update(w, h, t, dt, s) {
    let cursor = 0
    function put(x, y, z, a, r) {
      obj.position.set(x, y, z)
      obj.rotation.set(a, a * 1.19, a * 0.827)
      obj.scale.setScalar(r)
      obj.updateMatrix()
      bits.setMatrixAt(cursor++, obj.matrix)
    }
    idle.forEach(({ x, y }, i) => {
      const a = t * 0.842 + i * 0.65
      const bx = x - 0.48 + 0.034 * cos(a)
      const by = (y + t * 0.068) % 1
      // Keep the opening wordmark legible as the confetti drifts by.
      if (by < 0.34 && Math.abs(bx) < Math.min(0.46, 3.82 / w)) return
      put(w * bx, (0.5 - by) * h, -1.6 * h, a, 0.31 * s)
    })
    for (let i = active.length - 1; i >= 0; i--) {
      const b = active[i]
      b.age += dt
      b.vy -= dt * 14 * s
      b.y += b.vy * dt
      b.x += b.vx * dt
      if (b.age > 2.2 || b.y < -h * 0.55) {
        active.splice(i, 1)
        continue
      }
      put(b.x, b.y, 4.2 * h + 4 * i, b.rot + b.age * 10, 0.21 * s)
    }
    bits.count = cursor
    bits.instanceMatrix.needsUpdate = true
  }
  return {
    update,
    burst,
    clear() {
      active.length = 0
    },
  }
}
