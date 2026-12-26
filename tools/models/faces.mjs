// Mouths are swapped, not moved, the way stop-motion does it. One unit wide, pressed onto a face (src/actor.ts bends them to the cheek).
import { ell, sph, cap, box, torus, smin, uni, sub, inter, roll, arc, lump, twin, hypot, rot } from '../kit.mjs'
const { sin, cos, PI, abs, max, min } = Math
const DARK = '#4a1020', TONGUE = '#e8636f', TOOTH = '#fffaf0', LINE = '#5a1f28'
const o = (node, x = {}) => ({ node, h: 0.02, err: 0.0018, dent: 0.006, ...x })
/** A hole pressed in: dark disc with a soft edge. */
const hole = (rx, ry, y = 0, top = 1) => (x, Y, z) => { const v = Y - y; return ell(0, y, 0, rx, v > 0 ? ry * top : ry, 0.085)(x, Y, z) }
const tongue = (rx, ry, y) => ell(0, y, 0.05, rx, ry, 0.075)
export default { mouths: () => ({ height: 1, floor: 0, lumps: [
  lump(roll(arc(8, (t) => [(t - 0.5) * 0.9, 0.42 * (t - 0.5) * (t - 0.5) * 2 - 0.1, 0.01, 0.04]), 0.02), LINE, o('smile')), 
  lump(roll(arc(8, (t) => [(t - 0.5) * 0.6, 0.012 * sin(t * 9), 0.01, 0.038]), 0.02), LINE, o('flat')),
  lump(roll(arc(8, (t) => [(t - 0.5) * 0.7, -0.5 * (t - 0.5) * (t - 0.5) * 2 + 0.1, 0.01, 0.04]), 0.02), LINE, o('sad')),
  lump(hole(0.24, 0.15), DARK, o('small')), lump(tongue(0.14, 0.06, -0.075), TONGUE, o('small')),
  lump(hole(0.42, 0.34, 0.05, 0.42), DARK, o('open')), lump(tongue(0.26, 0.13, -0.15), TONGUE, o('open')), lump(box(0, 0.125, 0.05, 0.27, 0.045, 0.045, 0.03), TOOTH, o('open')),
  lump(hole(0.5, 0.62, 0.08, 0.5), DARK, o('wide')), lump(smin(0.05, twin(ell(0.12, -0.3, 0.05, 0.2, 0.17, 0.085))), TONGUE, o('wide')), lump(uni(box(-0.17, 0.27, 0.05, 0.15, 0.075, 0.05, 0.035), box(0.17, 0.27, 0.05, 0.15, 0.075, 0.05, 0.035)), TOOTH, o('wide')),
  lump(hole(0.25, 0.3), DARK, o('o')), lump(tongue(0.12, 0.08, -0.17), TONGUE, o('o')),
  lump(hole(0.47, 0.47), DARK, o('choke')),
  lump(hole(0.44, 0.2), DARK, o('grit')), lump(uni(...[-0.27, -0.09, 0.09, 0.27].flatMap((x) => [box(x, 0.06, 0.055, 0.084, 0.07 - abs(x) * 0.09, 0.045, 0.03), box(x, -0.07, 0.055, 0.084, 0.06 - abs(x) * 0.08, 0.045, 0.03)])), TOOTH, o('grit')),
  lump(hole(0.42, 0.3, -0.05, 0.6), DARK, o('wail')), lump(box(0, 0.075, 0.05, 0.2, 0.04, 0.045, 0.03), TOOTH, o('wail')), lump(tongue(0.18, 0.1, -0.22), TONGUE, o('wail')),
] }), hands: () => ({ height: 1, floor: 0, lumps: [
  // hands: the arm comes from below, y goes on along it, the palm looks at +z; thumb on +x (mirrored for the other side)
  lump(smin(0.05, ell(0, 0.1, 0, 0.13, 0.15, 0.085), ell(0, 0.2, 0.01, 0.115, 0.1, 0.085), cap([0.09, 0.07, 0.03], [0.19, 0.15, 0.06], 0.055, 0.045)), '#ffffff', o('mitt')),
  lump(smin(0.035, ell(0, 0.07, 0, 0.11, 0.1, 0.075), ...[-0.075, -0.025, 0.027, 0.075].map((x, i) => cap([x, 0.13, 0.005], [x * 1.45, 0.215 - abs(i - 1.4) * 0.018, 0.025], 0.03, 0.022)), cap([0.09, 0.04, 0.02], [0.155, 0.1, 0.05], 0.03, 0.022)), '#ffffff', o('paw')),
  lump(smin(0.022, box(0, 0.1, 0, 0.1, 0.095, 0.05, 0.045), ...[-0.072, -0.025, 0.025, 0.072].map((x, i) => roll([[x, 0.17, 0, 0.029], [x * 1.12, 0.245 - abs(i - 1.4) * 0.016, 0.01, 0.027], [x * 1.18, 0.305 - abs(i - 1.4) * 0.022, 0.03, 0.024]], 0.01)), roll([[0.08, 0.07, 0.01, 0.034], [0.15, 0.13, 0.035, 0.03], [0.172, 0.19, 0.055, 0.026]], 0.012)), '#ffffff', o('five')),
  lump(smin(0.03, ell(0, 0.12, 0, 0.14, 0.17, 0.045), ell(-0.07, 0.25, 0, 0.05, 0.11, 0.035), ell(0.0, 0.29, 0, 0.05, 0.12, 0.035), ell(0.07, 0.25, 0, 0.05, 0.11, 0.035)), '#ffffff', o('wing')),
] }) }
