// Impacts play the melody at the player's tempo. The three band-pass filters
// act like the vowels of a very small, increasingly panicky choir.
export function choir() {
  let ctx,
    bus,
    enabled = true
  function unlock() {
    if (!enabled || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      bus = ctx.createGain()
      bus.gain.value = 0.54
      const limiter = ctx.createDynamicsCompressor()
      bus.connect(limiter).connect(ctx.destination)
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
  }
  function tone(type, a, b, delay, duration, level, formant) {
    if (!enabled || !ctx) return
    const start = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(a, start)
    osc.frequency.exponentialRampToValueAtTime(b, start + duration * 0.83)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, start)
    env.gain.exponentialRampToValueAtTime(level, start + 0.009)
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    if (formant) {
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = formant
      filter.Q.value = 6
      osc.connect(filter).connect(env)
    } else osc.connect(env)
    env.connect(bus)
    osc.start(start)
    osc.stop(start + duration + 0.01)
  }
  function bell(note, delay = 0) {
    const f = 523.25 * 2 ** (note / 12)
    tone('sine', f, f, delay, 0.51, 0.2)
    tone('sine', f * 2.01, f * 2, delay, 0.22, 0.079)
    tone('sine', f * 3.98, f * 4, delay, 0.1, 0.026)
  }
  const notes = [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 2, 2, 4, 2, 7]
  return {
    unlock,
    toggle() {
      enabled = !enabled
      if (enabled) unlock()
      if (bus) bus.gain.setTargetAtTime(enabled ? 0.54 : 0, ctx.currentTime, 0.012)
      if (enabled) bell(7)
      return enabled
    },
    toss() {
      tone('sine', 282, 1120, 0, 0.155, 0.142)
    },
    hit(n, special) {
      const f = [147, 192, 245, 160, 367][n % 5]
      tone('sine', 232, 49, 0, 0.194, 0.69)
      for (const vowel of [698, 1265, 2610]) tone('sawtooth', f * 1.36, f * 0.64, 0.023, 0.29, 0.33, vowel)
      bell(notes[(n - 1) % notes.length], 0.083)
      if (special) {
        const tune = special === 'disco' ? [0, 4, 7, 12, 7, 12, 14, 16, 14, 12, 7, 4] : [0, 4, 7, 12]
        tune.forEach((v, i) => bell(v, 0.2 + i * 0.102))
        tone(
          'triangle',
          special === 'rocket' ? 103 : 620,
          special === 'rocket' ? 1550 : 76,
          0.07,
          0.588,
          0.216,
        )
      }
    },
  }
}
