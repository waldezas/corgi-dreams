import { MathUtils } from 'three'
import { visual } from '../config/game'
import type { Pose } from '../flight/physics'

// Distance windows live in open stretches between encounters. A roll ends
// exactly one revolution from its start, including when a frame is skipped.
function phase(d: number, intervals: number[][]) {
  for (const [at, span] of intervals) {
    if (d >= at && d <= at + span) return (d - at) / span
  }
  return 0
}

export function tricks(p: Pose, reduced = false) {
  const { glances, hops, wiggles, rolls, waves, yawns, flips, shakes } = visual.corgi
  const d = reduced ? -100 : p.distance
  const hop = phase(d, hops)
  const wag = phase(d, wiggles)
  const roll = phase(d, rolls)
  const glance = phase(d, glances)
  const wave = phase(d, waves)
  const greet = Math.sin(Math.PI * wave) ** 2
  const yawn = Math.sin(phase(d, yawns) * Math.PI) ** 2
  const shake = phase(d, shakes)
  const flip = phase(d, flips)
  const wind = reduced ? 0 : p.wind
  return {
    look: Math.max(Math.sin(glance * Math.PI) ** 2, greet, yawn),
    wave: greet,
    waveBeat: Math.sin(wave * Math.PI * 6) * greet,
    wink: Math.max(0, 1 - Math.abs(wave - 0.57) * 10),
    shake: Math.sin(shake * Math.PI * 6) * Math.sin(shake * Math.PI),
    yawn, wind,
    flip: 2 * Math.PI * MathUtils.smootherstep(flip, 0, 1),
    tuck: Math.sin(flip * Math.PI) ** 2,
    jump: Math.sin(hop * Math.PI) ** 2,
    tilt: Math.sin(hop * 2 * Math.PI) * Math.sin(hop * Math.PI),
    wiggle: Math.sin(wag * 6 * Math.PI) * Math.sin(wag * Math.PI),
    roll: 2 * Math.PI * MathUtils.smootherstep(roll, 0, 1),
  }
}
