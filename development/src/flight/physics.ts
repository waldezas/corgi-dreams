import { flight as f, surfing, visual } from '../config/game'
import { ahead, length, winds, forks, routes } from '../config/course'

export interface Axes { x: number; speed?: number; sensitivity?: number }

export function elevation(distance: number, x: number,level=0) {
  const {hills}=routes[level]
  const d = (distance % length + length) % length
  let y = 0
  for (let i = 1; i < hills.length; i++) {
    const [end, high] = hills[i]
    if (d > end) continue
    const [start, low] = hills[i - 1]
    y = low + (high - low) * (1 - Math.cos(Math.PI * (d - start) / (end - start))) / 2
    break
  }
  for (const fork of forks) {
    const t = (d - fork.start) / fork.span
    if (t <= 0 || t >= 1) continue
    const side = Math.max(-1, Math.min(1, x / fork.halfWidth))
    y += fork.rise * Math.sin(Math.PI * t) ** 2 * Math.sin(side * Math.PI / 2)
  }
  return y
}
export const origin = () => ({
  x: 0, y: 0, distance: 0, time: 0, vx: 0, vy: 0, speed: f.initial,
  side: 1, bank: 0, pitch: 0, wind: 0, boost: 0,
})
export type Pose = ReturnType<typeof origin>

export function damp(value: number, target: number, seconds: number, dt: number) {
  return target + (value - target) * Math.exp(-dt / seconds)
}

function moveAxis(pos: number, velocity: number, limit: number) {
  const room = limit - Math.sign(velocity) * pos
  return pos + velocity * f.step * Math.min(1, room / f.edge)
}

export function steer(p: Pose, input: Axes,level=0) {
  const cruiseScale = (input.speed ?? 1)*(level===3?1.3:1)
  const lateral = f.horizontal * (input.sensitivity ?? 1)
  let dx = lateral * input.x
  p.wind = 0
  let current: typeof winds[number] | undefined
  for (const w of winds) {
    const t = ahead(p.distance, w.start) / w.span
    if (t <= 0 || t >= 1) continue
    const radius = Math.abs(p.x - w.x) / w.radius
    const strength = (1 - (2 * t - 1) ** 4) * Math.max(0, 1 - radius * radius)
    dx += w.dx * strength * Math.sqrt(p.speed / (f.cruise * cruiseScale))
    if (strength > p.wind) {
      p.wind = strength
      current = w
    }
  }
  p.vx = damp(p.vx, dx, input.x ? f.response : f.coast, f.step)
  const x = moveAxis(p.x, p.vx, f.halfWidth)
  p.bank = damp(p.bank, Math.max(-1, Math.min(1, -(x - p.x) / (f.step * lateral))), f.leanTime, f.step)
  // Keep the last facing after release, and ease through the rear view on reversal.
  if (input.x) p.side = damp(p.side, Math.sign(input.x), visual.corgi.turnTime, f.step)
  p.x = x
  p.boost = Math.max(0, p.boost - f.step)
  const extra = Math.min(surfing.maxExtra, p.wind * surfing.windSpeed + (p.boost > 0 ? surfing.ringSpeed : 0))
  const gravity = Math.max(0, -p.pitch) * surfing.downhillSpeed
  p.speed = damp(p.speed, (f.cruise + extra + gravity) * cruiseScale,
    p.wind ? surfing.windResponse : extra || p.speed > f.cruise ? surfing.speedResponse : f.accelerationTime, f.step)
  p.distance = (p.distance + p.speed * f.step) % length
  const y = elevation(p.distance, x,level)
  p.vy = (y - p.y) / f.step
  p.pitch = damp(p.pitch, Math.max(-1, Math.min(1, p.vy / f.pitchSpeed)), f.leanTime, f.step)
  p.y = y
  p.time += f.step
  return current
}
