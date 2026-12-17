import { expect, it } from 'vitest'
import { Sanctuary } from '../../src/core/sanctuary'

it('banks only once per trip, records sleep and pays once per decoration', () => {
  let text = ''
  const store = () => ({ getItem: () => text, setItem: (_: string, value: string) => { text = value } })
  const h = new Sanctuary(store)
  h.toggle('bed')
  expect(h.data.owned).toEqual([])
  h.launch()
  h.deliver(3, 30)
  h.deliver(3, 30)
  h.toggle('bed')
  h.toggle('bed')
  h.toggle('bed')
  h.launch()
  h.deliver(1, 10)
  const restored = new Sanctuary(store)
  expect(restored.sleep.name).toBe('Sweet Dreams')
  expect(restored.data).toEqual({ found:0, sheep: 4, points: 20, best: 3, owned: ['bed'], placed: ['bed'] })
})

it('recovers from invalid or inaccessible storage and still plays', () => {
  const h = new Sanctuary(() => { throw Error() })
  h.launch()
  h.deliver(1, 10)
  expect(h.saved).toBe(false)
  expect(h.data.sheep).toBe(1)
  for (const bad of ['{', '{"sheep": -2}', 'null']) {
    expect(new Sanctuary(() => ({ getItem: () => bad, setItem() {} })).data.sheep).toBe(0)
  }
})
