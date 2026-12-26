// The clay: one material for everything. Colour and creases come with the lumps; thumbprints or smeared strokes are pressed into the light.
import { BufferAttribute, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshDepthMaterial, MeshStandardMaterial, RepeatWrapping, RGBADepthPacking, Vector3, Vector4, type BufferGeometry, type Material, type Texture, type WebGLRenderer } from 'three'
import { grab } from './util'
export const url = (p: string) => new URL(p, document.baseURI).href
export const G = { uPrints: { value: null as Texture | null }, uSmear: { value: null as Texture | null }, uTime: { value: 0 }, uIce: { value: 0 }, uIceAt: { value: new Vector3() } }

/** Grey height map → slope (rg), height (b), spare (a). */
async function relief(file: string, double: boolean, gain: number, gl: WebGLRenderer) {
  const im = await createImageBitmap(await (await grab(url(file))).blob()), N = im.height, c = document.createElement('canvas'); c.width = im.width; c.height = N; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0); im.close()
  const d = x.getImageData(0, 0, c.width, N).data, W = c.width * 4, o = new Uint8Array(N * N * 4), m = N - 1; c.width = c.height = 1
  for (let j = 0; j < N; j++) { const r = j * W, up = ((j - 1) & m) * W, dn = ((j + 1) & m) * W; for (let i = 0; i < N; i++) { const l = ((i - 1) & m) * 4, q = ((i + 1) & m) * 4, k = (j * N + i) * 4; o[k] = Math.max(0, Math.min(255, 127.5 + (d[r + q] - d[r + l]) * gain)); o[k + 1] = Math.max(0, Math.min(255, 127.5 + (d[dn + i * 4] - d[up + i * 4]) * gain)); o[k + 2] = d[r + i * 4]; o[k + 3] = double ? d[r + (i + N) * 4] : 255 } }
  const t = new DataTexture(o, N, N); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.needsUpdate = true; gl.initTexture(t); return t
}
export async function loadClay(gl: WebGLRenderer) { const [a, b] = await Promise.all([relief('t/prints.webp', false, 1.5, gl), relief('t/smear.webp', true, 1.5, gl)]); G.uPrints.value = a; G.uSmear.value = b }

export interface Bulge { /** centre (world) and radius */ at: { value: Vector4 }; /** height */ up: { value: number } }
export const bulge = (): Bulge => ({ at: { value: new Vector4(0, 0, 0, 1) }, up: { value: 0 } })
export interface ClayOpts {
  color?: string | number | Color; rough?: number; /** thumbs per unit */ dens?: number; /** how deep the prints are */ deep?: number; smear?: boolean; /** strokes take these colours too */ mix?: [string, string]; seed?: number; glow?: string; glowI?: number
  bulges?: Bulge[]; /** extra vertex code: may change vec3 P (own space) and N; head = its declarations, dye = may change vTint */ bend?: string; head?: string; dye?: string; uniforms?: Record<string, { value: unknown }>; side?: 0 | 1 | 2; alpha?: number; /** object scale */ s?: number; wax?: number; noIce?: boolean; flat?: boolean
}
const VERT_HEAD = /* glsl */`
attribute vec4 tint; varying vec3 vP, vON, vTint; varying float vAO; varying vec3 vWP; uniform float uS, uSeed; uniform float uTime;
#ifdef USE_INSTANCING
flat varying mat3 vIM;
#endif
#ifdef BULGES
uniform vec4 uBulge[BULGES]; uniform float uUp[BULGES];
#endif
`
const place = (bend: string) => /* glsl */`
vec3 P = transformed; vec3 N = normal; ${bend}
transformed = P;
`
const BUL = /* glsl */`
#ifdef BULGES
{ vec4 wq = modelMatrix * vec4(transformed, 1.); vec3 wn = normalize(mat3(modelMatrix) * objectNormal), push = vec3(0.), slope = vec3(0.);
  for (int i = 0; i < BULGES; i++) { vec3 d = wq.xyz - uBulge[i].xyz; float r = uBulge[i].w, g = exp(-dot(d, d) / (r * r)); push += wn * uUp[i] * g; slope += d * (2. * uUp[i] * g / (r * r)); }
  wq.xyz += push; transformed = (inverse(modelMatrix) * wq).xyz; vNormal = normalize(mat3(viewMatrix) * normalize(wn + slope - wn * dot(slope, wn))); }
#endif
`
const FRAG_HEAD = /* glsl */`
varying vec3 vP, vON, vTint; varying float vAO; varying vec3 vWP; uniform sampler2D uPrints, uSmear; uniform float uDeep, uWax, uIce, uCold; uniform vec3 uIceAt; uniform highp mat3 normalMatrix;
#ifdef USE_INSTANCING
flat varying mat3 vIM;
#endif
#ifdef SMEAR
uniform vec3 uMixA, uMixB;
#endif
vec4 relief(sampler2D t, vec3 p, vec3 w, out vec3 g) { vec4 X = texture2D(t, p.zy), Y = texture2D(t, p.xz), Z = texture2D(t, p.xy); vec2 a = X.rg - .5, b = Y.rg - .5, c = Z.rg - .5; g = w.x * vec3(0., a.y, a.x) + w.y * vec3(b.x, 0., b.y) + w.z * vec3(c.x, c.y, 0.); return X * w.x + Y * w.y + Z * w.z; }
float iceN(vec3 p) { return texture2D(uPrints, p.xy * .7 + p.z * .31).b; }
`
export function clay(o: ClayOpts = {}): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ color: o.color ?? '#ffffff', roughness: o.rough ?? 0.56, metalness: 0, side: o.side ?? 0, transparent: (o.alpha ?? 1) < 1, opacity: o.alpha ?? 1 })
  if (o.glow) { m.emissive.set(o.glow); m.emissiveIntensity = o.glowI ?? 1 }
  const u: Record<string, { value: unknown }> = { ...G, uS: { value: (o.s ?? 1) * (o.dens ?? 0.62) }, uSeed: { value: o.seed ?? 0 }, uDeep: { value: o.deep ?? (o.smear ? 2.1 : 1.15) }, uWax: { value: o.wax ?? 1 }, uCold: { value: 1 }, ...o.uniforms }
  if (o.smear) { u.uMixA = { value: new Color(o.mix?.[0] ?? '#ffffff') }; u.uMixB = { value: new Color(o.mix?.[1] ?? '#ffffff') } }
  if (o.bulges) { u.uBulge = { value: o.bulges.map((b) => b.at.value) }; u.uUp = { get value() { return o.bulges!.map((b) => b.up.value) } } as { value: unknown } }
  m.defines = { ...m.defines, ...(o.smear ? { SMEAR: 1 } : {}), ...(o.bulges ? { BULGES: o.bulges.length } : {}), ...(o.noIce ? {} : { ICE: 1 }) }
  m.userData.u = u; const bend = o.bend ?? '', head = o.head ?? ''; m.userData.bend = bend; m.userData.head = head
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VERT_HEAD + head)
      .replace('#include <beginnormal_vertex>', `vec3 transformed = position; ${place(bend).replace(/transformed = P;\s*$/, 'transformed = P; vec3 objectNormal = N;')}\nvP = position * uS + uSeed; vON = objectNormal; vTint = mix(tint.rgb / 12.92, pow((tint.rgb + .055) / 1.055, vec3(2.4)), step(.04045, tint.rgb)); vAO = tint.a; ${o.dye ?? ''}\n#ifdef USE_INSTANCING\nvIM = mat3(instanceMatrix); vP += instanceMatrix[3].xyz * 1.7;\n#endif\n`)
      .replace('#include <begin_vertex>', BUL + '\n').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvWP = (modelMatrix * q).xyz; }')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + FRAG_HEAD)
      .replace('#include <color_fragment>', /* glsl */`
        vec3 on = normalize(vON), tw = pow(abs(on), vec3(5.)); tw /= tw.x + tw.y + tw.z; vec3 gr;
        #ifdef SMEAR
        vec4 re = relief(uSmear, vP, tw, gr); diffuseColor.rgb *= vTint; diffuseColor.rgb = mix(diffuseColor.rgb, uMixA * vTint, smoothstep(.55, .75, re.a)); diffuseColor.rgb = mix(diffuseColor.rgb, uMixB * vTint, smoothstep(.36, .16, re.a)); diffuseColor.rgb *= .62 + .5 * re.b; float cav = smoothstep(.0, .42, re.b);
        #else
        vec4 re = relief(uPrints, vP, tw, gr); 
        #ifdef USE_COLOR
        diffuseColor *= vColor;
        #endif
        diffuseColor.rgb *= vTint * (.86 + .24 * re.b); float cav = smoothstep(.1, .62, re.b);
        #endif
        float occ = vAO * mix(.72, 1., cav); diffuseColor.rgb *= mix(vec3(1.), pow(max(diffuseColor.rgb, vec3(.03)), vec3(.42)), (1. - vAO) * .8);
        float ice = 0.;
        #ifdef ICE
        if (uIce > 0.) { float e = iceN(vWP); ice = smoothstep(0., 1., clamp((uIce - distance(vWP, uIceAt) - (e - .5) * 2.4) * 1.1, 0., 1.)) * uCold; float fr = texture2D(uPrints, vP.xy * 2.3 + vP.z).b; float l = sqrt(dot(diffuseColor.rgb, vec3(.3, .6, .1))); vec3 fz = l < .5 ? mix(vec3(.03, .13, .36), vec3(.2, .55, .85), l * 2.) : mix(vec3(.2, .55, .85), vec3(.93, 1., 1.), l * 2. - 1.); fz = mix(fz, vec3(.88, .96, 1.), smoothstep(.5, .8, fr + on.y * .3) * .55); diffuseColor.rgb = mix(diffuseColor.rgb, mix(fz, diffuseColor.rgb, .2), ice); }
        #endif`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness + (.5 - re.b) * .22, .12, 1.); roughnessFactor = mix(roughnessFactor, .2, ice * .85);')
      .replace('#include <normal_fragment_maps>', /* glsl */`
        { vec3 g = gr - on * dot(gr, on);
        #ifdef USE_INSTANCING
        g = vIM * g / dot(vIM[0], vIM[0]) * length(vIM[0]);
        #endif
        normal = normalize(normal - normalize(normalMatrix[0]) * 0. - normalMatrix * g * uDeep * faceDirection / max(1e-4, length(normalMatrix[0]))); }`)
      .replace('#include <aomap_fragment>', /* glsl */`
        reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occ * occ; reflectedLight.directDiffuse *= mix(.55, 1., occ); reflectedLight.directSpecular *= occ * uWax;
        // a little light goes through: shadows in clay stay warm
        reflectedLight.indirectDiffuse += diffuseColor.rgb * diffuseColor.rgb * .1 * occ; totalEmissiveRadiance *= mix(1., .5, ice);`)
  }
  m.customProgramCacheKey = () => 'clay' + bend + (o.dye ?? '') + (o.uniforms ? Object.keys(o.uniforms).join() : ''); return m
}
/** The same bends for the shadow. */
export function shade(m: Material) {
  const u = m.userData.u as Record<string, { value: unknown }>, d = new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), o = m as MeshStandardMaterial, bend = m.userData.bend as string | undefined, head = (m.userData.head as string | undefined) ?? ''; d.defines = { ...(o.defines?.BULGES ? { BULGES: o.defines.BULGES } : {}) }
  d.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\n#ifdef BULGES\nuniform vec4 uBulge[BULGES]; uniform float uUp[BULGES];\n#endif\n' + head).replace('#include <begin_vertex>', `#include <begin_vertex>\n${place(bend ?? '')}\nvec3 objectNormal = normal; vec3 vNormal;\n` + BUL) }
  d.customProgramCacheKey = () => 'shade' + (bend ?? ''); return d
}
/** Gives a plain shape its clay colour. */
export function tinted<T extends BufferGeometry>(g: T, color = '#ffffff', ao = 1) { const n = g.attributes.position.count, a = new Uint8Array(n * 4), c = parseInt(color.slice(1), 16); for (let i = 0; i < n; i++) { a[i * 4] = c >> 16; a[i * 4 + 1] = (c >> 8) & 255; a[i * 4 + 2] = c & 255; a[i * 4 + 3] = ao * 255 } g.setAttribute('tint', new BufferAttribute(a, 4, true)); return g }
