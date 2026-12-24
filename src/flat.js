import atlasURL from '../art/toys.webp'

// When WebGL 2 is unavailable, project the same scene graph using orthographic
// stills of our models. Keep the trajectory, score and timing shared.
export function flatRenderer(canvas, { santa, cast, shadows, glasses, ambient, debris, tossed }) {
  const ctx = canvas.getContext('2d')
  const atlas = new Image()
  atlas.src = atlasURL
  const parts = {
    santa: [0, 0, 1024, 768, -4, -5.9, 8, 6],
    left: [0, 768, 512, 512, -2.1, -2.26, 4.2, 4.2],
    right: [512, 768, 512, 512, -2.1, -2.26, 4.2, 4.2],
    sunny: [0, 1280, 256, 256, -1.25, -1.25, 2.5, 2.5],
    boiled: [256, 1280, 256, 256, -1.35, -1.35, 2.7, 2.7],
    shades: [512, 1280, 512, 256, -1.5, -0.75, 3, 1.5],
  }
  function paint(obj, sprite, offset = 0) {
    const m = obj.matrixWorld.elements
    ctx.save()
    ctx.translate(m[12], -m[13])
    ctx.rotate(-obj.rotation.z + offset)
    ctx.scale(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]))
    if (sprite) ctx.drawImage(atlas, ...parts[sprite])
    else {
      const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.5)
      fade.addColorStop(0, '#2c298d88')
      fade.addColorStop(1, '#2c298d00')
      ctx.fillStyle = fade
      ctx.fillRect(-0.5, -0.5, 1, 1)
    }
    ctx.restore()
  }
  let dpr = 1
  return {
    setPixelRatio(value) {
      dpr = value
    },
    setSize(w, h) {
      canvas.width = w * dpr
      canvas.height = h * dpr
    },
    render(scene) {
      if (!atlas.naturalWidth) return
      scene.updateMatrixWorld()
      const u = canvas.height / 10
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(u, 0, 0, u, canvas.width / 2, canvas.height / 2)
      for (const s of shadows) paint(s)
      for (const o of ambient) paint(o, 'sunny')
      paint(santa.doll, 'santa')
      if (glasses.visible) paint(glasses, 'shades', -santa.doll.rotation.z)
      paint(cast[0].body, 'left', 0.23)
      paint(cast[1].body, 'right', -0.23)
      for (const { obj } of debris) paint(obj, obj.name)
      for (const { obj } of tossed) paint(obj, 'boiled')
    },
  }
}
