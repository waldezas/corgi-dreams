import { expect, it } from 'vitest'
import { Session, type GameEvent } from '../../src/core/session'
import { length } from '../../src/config/course'

it('finishes every finite course once and freezes even with frame catch-up', () => {
  for (let level = 0; level < 4; level++) {
    for (const rate of [30, 60, 120]) {
      const events: GameEvent[] = []
      const session = new Session(e => events.push(e))
      session.level = level
      session.infinite = false
      session.restart()
      session.count = 7
      session.points = 70
      session.pose.distance = length - .01
      session.frame(1 / rate, { x: 0, speed: 2 })
      if (!session.completed) session.frame(1 / rate, { x: 0, speed: 2 })
      expect(session.completed).toBe(true)
      expect(session.pose.distance).toBe(length)
      const time = session.pose.time
      session.frame(1, { x: 1 })
      expect(session.pose.time).toBe(time)
      expect(session.count).toBe(7)
      expect(session.points).toBe(70)
      expect(events.filter(e => e.type === 'complete')).toHaveLength(1)
      session.restart()
      expect(session.completed).toBe(false)
      expect(session.infinite).toBe(false)
      expect(session.count).toBe(0)
      expect(session.pose.distance).toBe(0)
    }
  }
})

it('loops by default and finishes at the next boundary when infinite is disabled', () => {
  const session = new Session()
  session.pose.distance = length - .01
  session.frame(1 / 60, { x: 0 })
  expect(session.completed).toBe(false)
  expect(session.pose.distance).toBeLessThan(1)
  session.infinite = false
  session.pose.distance = length - .01
  session.frame(1 / 60, { x: 0 })
  expect(session.completed).toBe(true)
})
