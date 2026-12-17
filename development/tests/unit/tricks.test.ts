import { expect, it } from 'vitest'
import { sheep, length } from '../../src/config/course'
import { visual, flight, surfing } from '../../src/config/game'
import { tricks } from '../../src/characters/tricks'
import { origin, steer } from '../../src/flight/physics'

it('stacks tailwind and ring speed, then coasts down outside the ribbons', () => {
  const p = { ...origin(), distance: 94, speed: flight.cruise + surfing.ringSpeed, boost: 1.2 }
  for (let i = 0; i < 60; i++) steer(p, { x: 0 })
  expect(p.speed).toBeGreaterThan(flight.cruise * 2.2)
  for (let i = 0; i < 190; i++) steer(p, { x: 0 })
  expect(p.speed).toBeLessThan(flight.cruise + 2.1)
})

it('lands tricks before encounters and preserves the glance across the seam', () => {
  const p = origin()
  const at = (distance: number) => tricks({ ...p, distance })
  for (const [d] of sheep) {
    expect(at(d).jump).toBe(0)
    expect(at(d).roll).toBe(0)
  }
  expect(at(0)).toEqual(at(length))
  for (const [start, span] of visual.corgi.rolls) {
    expect(at(start + span / 2).roll).toBeCloseTo(Math.PI)
    expect(at(start + span).roll).toBeCloseTo(2 * Math.PI)
    expect(tricks({ ...p, distance: start + span / 2 }, true).roll).toBe(0)
  }
})
