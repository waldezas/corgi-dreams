import { expect, it } from 'vitest'
import { flight, flock, pickup } from '../../src/config/game'
import { Session, type GameEvent } from '../../src/core/session'
import { Flock } from '../../src/flight/flock'
import { origin } from '../../src/flight/physics'

function fly(session: Session, seconds: number, x = 0) {
  for (let i = 0; i < Math.round(seconds / flight.step); i++) session.frame(flight.step, { x })
}

it('rescues once and moves the sheep from contact into formation', () => {
  const events: GameEvent[] = []
  const s = new Session(e => events.push(e))
  fly(s, 4.12)
  expect(s.count).toBe(1)
  expect(s.flock.visible[0].hug).toBeCloseTo(1)
  expect(Math.abs(s.flock.visible[0].x - s.view.x)).toBeLessThan(1)
  fly(s, 2)
  expect(events.filter(e => e.type === 'pickup')).toEqual([{ type: 'pickup', id: 0, count: 1, award: pickup.points, points: pickup.points }])
  expect(s.flock.visible[0].z).toBeGreaterThan(1)
  expect(s.flock.visible[0].x).toBeLessThan(-1.5)
})

it('preserves motion through pause and clears the flock and points on restart', () => {
  const s = new Session()
  fly(s, 19.5)
  expect(s.flock.visible).toHaveLength(3)
  expect(s.points).toBe(3 * pickup.points)
  const before = structuredClone(s.flock.visible)
  s.pause()
  fly(s, 2, 1)
  expect(s.flock.visible).toEqual(before)
  s.pause()
  fly(s, 0.6, 1)
  const first = s.flock.visible[0]
  expect(first.x - s.view.x).toBeLessThan(-flock.innerGap)
  expect(Math.abs(first.y - s.view.y)).toBeLessThan(1)
  s.restart()
  expect(s.flock.visible).toHaveLength(0)
  expect(s.points).toBe(0)
  fly(s, 5)
  expect(s.flock.visible[0].serial).toBe(1)
})

it('keeps steady followers spaced through long flights and sudden reversals', () => {
  const group = new Flock(), p = origin()
  for (let n = 0; n < 1000; n++) {
    group.join(p, 0, 0, 0)
    p.time += 2
    group.sample(p, 0)
    expect(group.visible).toHaveLength(Math.min(n + 1, 2 * flock.perSide))
  }
  expect(group.visible[0].serial).toBe(1000)
  for (let frame = 0; frame < 180; frame++) {
    p.time += flight.step
    p.x += (frame < 90 ? 1 : -1) * flight.horizontal * flight.step
    group.follow(p)
    group.sample(p, 1)
    group.visible.forEach((m, i) => {
      expect(Math.abs(m.x - p.x)).toBeGreaterThan(1.7)
      for (const other of group.visible.slice(0, i)) {
        expect(Math.hypot(m.x - other.x, m.y - other.y, m.z - other.z)).toBeGreaterThan(1.2)
      }
      expect(m.z).toBeLessThan(4)
    })
  }
})

it('roughly doubles cruise speed in a tailwind', () => {
  const s = new Session()
  s.pose.speed = flight.cruise
  s.pose.distance = 100
  fly(s, 1.5)
  expect(s.pose.wind).toBeGreaterThan(0.5)
  expect(s.pose.speed).toBeGreaterThan(flight.cruise * 1.9)
  expect(s.pose.vx).toBeGreaterThan(0)
  expect(s.pose.vy).toBeGreaterThan(0)
})
