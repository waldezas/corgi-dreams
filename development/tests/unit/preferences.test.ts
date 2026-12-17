import { expect, it } from 'vitest'
import { defaults, restore } from '../../src/config/preferences'

it('rejects invalid input profiles and honors a saved motion preference', () => {
  const values = restore(JSON.stringify({
    speed: -1, sensitivity: 10000, keys: 'constructor', master: 'loud', reduced: 'false', quality: 'retro',
  }), true)
  expect(values).toEqual({ ...defaults, reduced: true })
  expect(restore('{"reduced":false}', true).reduced).toBe(false)
})
