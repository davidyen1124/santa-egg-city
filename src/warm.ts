// Browsers build a shader the first time something is drawn, and the picture stops while they do. So every set is drawn once, very small,
// while the bar is still filling.
import type { WebGLRenderer } from 'three'
import { Vector3, WebGLRenderTarget } from 'three'
import { X, Word, words, type Place } from './stage'
export async function warm(gl: WebGLRenderer, places: Place[], prog: (f: number) => void) {
  const rt = new WebGLRenderTarget(64, 64), w = new Word('噎'), c = X.eye.cam, back: (() => void)[] = []; w.drop(0); words.add(w); const p0 = new Vector3(0, 0, -5); X.fx.puff(p0, 1); X.fx.feathers(p0, 1); X.fx.stars(p0, 1); X.fx.drops(p0, 1); X.fx.snow = 1; for (let i = 0; i < 20; i++) X.fx.update(0.05, c.position, p0); X.egg.visible = true
  X.scene.traverse((o) => { const f = o.frustumCulled, v = o.visible; o.frustumCulled = false; o.visible = true; back.push(() => { o.frustumCulled = f; o.visible = v }) }); for (const p of places) p.group.visible = false
  await gl.compileAsync(X.scene, c)
  for (const [i, p] of places.entries()) { p.group.visible = true; await gl.compileAsync(X.scene, c); X.light.aim(p.at, 8); c.position.copy(p.at).add(p0.set(0, 3, 14)); c.lookAt(p.at); c.updateMatrixWorld(); gl.setRenderTarget(rt); gl.render(X.scene, c); gl.setRenderTarget(null); p.group.visible = false; prog((i + 1) / places.length); await new Promise((r) => setTimeout(r)) }
  back.forEach((f) => f()); X.fx.clear(); X.fx.snow = 0; w.gone(); rt.dispose()
}
