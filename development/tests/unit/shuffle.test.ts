import { afterEach, expect, it, vi } from 'vitest'
import { acts, Shuffle } from '../../src/characters/show'

afterEach(() => vi.restoreAllMocks())

it('plays every trick once per round, avoids consecutive duplicates and ignores overlapping requests', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const show = new Shuffle()
  const rounds: number[][] = []
  for (let round = 0; round < 3; round++) {
    const played: number[] = []
    for (let i = 0; i < acts.length; i++) {
      const time = (round * acts.length + i) * 4
      expect(show.play(time)).toBe(true)
      played.push(show.index)
      expect(show.play(time + 3.99)).toBe(false)
      expect(show.index).toBe(played.at(-1))
    }
    expect(new Set(played).size).toBe(acts.length)
    if (round) {
      expect(played[0]).not.toBe(rounds[round - 1].at(-1))
      expect(played).not.toEqual(rounds[round - 1])
    }
    rounds.push(played)
  }
})
