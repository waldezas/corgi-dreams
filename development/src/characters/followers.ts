import { Color } from 'three'
import { fleece } from '../config/home'
import { BoxGeometry, BufferGeometry, DynamicDrawUsage, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Object3D, SphereGeometry } from 'three'
import { flock } from '../config/game'
import type { Pose } from '../flight/physics'
import type { Flock } from '../flight/flock'

// Each wool tuft or facial feature is a sphere. Draw the whole following
// flock as one batch, reusing local transforms from the encounter model.
export function makeFollowers(template: Group) {
  const parts = template.children.map(part => {
    if (!(part instanceof Mesh && part.material instanceof MeshStandardMaterial)) {
      throw new Error('Expected procedural sheep parts')
    }
    part.updateMatrix()
    return { matrix: part.matrix.clone(), color: part.material.color, name: part.name, side: Math.sign(part.position.x) }
  })
  const colors=fleece.map(c=>new Color(c))
  const capacity = (flock.perSide + 1) * 2 * parts.length
  const round=new SphereGeometry(1,14,10), pixel=new BoxGeometry(2,2,2)
  const mesh = new InstancedMesh<BufferGeometry>(round,
    new MeshStandardMaterial({ roughness: 0.88 }), capacity)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  for (let i = 0; i < capacity; i++) mesh.setColorAt(i, parts[i % parts.length].color)
  const pose = new Object3D()
  const transform = new Matrix4()
  const wiggle = new Matrix4()
  return { mesh, update(followers: Flock, p: Pose, aspect: number, pixelated=false) {
    mesh.geometry=pixelated?pixel:round
    let count = 0
    const pairs = Math.max(1, Math.min(flock.perSide, Math.floor(aspect * 5.4)))
    for (const m of followers.visible) {
      const rank = followers.visible[0].serial - m.serial
      if (rank >= pairs * 2) break
      const compact = aspect < 0.62 ? 0.85 : 1
      const width = 1 - (1 - compact) * (1 - m.hug)
      pose.position.set(p.x + (m.x - p.x) * width, m.y, m.z)
      pose.rotation.set(0, m.yaw, m.roll, 'YXZ')
      const size = m.scale * width
      const squeeze = m.hug * (0.08 + 0.06 * Math.sin((p.time - m.joined) * 13))
      pose.scale.set(size * (1 + squeeze), size * (1 - squeeze), size)
      pose.updateMatrix()
      const kick = Math.sin(p.time * 5 + m.serial * 1.35)
      for (const part of parts) {
        transform.multiplyMatrices(pose.matrix, part.matrix)
        if (part.name === 'eye') transform.multiply(wiggle.makeScale(1 + m.hug * 0.65, 1 - m.hug * 0.72, 1))
        if (part.name === 'ear') transform.multiply(wiggle.makeRotationZ(kick * part.side * 0.22))
        if (part.name === 'hoof') {
          transform.multiply(wiggle.makeRotationX(kick * part.side * 0.63))
          transform.elements[12] += (p.x - m.x) * m.hug * 0.38
          transform.elements[13] += 0.28 * m.hug
        }
        if(part.color===parts[0].color) mesh.setColorAt(count,colors[m.kind])
        mesh.setMatrixAt(count++, transform)
      }
    }
    mesh.instanceColor!.needsUpdate=true
    mesh.count = count
    mesh.visible = count > 0
    mesh.instanceMatrix.needsUpdate = true
    return count / parts.length
  } }
}
