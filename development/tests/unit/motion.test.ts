import { expect, it } from 'vitest'
import { Models } from '../../src/characters/models'
import { tricks } from '../../src/characters/tricks'
import { visual } from '../../src/config/game'
import { sheep, length } from '../../src/config/course'
import { origin } from '../../src/flight/physics'

it('reserves flips, waves and yawns for gaps and honors reduced motion', () => {
  const p = origin()
  const at = (distance: number) => tricks({ ...p, distance })
  for (const [d] of sheep) {
    expect(at(d)).toMatchObject({ flip: 0, wave: 0, yawn: 0 })
  }
  for (const [start, span] of visual.corgi.flips) {
    expect(at(start + span / 2).flip).toBeCloseTo(Math.PI)
    expect(at(start + span).flip).toBeCloseTo(2 * Math.PI)
  }
  for (const key of ['wave', 'yawn', 'shake', 'flip', 'wink', 'tuck', 'wind'] as const) {
    let peak = 0
    for (let distance = 0; distance < length; distance++) {
      const pose = { ...p, distance, wind: 1 }
      peak = Math.max(peak, tricks(pose)[key])
      expect(tricks(pose, true)[key]).toBe(0)
    }
    expect(peak).toBeGreaterThan(0.75)
  }
})

it('poses both sides and wind without changing flight or leaking transforms', () => {
  const dog = new Models().corgi()
  const p = { ...origin(), distance: 17.5 }
  const before = { ...p }
  dog.update(p)
  expect(dog.paws[2].rotation.x).toBeLessThan(-0.9)
  dog.update({ ...p, side: -1 })
  expect(dog.paws[0].rotation.x).toBeLessThan(-0.9)
  dog.update({ ...p, distance: 124, wind: 1 })
  expect(dog.ears[0].rotation.x).toBeGreaterThan(0.7)
  dog.update(p)
  expect(dog.paws[0].rotation.z).toBeCloseTo(0)
  expect(p).toEqual(before)
})
