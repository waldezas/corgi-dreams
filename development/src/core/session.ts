import { variety } from '../config/home'
import { landmarksByLevel, rainbow } from '../config/zones'
import { flight, pickup, surfing } from '../config/game'
import { ahead, length, sheep, rings, routes } from '../config/course'
import { elevation, origin, steer, type Axes } from '../flight/physics'
import { Flock } from '../flight/flock'

export type GameEvent =
  | { type: 'pickup'; id: number; count: number; points: number; award: number }
  | { type: 'landmark'; region:number }
  | { type: 'miss'; id: number }
  | { type: 'ring'; id: number }
  | { type: 'wind'; active: boolean; dx: number }
  | { type: 'pause'; paused: boolean }
  | { type: 'restart' }
  | { type: 'complete' }

export function sheepY(id: number, time: number, level=0) {
  const [at, x] = routes[level].sheep[id]
  return elevation(at, x,level) + pickup.lift * Math.sin(time * pickup.floatRate + id * 3)
}

function contactFraction(before: number, after: number, edge: number) {
  return Math.min(1, Math.max(0, (before - edge) / (before - after)))
}

export class Session {
  readonly flock = new Flock()
  readonly pose = origin()
  readonly view = origin()
  readonly missedAt = new Float64Array(sheep.length).fill(-1)
  readonly ringAt = new Float64Array(rings.length).fill(-1)
  readonly collectedAt = new Float64Array(sheep.length).fill(-1)
  private readonly previous = origin()
  private remainder = 0
  trail=Array.from({length:31},()=>({x:0,y:0}))
  cursor=0
  level = 0
  get route(){return routes[this.level]}
  rainbowAt = -100
  nextRainbow = this.interval()
  private interval() { return rainbow.min+Math.floor(Math.random()*(rainbow.max-rainbow.min+1)) }
  found=0
  count = 0
  points = 0
  paused = false
  infinite = true
  completed = false

  constructor(private readonly emit: (event: GameEvent) => void = () => {}) {}

  pause(value = !this.paused) {
    if (value === this.paused) return
    this.paused = value
    this.emit({ type: 'pause', paused: value })
  }

  restart() {
    this.completed = false
    Object.assign(this.pose, origin())
    this.pose.y=elevation(0,0,this.level)
    this.rainbowAt=-100
    this.nextRainbow=this.interval()
    Object.assign(this.previous, this.pose)
    Object.assign(this.view, this.pose)
    this.collectedAt.fill(-1)
    this.missedAt.fill(-1)
    this.ringAt.fill(-1)
    this.flock.reset()
    this.found = this.points = this.count = this.remainder = 0
    this.paused = false
    this.emit({ type: 'restart' })
  }

  frame(dt: number, input: Axes) {
    if (this.paused || this.completed) return
    this.remainder += Math.min(dt, flight.maxFrame)
    while (this.remainder + 1e-10 >= flight.step) {
      this.step(input)
      this.remainder -= flight.step
      if (this.completed) {
        this.remainder = 0
        Object.assign(this.view, this.pose)
        this.flock.sample(this.view, 1)
        return
      }
    }
    const a = this.remainder / flight.step
    const p = this.pose, b = this.previous, v = this.view
    for (const key in p) {
      const k = key as keyof typeof p
      v[k] = b[k] + (p[k] - b[k]) * a
    }
    v.distance = (b.distance + ahead(p.distance, b.distance) * a) % length
    this.flock.sample(v, a)
  }

  private step(input: Axes) {
    const p = this.pose
    Object.assign(this.previous, p)
    const current = steer(p, input,this.level)
    const finished = !this.infinite && p.distance < this.previous.distance
    if (finished) p.distance = length
    this.cursor=(this.cursor+1)%this.trail.length
    this.trail[this.cursor].x=p.x
    this.trail[this.cursor].y=p.y
    this.flock.follow(p)
    if (!!p.wind !== !!this.previous.wind) {
      this.emit({ type: 'wind', active: !!current, dx: current?.dx ?? 0 })
    }
    for(const marker of landmarksByLevel[this.level]){
      const d=ahead(marker.at,p.distance)
      if(d<=0 && d>-1 && ahead(marker.at,this.previous.distance)>0 && Math.abs(p.x-marker.x)<3.4)
        this.emit({type:'landmark',region:marker.region})
    }
    for (let i = 0; i < rings.length; i++) {
      const [at, x] = this.route.rings[i]
      const d = ahead(at, p.distance)
      const before = ahead(at, this.previous.distance)
      if (d < -length / 4) this.ringAt[i] = -1
      if (before > 0 && d <= 0 && before < length / 4 && Math.abs(x - p.x) <= surfing.ringRadius) {
        this.ringAt[i] = p.time
        p.boost = surfing.boostSeconds
        this.emit({ type: 'ring', id: i })
      }
    }
    for (let i = 0; i < sheep.length; i++) {
      const [at, x] = this.route.sheep[i]
      const d = ahead(at, p.distance)
      if (this.collectedAt[i] >= 0 || this.missedAt[i] >= 0) {
        if (d < -length / 4) this.collectedAt[i] = this.missedAt[i] = -1
        continue
      }
      // Sweep the combined lateral silhouettes over the contact interval.
      // Height and decorative bob are automatic and cannot invalidate a hit.
      const before = ahead(at, this.previous.distance)
      if (d > pickup.depth || before < -pickup.depth) continue
      const deltaX = p.x - this.previous.x
      const from = this.previous.x + deltaX * contactFraction(before, d, pickup.depth)
      const to = this.previous.x + deltaX * contactFraction(before, d, -pickup.depth)
      if (x >= Math.min(from, to) - pickup.halfWidth && x <= Math.max(from, to) + pickup.halfWidth) {
        this.collectedAt[i] = p.time
        this.count++
        if(this.count===this.nextRainbow){
          this.rainbowAt=p.time
          this.nextRainbow+=this.interval()
        }
        this.points += pickup.points
        const kind=variety(i)
        if(kind)this.found|=1<<(kind-1)
        this.flock.join(p, x, sheepY(i, p.time,this.level), d,kind)
        this.emit({ type: 'pickup', id: i, count: this.count, points: this.points, award: pickup.points })
      } else if (d <= -pickup.depth) {
        this.missedAt[i] = p.time
        this.emit({ type: 'miss', id: i })
      }
    }
    if (finished) {
      this.completed = true
      this.emit({ type: 'complete' })
    }
  }
}
