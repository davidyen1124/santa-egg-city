// Soft shadows ask the graphics chip to compare depths. Some (the iPhone simulator's for one) answer "in the shade" to everything, and the whole
// film goes dark. So it is asked once, before the first picture, and if it gets that wrong the comparing is done by hand.
import { BasicShadowMap, BoxGeometry, DirectionalLight, Mesh, MeshLambertMaterial, OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, ShaderChunk, WebGLRenderTarget, type WebGLRenderer } from 'three'
/** Half a floor under a board: that half has to be dark, and the other half must not be. */
function right(gl: WebGLRenderer) {
  const s = new Scene(), m = new MeshLambertMaterial(), floor = new Mesh(new PlaneGeometry(4, 4).rotateX(-Math.PI / 2), m), board = new Mesh(new BoxGeometry(2, 0.2, 4), m), l = new DirectionalLight('#fff', 3), cam = new OrthographicCamera(-2, 2, 2, -2, 0.1, 10), rt = new WebGLRenderTarget(8, 8), px = new Uint8Array(4), was = [gl.toneMapping, gl.getRenderTarget()] as const
  floor.receiveShadow = floor.castShadow = board.castShadow = true; board.position.set(-1, 1, 0); board.material = new MeshLambertMaterial({ colorWrite: false, depthWrite: false }); l.castShadow = true; l.shadow.mapSize.set(64, 64); l.shadow.bias = -0.01; l.shadow.camera.far = 10; l.position.set(0, 5, 0); cam.position.set(0, 4, 0); cam.rotation.x = -Math.PI / 2; s.add(floor, board, l, l.target)
  const at = (x: number) => { gl.readRenderTargetPixels(rt, x, 4, 1, 1, px); return px[0] }
  gl.setRenderTarget(rt); gl.render(s, cam); const ok = at(1) < 60 && at(6) > 120; gl.setRenderTarget(was[1]); rt.dispose(); l.dispose(); m.dispose(); board.material.dispose(); floor.geometry.dispose(); board.geometry.dispose(); return ok
}
const BY_HAND = /* glsl */`
  vec2 px = max( 1., shadowRadius * .55 ) / shadowMapSize; float phi = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.2831853, sum = 0.;
  for ( int i = 0; i < 9; i ++ ) { float a = float( i ) * 2.39996323 + phi; sum += step( shadowCoord.z, texture2D( shadowMap, shadowCoord.xy + vec2( cos( a ), sin( a ) ) * sqrt( ( float( i ) + .5 ) / 9. ) * px ).r ); }
  shadow = sum / 9.;
`
export function shadows(gl: WebGLRenderer) {
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; if (right(gl)) return true
  ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replace(/float depth = texture2D\( shadowMap, shadowCoord\.xy \)\.r;[\s\S]*?#endif/, BY_HAND); gl.shadowMap.type = BasicShadowMap; return false
}
