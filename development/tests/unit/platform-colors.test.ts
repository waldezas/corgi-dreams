import { expect, it } from 'vitest'
import { platformColors } from '../../src/environment/platform-colors'
import { neonPlatforms } from '../../src/config/game'
import { ramps } from '../../src/config/course'
import { seeded } from '../../src/environment/random'

it('gives every platform three distinct lanes and a unique color order including yellow', () => {
  for (let seed = 0; seed < 40; seed++) {
    const platforms = platformColors(ramps.length, seeded(seed))
    expect(platforms).toHaveLength(ramps.length)
    expect(new Set(platforms.map(colors => colors.join(','))).size).toBe(ramps.length)
    for (const colors of platforms) {
      expect(colors).toHaveLength(3)
      expect(new Set(colors).size).toBe(3)
      expect(colors.every(color => neonPlatforms.colors.includes(color))).toBe(true)
    }
    expect(new Set(platforms.flat())).toEqual(new Set(neonPlatforms.colors))
    expect(platforms.flat()).toContain(0xffdf35)
  }
  expect(platformColors(ramps.length, seeded(1))).not.toEqual(platformColors(ramps.length, seeded(2)))
})
