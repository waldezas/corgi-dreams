import { describe, expect, it } from 'vitest'
import { ahead, length, sectionSize, sheep, winds } from '../../src/config/course'
import { flight as f, pickup } from '../../src/config/game'
import { Session, type GameEvent } from '../../src/core/session'
import { elevation, origin, steer } from '../../src/flight/physics'

const idle = { x: 0 }
const right = { x: 1 }

function run(s: Session, seconds: number, input = idle, rate = 60) {
  for (let i = 0; i < seconds * rate; i++) s.frame(1 / rate, input)
}

describe('flight', () => {
  it('gives equivalent poses and events at 30, 60 and 120 fps', () => {
    const simulate = (rate: number) => {
      const events: GameEvent[] = []
      const s = new Session(e => events.push(e))
      run(s, 9, idle, rate)
      run(s, 2, right, rate)
      run(s, 1, idle, rate)
      return { pose: s.pose, events, count: s.count }
    }
    expect(simulate(30)).toEqual(simulate(60))
    expect(simulate(120)).toEqual(simulate(60))
  })

  it('accelerates, leans into the turn, coasts and holds the new position', () => {
    const s = new Session()
    run(s, 0.5, right)
    const { speed, vx, x, bank } = s.pose
    expect(speed).toBeGreaterThan(f.initial)
    expect(speed).toBeLessThan(f.cruise)
    expect(vx).toBeGreaterThan(0)
    expect(vx).toBeLessThan(f.horizontal)
    expect(bank).toBeLessThan(0)
    run(s, 0.25)
    expect(s.pose.x).toBeGreaterThan(x)
    expect(s.pose.vx).toBeLessThan(vx)
    run(s, 3)
    const settled = s.pose.x
    run(s, 1)
    expect(s.pose.x).toBeCloseTo(settled, 3)
    expect(s.pose.bank).toBeCloseTo(0, 3)
  })

  it('responds to a short press, reverses promptly and limits release drift', () => {
    const s = new Session()
    run(s, 0.1, right)
    expect(s.pose.vx).toBeGreaterThan(f.horizontal * 0.5)
    expect(s.pose.bank).toBeLessThan(-0.2)
    run(s, 0.9, right)
    const release = s.pose.x
    run(s, 1)
    expect(s.pose.x - release).toBeGreaterThan(1)
    expect(s.pose.x - release).toBeLessThan(1.7)
    run(s, 0.5, right)
    run(s, 0.1, { x: -1 })
    expect(s.pose.vx).toBeLessThan(0)
  })

  it('rides the authored height, including two paths that rejoin', () => {
    const s = new Session()
    run(s, 3)
    expect(s.pose.y).toBeGreaterThan(3)
    run(s, 3)
    expect(s.pose.vy).toBeLessThan(0)
    expect(s.pose.pitch).toBeLessThan(0)
    expect(elevation(475, 12) - elevation(475, -12)).toBeCloseTo(10)
    expect(elevation(555, 12)).toBe(elevation(555, -12))
    expect(elevation(-0.001, 0)).toBeCloseTo(elevation(0.001, 0), 5)
    expect(s.pose.y).toBeCloseTo(elevation(s.pose.distance, s.pose.x))
  })

  it('softens movement at every edge and permits leaving it', () => {
    for (const sign of [-1, 1]) {
      const s = new Session()
      run(s, 12, { x: sign })
      expect(Math.abs(s.pose.x)).toBeLessThanOrEqual(f.halfWidth)
      expect(s.pose.x).toBeCloseTo(sign * f.halfWidth, 3)
      expect(s.pose.bank).toBeCloseTo(0, 3)
      run(s, 1, { x: -sign })
      expect(Math.abs(s.pose.x)).toBeLessThan(f.halfWidth - f.edge)
    }
  })

  it('interpolates substeps and bounds long stalls', () => {
    const s = new Session()
    s.frame(f.step * 1.5, right)
    expect(s.view.x).toBeCloseTo(s.pose.x * 0.5, 6)
    s.frame(30, idle)
    expect(s.pose.time).toBeLessThanOrEqual(f.maxFrame + f.step + 1e-8)
  })
})

describe('course', () => {
  it('keeps test targets accessible and away from the seam', () => {
    expect(sheep.length).toBe(20)
    expect(sectionSize * 4).toBe(length)
    for (const [at, x] of sheep) {
      expect(Math.abs(x)).toBeLessThan(f.halfWidth)
      expect(at).toBeGreaterThan(pickup.depth)
      expect(at).toBeLessThan(length - pickup.depth)
    }
    for (const w of winds) expect(w.start + w.span).toBeLessThan(length)
  })

  it('enters, drifts with and leaves the first breeze', () => {
    const changes: boolean[] = []
    const s = new Session(e => { if (e.type === 'wind') changes.push(e.active) })
    run(s, 8)
    expect(s.pose.wind).toBeGreaterThan(0.7)
    expect(s.pose.vx).toBeGreaterThan(0)
    expect(s.pose.vy).toBeGreaterThan(0)
    run(s, 6)
    expect(changes).toEqual([true, false])
    expect(s.pose.wind).toBe(0)
    expect(s.pose.vx).toBeCloseTo(0, 3)
    const far = { ...origin(), distance: winds[0].start + 30, x: -f.halfWidth }
    steer(far, idle)
    expect(far.wind).toBe(0)
  })

  it('requires a close pass at the corgi and rejects the old remote pickups', () => {
    const s = new Session()
    s.pose.x = 2
    run(s, 5)
    expect(s.count).toBe(0)
    s.restart()
    expect(s.missedAt.every(t => t < 0)).toBe(true)
    s.pose.x = 1.55
    run(s, 5)
    expect(s.count).toBe(1)
  })

  it('collects once per encounter, forgives misses and rearms on the next loop', () => {
    const ids: number[] = []
    const s = new Session(e => { if (e.type === 'pickup') ids.push(e.id) })
    run(s, 6)
    expect(ids).toEqual([0])
    expect(s.count).toBe(1)
    while (s.pose.distance > 20) s.frame(f.step, idle)
    s.pose.x = s.pose.vx = 0
    run(s, 6)
    expect(ids.filter(id => id === 0)).toHaveLength(2)
    expect(s.count).toBe(ids.length)
  })

  it('awards a boost once on the hoop and returns to normal speed', () => {
    const events: GameEvent[] = []
    const s = new Session(e => events.push(e))
    run(s, 6)
    expect(s.pose.boost).toBeGreaterThan(0)
    expect(s.pose.speed).toBeGreaterThan(f.cruise + 4)
    expect(events.filter(e => e.type === 'ring')).toHaveLength(1)
    run(s, 3)
    expect(s.pose.boost).toBe(0)
    s.restart()
    expect(s.ringAt.every(t => t < 0)).toBe(true)
    s.pose.x = -6
    run(s, 6)
    expect(s.pose.boost).toBe(0)
  })

  it('counts overlap even at high speed, emits one poof for a miss and never both', () => {
    for (const x of [1.62, 1.9]) {
      const events: GameEvent[] = []
      const s = new Session(e => events.push(e))
      s.pose.x = x
      s.pose.distance = 40
      s.pose.speed = 22
      run(s, 0.6)
      expect(events.map(e => e.type)).toEqual([x < pickup.halfWidth ? 'pickup' : 'miss'])
      expect(s.points).toBe(x < pickup.halfWidth ? pickup.points : 0)
    }
  })

  it('interpolates through the seam without a backward jump', () => {
    const s = new Session()
    s.pose.distance = length - 0.05
    s.frame(1.5 * f.step, idle)
    expect(Math.abs(ahead(0, s.view.distance))).toBeLessThan(0.1)
    expect(ahead(2, length - 2)).toBe(4)
    expect(ahead(length - 2, 2)).toBe(-4)
  })

  it('freezes and restores the entire session on restart', () => {
    const s = new Session()
    run(s, 4)
    expect(s.count).toBe(1)
    s.pause()
    const before = { ...s.view }
    run(s, 1, right)
    expect(s.view).toEqual(before)
    s.pause()
    run(s, 1, right)
    expect(s.view.x).toBeGreaterThan(0)
    s.pause()
    s.restart()
    expect(s.paused).toBe(false)
    expect(s.pose).toEqual(origin())
    expect(s.view).toEqual(origin())
    expect(s.count).toBe(0)
    expect(s.collectedAt.every(t => t < 0)).toBe(true)
  })
})
