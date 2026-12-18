import { neonPlatforms } from '../config/game'

// Pick distinct ordered triples once, keeping a platform's colors continuous
// along its full length. The first pair includes the whole six-color palette.
export function platformColors(count: number, random = Math.random) {
  const { colors } = neonPlatforms
  const choices: number[][] = []
  for (const a of colors) for (const b of colors) for (const c of colors) {
    if (a !== b && a !== c && b !== c) choices.push([a, b, c])
  }
  if (count > choices.length) throw new RangeError('Too many platforms for unique lane combinations')
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[choices[i], choices[j]] = [choices[j], choices[i]]
  }
  if (count >= 2) {
    const complementary = choices.findIndex(colors => colors.every(color => !choices[0].includes(color)))
    ;[choices[1], choices[complementary]] = [choices[complementary], choices[1]]
  }
  return choices.slice(0, count)
}
