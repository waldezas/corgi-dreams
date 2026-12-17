import {
  DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Shape, ShapeGeometry, SphereGeometry,
} from 'three'
import { pickup } from '../config/game'
import { sheep } from '../config/course'
import { sheepY, type Session } from '../core/session'

// Targets are spaced farther apart than the longest effect, so reuse one set.
export function makeEncounters() {
  const root = new Group()
  const material = new MeshStandardMaterial({ color: 0xfff7ff, transparent: true, depthWrite: false })
  const poof = new InstancedMesh(new SphereGeometry(1, 16, 12), material, 11)
  poof.frustumCulled = false
  const transform = new Matrix4()
  const shape = new Shape()
  shape.moveTo(0, -0.5)
  shape.bezierCurveTo(-1.1, 0.25, -0.36, 0.78, 0, 0.32)
  shape.bezierCurveTo(0.36, 0.78, 1.1, 0.25, 0, -0.5)
  const heart = new Mesh(new ShapeGeometry(shape),
    new MeshBasicMaterial({ color: 0xff3976, side: DoubleSide }))
  const hearts = [heart, heart.clone(), heart.clone()]
  root.add(poof, ...hearts)

  const feedback = { hug: false, poof: false }
  return { root, update(session: Session) {
    const p = session.view
    poof.visible = false
    for (const h of hearts) h.visible = false
    for (let i = 0; i < sheep.length; i++) {
      const missed = session.missedAt[i]
      const t = Math.max(0, p.time - missed) / pickup.poofSeconds
      if (missed < 0 || t >= 1) continue
      poof.visible = true
      const spread = 1 - (1 - t) ** 3
      const y = sheepY(i, missed,session.level) + t * 0.85
      for (let j = 0; j < poof.count; j++) {
        const a = j * 2.4
        const r = (0.25 + 1.32 * spread) * Math.sqrt(j / poof.count)
        const size = (0.51 + 0.1 * Math.sin(j * 7)) * (1 - t ** 2)
        transform.makeScale(size * 1.3, size, size).setPosition(
          session.route.sheep[i][1] + r * Math.cos(a), y + r * 0.7 * Math.sin(a), pickup.depth + t + j * 0.035)
        poof.setMatrixAt(j, transform)
      }
      material.opacity = 0.96 * (1 - t ** 2)
      poof.instanceMatrix.needsUpdate = true
    }
    const newest = session.flock.visible[0]
    if (newest?.hug > 0) {
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i], t = p.time - newest.joined - i * 0.16
        h.visible = t > 0
        const side = i === 0 ? 0 : i === 1 ? -1 : 1
        h.position.set((p.x + newest.x) / 2 + side * (0.48 + 0.52 * t), p.y + 1.22 + 1.15 * t, 0.8)
        h.rotation.z = -0.32 * side
        h.scale.setScalar(newest.hug * Math.min(1, Math.max(0, t * 7)) * (0.67 - i * 0.15 + 0.08 * Math.sin(15 * t)))
      }
    }
    feedback.hug = heart.visible
    feedback.poof = poof.visible
    return feedback
  } }
}
