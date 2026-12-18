import { expect, it } from 'vitest'
import { defaults, restore } from '../../src/config/preferences'

it('rejects invalid input profiles and honors a saved motion preference', () => {
  const values = restore(JSON.stringify({
    speed: -1, sensitivity: 10000, keys: 'constructor', master: 'loud', reduced: 'false', quality: 'retro',
  }), true)
  expect(values).toEqual({ ...defaults, reduced: true })
  expect(restore('{"reduced":false}', true).reduced).toBe(false)
})

it('defaults music to full volume and restores speeds up to 200 percent', () => {
  expect(restore(null, false).music).toBe(100)
  expect(restore('{"speed":200,"music":40}', false)).toMatchObject({ speed: 200, music: 40 })
})

it('keeps old saves infinite and restores an explicit finite-level choice', () => {
  expect(restore(null, false).infinite).toBe(true)
  expect(restore('{}', false).infinite).toBe(true)
  expect(restore('{"infinite":false}', false).infinite).toBe(false)
  expect(restore('{"infinite":"false"}', false).infinite).toBe(true)
})
