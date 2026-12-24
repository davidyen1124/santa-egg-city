import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const TAU = Math.PI * 2
export const sides = [-1, 1]
export const { sin, cos, PI } = Math
export const V = (x, y, z) => new T.Vector3(x, y, z)

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent?.add(g)
  return g
}

// Paint the toys in display space. Use a large cool fill from the sky, a warm
// bounce from below and a pair of studio reflections on the hard surfaces.
const vinyl = new T.ShaderMaterial({
  vertexShader: `
    attribute vec3 pigment;
    attribute vec2 finish;
    varying vec3 n, paint, pos;
    varying vec2 surface;
    void main(){
      n=normalMatrix*normal;
      pos=position;
      paint=pigment;
      surface=finish;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    varying vec3 n, paint, pos;
    varying vec2 surface;
    float shine(vec3 N,vec3 L,float power){
      return pow(max(0.,dot(N,normalize(L))),power);
    }
    float grain(vec3 p) {
      p=fract(p*vec3(.1031,.1030,.0973));
      p+=dot(p,p.zyx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    void main(){
      vec3 N=normalize(n);
      float fluff=1.-smoothstep(.01,.12,surface.x);
      float ao=surface.y;
      float g=grain(floor(pos*185.))-.5;
      float d=dot(N,normalize(vec3(.48,.86,.58)));
      float light=smoothstep(-.50,1.19,d);
      vec3 color=paint*mix(vec3(.74,.59,.57),vec3(1.036,1.025,1.061),light);
      float edge=pow(1.-clamp(N.z,0.,1.),3.);
      float sky=shine(N,vec3(-.95,.47,.05),6.);
      color+=sky*vec3(.13,.2,.34)+vec3(.09,.067,.07)*pow(max(0.,-N.y),4.);
      color+=vec3(.18,.14,.18)*edge*(.5+.5*N.y);
      float spec=shine(N,vec3(.38,.60,1.),100.)*.84+
        shine(N,vec3(.12,.71,1.),330.)*.68+
        shine(N,vec3(-.92,.6,.6),80.)*.52+
        shine(N,vec3(.89,.58,.17),38.)*.84;
      color+=surface.x*(spec+shine(N,vec3(-.30,.7,1.),10.)*.066);
      color+=fluff*(g*.046 + .058*pow(max(N.y,0.),3.) + edge*(.14+g*.12));
      color+=edge*.055 + vec3(.014,.016,.035)*N.y;
      color*=mix(vec3(1.),vec3(.45,.21,.17),ao);
      gl_FragColor=vec4(color,1.);
    }`,
})

export const fur = ['fff4ea', 0],
  red = ['ed0b22', 0],
  cherry = ['e1192d', 0.44]
export const boot = ['38212a', 0.8],
  dark = ['321821', 0.17],
  black = ['1d0d14', 0.8]
export const white = ['fff9f5', 0.86],
  gold = ['ffb40f', 0.97],
  pink = ['ff807f', 0.31]
export const blue = ['41c6fc', 1.25],
  green = ['188356', 0],
  brown = ['985030', 0.13]
export const shell = ['fff5e8', 0.6]

function part(owner, geo, paint, x, y, z) {
  const m = new T.Mesh(geo, vinyl)
  m.position.set(x, y, z)
  m.userData.paint = paint
  owner.add(m)
  return m
}
export function ball(owner, paint, x, y, z, w, h = w, d = w, detail = 28) {
  const b = part(owner, new T.SphereGeometry(1, detail, Math.floor(detail * 0.7)), paint, x, y, z)
  b.scale.set(w, h, d)
  // Round components also serve as proxy volumes for soft contact shadows.
  b.userData.occludes = true
  return b
}
export function morph(m, fn) {
  const p = m.geometry.attributes.position
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(p.getX(i), p.getY(i), p.getZ(i)))
  m.geometry.computeVertexNormals()
  return m
}
export function egg(owner, x, y, z, r, paint = shell, detail = 44) {
  return morph(ball(owner, paint, x, y, z, r, r * 1.3, r, detail), (a, b, c) => [
    a * (1 - 0.145 * b),
    b,
    c * (1 - 0.145 * b),
  ])
}
export function block(owner, paint, x, y, z, w, h, d, radius = 0.08) {
  return part(owner, new RoundedBoxGeometry(w, h, d, 3, radius), paint, x, y, z)
}
export function line(owner, paint, points, radius, closed = false, caps = true) {
  const path = new T.CatmullRomCurve3(
    points.map((p) => V(...p)),
    closed,
  )
  const tube = part(
    owner,
    new T.TubeGeometry(path, Math.max(12, points.length * 5), radius, 12, closed),
    paint,
    0,
    0,
    0,
  )
  if (!closed && caps) {
    for (const p of [points[0], points.at(-1)]) ball(owner, paint, ...p, radius, radius, radius, 14)
  }
  return tube
}
export function loop(owner, paint, x, y, z, a, b, r, tilt = 0) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const t = (i * TAU) / 24
    return [x + a * cos(t), y + tilt * sin(t), z + b * sin(t)]
  })
  return line(owner, paint, pts, r, true)
}

// Bake local contact occlusion once in the rest pose. Merge the components of
// each rigid part into one buffer, retaining the joints for live animation.
export function bake(root) {
  root.updateMatrixWorld(true)
  const sources = [],
    joints = []
  root.traverse((m) => {
    if (m.isGroup) joints.push(m)
    if (!m.userData.occludes) return
    const c = m.getWorldPosition(V()),
      s = m.getWorldScale(V())
    if (Math.min(s.x, s.y, s.z) < 0.13) return
    sources.push({ m, c, r: Math.cbrt(s.x * s.y * s.z) * 0.91 })
  })
  const p = V(),
    n = V(),
    normalMatrix = new T.Matrix3()
  for (const joint of joints) {
    const parts = joint.children.filter((m) => m.isMesh && m.userData.paint)
    if (!parts.length) continue
    const pieces = parts.map((m) => {
      const geo = m.geometry
      geo.deleteAttribute('uv')
      const { position, normal } = geo.attributes
      const rgb = new T.Color('#' + m.userData.paint[0]).convertLinearToSRGB()
      const pigment = new Float32Array(position.count * 3)
      const finish = new Float32Array(position.count * 2)
      normalMatrix.getNormalMatrix(m.matrixWorld)
      geo.computeBoundingSphere()
      const { center, radius } = geo.boundingSphere.clone().applyMatrix4(m.matrixWorld)
      const near = sources.filter((s) => s.m !== m && center.distanceTo(s.c) < radius + s.r * 3.3)
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld)
        n.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix)
        let shadow = 0
        for (const s of near) {
          const x = s.c.x - p.x,
            y = s.c.y - p.y,
            z = s.c.z - p.z
          const dist2 = x * x + y * y + z * z,
            r2 = s.r * s.r
          if (dist2 > 10.89 * r2) continue
          const facing = (x * n.x + y * n.y + z * n.z) / Math.sqrt(0.0001 + dist2)
          shadow += Math.max(0, facing + 0.36) * Math.max(0, Math.min(1, r2 / (0.0001 + dist2)) - 0.092)
        }
        rgb.toArray(pigment, 3 * i)
        finish[2 * i] = m.userData.paint[1]
        finish[2 * i + 1] = Math.min(0.89, 1 - Math.exp(-shadow * 0.83))
      }
      geo.setAttribute('pigment', new T.BufferAttribute(pigment, 3))
      geo.setAttribute('finish', new T.BufferAttribute(finish, 2))
      geo.applyMatrix4(m.matrix)
      if (!geo.index) geo.setIndex(Array.from({ length: position.count }, (_, i) => i))
      return geo
    })
    joint.remove(...parts)
    const merged = new T.Mesh(pieces.length === 1 ? pieces[0] : mergeGeometries(pieces), vinyl)
    joint.add(merged)
  }
  return root
}

export function sweat(parent, x, y, z, lean = 0) {
  const drop = group(parent, x, y, z)
  morph(ball(drop, blue, 0, 0, 0, 0.126, 0.22, 0.12), (a, b, c) => [
    a * (1 - b * 0.66) * 0.89,
    b + 0.23 * b * b,
    c * (1 - b * 0.62),
  ])
  drop.rotation.z = lean
  return drop
}
