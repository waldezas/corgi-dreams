import { flight, flock as f, pickup } from '../config/game'
import { damp, type Pose } from './physics'

const capacity = 2 * (f.perSide + 1) // Include one departing member on each side.
const member = () => ({
  kind:0, turn: 1, serial: 0, joined: 0, originX: 0, originY: 0, originZ: 0,
  x: 0, y: 0, z: 0, yaw: 0, roll: 0, scale: 0, hug: 0,
})

function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

// The score represents the whole flock. Only its nearest members need poses.
export class Flock {
  private pool = Array.from({ length: capacity }, member)
  private total = 0
  private trailX = 0
  private trailY = 0
  private lastX = 0
  private lastY = 0
  readonly visible: ReturnType<typeof member>[] = []

  reset() {
    this.total = this.visible.length = 0
    this.trailX = this.trailY = this.lastX = this.lastY = 0
  }

  follow(p: Pose) {
    this.lastX = this.trailX
    this.lastY = this.trailY
    this.trailX = damp(this.trailX, p.x, f.followTime, flight.step)
    this.trailY = damp(this.trailY, p.y, f.followTime, flight.step)
  }

  join(p: Pose, x: number, y: number, distance: number, kind=0) {
    const m = this.pool[this.total % capacity]
    m.kind=kind
    m.serial = ++this.total
    m.turn = p.side < 0 ? 1 : -1
    m.joined = p.time
    m.originX = x - p.x
    m.originY = y - p.y
    m.originZ = -distance
  }

  sample(p: Pose, alpha: number) {
    const lagX = Math.tanh(this.lastX + (this.trailX - this.lastX) * alpha - p.x)
    const lagY = Math.tanh(this.lastY + (this.trailY - this.lastY) * alpha - p.y)
    let drawn = 0
    for (let age = 0; age < Math.min(capacity, this.total); age++) {
      const m = this.pool[(this.total - 1 - age) % capacity]
      const side = m.serial % 2 ? -1 : 1
      const newest = this.pool[(this.total - 1 - age % 2) % capacity]
      // Each arrival pushes only the older members of its own wing outward.
      const shift = smooth((p.time - newest.joined) / f.spreadSeconds)
      const row = age < 2 ? 0 : Math.floor(age / 2) - 1 + shift
      if (row >= f.perSide) continue
      const elapsed = Math.max(0, p.time - m.joined)
      const t = Math.max(0, (elapsed - pickup.hugSeconds) / (f.joinSeconds - pickup.hugSeconds))
      const join = smooth(t)
      const arc = Math.sin(Math.PI * Math.min(1, t) ** 0.62)
      const phase = m.serial * 2.4 + p.time * (f.bobRate + 0.07 * (m.serial % 5))
      const x = side * (f.innerGap + row * f.spacing) + lagX * (f.lag + row * f.bend)
      // Stagger the outer pairs in depth and height so the wings form loose clusters.
      const stagger = (1 - Math.cos(row * Math.PI)) * 0.5
      const y = -0.2 + 0.16 * row - stagger * f.staggerHeight
        + Math.sin(phase) * f.bob + lagY * f.verticalLag + side * p.bank * 0.18
      const z = f.depth + f.depthStep * row + stagger * f.staggerDepth + 0.12 * Math.cos(phase)
      // Tuck in against the shoulder, lean in for a cuddle, then hop out to the wing.
      const tuck = smooth(elapsed / 0.31)
      m.hug = tuck * (1 - smooth(t * 2))
      const swing = smooth(t * 1.65)
      const cuddleX = m.originX + (side * 0.91 - m.originX) * tuck
      const cuddleY = m.originY + (0.32 - m.originY) * tuck
      m.x = p.x + cuddleX * (1 - swing) + x * swing
      m.y = p.y + cuddleY * (1 - join) + y * join + 1.05 * arc
      m.z = (m.originZ * (1 - tuck) + 0.78 * tuck) * (1 - join) + z * join
      m.yaw = -side * 0.47 * m.hug + (-side * (1.12 + row * 0.075) + 0.28 * Math.sin(phase * 0.6) + p.bank * 0.23) * join
      m.roll = side * (0.42 * m.hug + arc * 0.32) + 0.1 * Math.sin(phase + 1) + p.bank * 0.23
      m.scale = (1 - 0.18 * tuck + (f.scale - 0.82) * join + 0.08 * arc) * Math.min(1, f.perSide - row)
      this.visible[drawn++] = m
    }
    this.visible.length = drawn
  }
}
