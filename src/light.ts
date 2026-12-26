// The studio: a big soft lamp upper left, a warm card on the right, a rim from behind, and a backdrop of smeared clay.
import { BackSide, BoxGeometry, Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3, type Object3D, type WebGLRenderer } from 'three'
import { G } from './clay'
export function studio(gl: WebGLRenderer) {
  const s = new Scene(), box = new BoxGeometry(), add = (c: string, k: number, p: number[], z: number[]) => { const m = new Mesh(box, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: 2 })); m.position.set(p[0], p[1], p[2]); m.scale.set(z[0], z[1], z[2]); m.lookAt(0, 0, 0); s.add(m) }
  const room = new Mesh(new SphereGeometry(20, 16, 10), new MeshBasicMaterial({ color: new Color('#8d93a6').multiplyScalar(0.55), side: BackSide })); s.add(room)
  add('#fff1dc', 9, [-7, 9, 7], [7, 5, 0.1]); add('#ffd9b8', 2.2, [10, 2, 5], [5, 8, 0.1]); add('#a9c4ff', 3.4, [4, 6, -10], [10, 4, 0.1]); add('#ffffff', 1.4, [0, 14, 0], [10, 10, 0.1]); add('#c9b49a', 0.6, [0, -9, 0], [16, 16, 0.1])
  const g = new PMREMGenerator(gl), t = g.fromScene(s, 0.03).texture; g.dispose(); return t
}
export interface Mood { top: string; mid: string; low: string; dots: string; sun: string; sunI: number; sky: string; ground: string; hemi: number; env: number; fog?: string }
export const MOODS = {
  desk: { top: '#1d2350', mid: '#2c3a78', low: '#4b5aa0', dots: '#7b5bb0', sun: '#ffd49a', sunI: 3.1, sky: '#8c9ce0', ground: '#7a4a30', hemi: 0.75, env: 0.5 },
  roof: { top: '#3b2f86', mid: '#7a55b8', low: '#f08bb0', dots: '#ffb37c', sun: '#ffe3c0', sunI: 3.3, sky: '#c6b2ff', ground: '#8a5a80', hemi: 1.0, env: 0.55 },
  planet: { top: '#0c5a78', mid: '#1b94a0', low: '#7fd6bd', dots: '#f2d06a', sun: '#fff0d0', sunI: 3.4, sky: '#a8f0ea', ground: '#3b7a80', hemi: 1.0, env: 0.55 },
  house: { top: '#e8708a', mid: '#ff9e80', low: '#ffd49a', dots: '#fff0c0', sun: '#fff0d8', sunI: 3.3, sky: '#ffd8d0', ground: '#a0607a', hemi: 1.05, env: 0.55 },
  choir: { top: '#101a4a', mid: '#1f3a86', low: '#4a6ac0', dots: '#e8c04a', sun: '#ffe0a8', sunI: 3.2, sky: '#90a8f0', ground: '#4a4070', hemi: 0.8, env: 0.5 },
  tree: { top: '#4a1030', mid: '#a82038', low: '#f0663a', dots: '#ffc04a', sun: '#ffecd0', sunI: 3.4, sky: '#ffb8a0', ground: '#803048', hemi: 1.0, env: 0.55 },
  mouth: { top: '#8c1c3a', mid: '#c8405a', low: '#f08a8a', dots: '#ffb0a0', sun: '#fff0e4', sunI: 2.6, sky: '#ffc0c0', ground: '#a03050', hemi: 1.0, env: 0.5 },
  finale: { top: '#161f5c', mid: '#34398c', low: '#7a4fa6', dots: '#ffd070', sun: '#ffdca0', sunI: 3.5, sky: '#ffd8b0', ground: '#8a5a50', hemi: 1.0, env: 0.6 },
  freeze: { top: '#143a78', mid: '#225c9c', low: '#5aa4d8', dots: '#cfeeff', sun: '#f0faff', sunI: 3.0, sky: '#d8f0ff', ground: '#88b0d0', hemi: 1.3, env: 0.8 },
} satisfies Record<string, Mood>
export type MoodName = keyof typeof MOODS
const SKY = { v: `varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`, f: /* glsl */`
varying vec3 vD; uniform sampler2D uSmear; uniform vec3 uTop, uMid, uLow, uDots; uniform float uK, uShift;
void main() { vec3 d = normalize(vD), q = d * uK + vec3(uShift, 0., 0.), w = pow(abs(d), vec3(4.)); w /= w.x + w.y + w.z;
  vec4 X = texture2D(uSmear, q.zy), Y = texture2D(uSmear, q.xz), Z = texture2D(uSmear, q.xy), r = X * w.x + Y * w.y + Z * w.z; vec2 s = (X.rg - .5) * w.x * vec2(sign(d.x), 1.) + (Y.rg - .5) * w.y + (Z.rg - .5) * w.z;
  float h = d.y + (r.a - .5) * .3, k = smoothstep(-.12, .3, h), t = smoothstep(.25, .85, h); vec3 c = mix(mix(uLow, uMid, k), uTop, t); c = mix(c, uDots, smoothstep(.86, .95, r.a) * .55); c = mix(c, c * c * 1.2, smoothstep(.2, .05, r.a) * .5);
  float l = .66 + .42 * r.b + dot(s, vec2(-.75, 1.05)) * 1.7; c *= l; c += pow(max(0., dot(s, vec2(-.5, .8))), 2.) * vec3(1.1, 1.05, .95);
  gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
}`.replace('; #include', ';\n#include') }
export class Studio {
  key = new DirectionalLight('#fff', 3); rim = new DirectionalLight('#cfe0ff', 1.1); hemi = new HemisphereLight('#fff', '#888', 1); sky: Mesh; u: Record<string, { value: unknown }>; at = new Vector3()
  now: Mood = { ...MOODS.desk }; private c = new Color(); private span = 6
  constructor(public scene: Scene, gl: WebGLRenderer, mapSize = 2048) {
    scene.environment = studio(gl); this.key.castShadow = true; const s = this.key.shadow; s.mapSize.set(mapSize, mapSize); s.bias = -0.0004; s.normalBias = 0.028; s.radius = 5; scene.add(this.key, this.key.target, this.rim, this.rim.target, this.hemi)
    this.u = { uSmear: G.uSmear, uTop: { value: new Color() }, uMid: { value: new Color() }, uLow: { value: new Color() }, uDots: { value: new Color() }, uK: { value: 1.7 }, uShift: { value: 0 } }
    this.sky = new Mesh(new SphereGeometry(1, 48, 32).rotateY(-Math.PI / 2), new ShaderMaterial({ uniforms: this.u, vertexShader: SKY.v, fragmentShader: SKY.f, side: BackSide, depthWrite: false, toneMapped: false })); this.sky.frustumCulled = false; this.sky.renderOrder = -10; scene.add(this.sky); this.cut('desk')
  }
  /** The reflections are painted by the graphics chip, so they are gone when it was. */
  relight(gl: WebGLRenderer) { this.scene.environment?.dispose(); this.scene.environment = studio(gl) }
  cut(m: MoodName) { this.toward(m, 1) }
  /** Moves towards a mood; k = 1 is there at once. */
  toward(m: MoodName, k: number) {
    const q: Mood = MOODS[m], f = (c: Color, h: string) => c.lerp(this.c.set(h), k); f(this.u.uTop.value as Color, q.top); f(this.u.uMid.value as Color, q.mid); f(this.u.uLow.value as Color, q.low); f(this.u.uDots.value as Color, q.dots); f(this.key.color, q.sun); f(this.hemi.color, q.sky); f(this.hemi.groundColor, q.ground)
    this.key.intensity += (q.sunI - this.key.intensity) * k; this.hemi.intensity += (q.hemi - this.hemi.intensity) * k; this.scene.environmentIntensity += (q.env - this.scene.environmentIntensity) * k
  }
  /** Lamp over a place; span = half the width that gets shadows. */
  aim(p: Vector3, span = this.span) { this.at.copy(p); this.key.target.position.copy(p); this.key.position.set(p.x - 5, p.y + 9, p.z + 7); this.rim.target.position.copy(p); this.rim.position.set(p.x + 4, p.y + 5, p.z - 9); if (span !== this.span || !this.key.shadow.camera.userData.set) { this.span = span; const c = this.key.shadow.camera; c.left = c.bottom = -span; c.right = c.top = span; c.near = 0.5; c.far = 12.5 + span * 2.2; c.updateProjectionMatrix(); c.userData.set = 1 } }
  group(o: Object3D) { this.scene.add(o) }
}
