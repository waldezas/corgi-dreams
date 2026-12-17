import { PerspectiveCamera, MathUtils } from 'three'
import { camera as c } from '../config/game'
import { damp, type Pose } from '../flight/physics'

export class Follow {
  readonly lens = new PerspectiveCamera(c.fov, 1, c.near, c.far)
  private x = 0
  private y = 0
  private breeze = 0
  private boost = 0

  resize(width: number, height: number) {
    this.lens.aspect = width / height
    this.lens.updateProjectionMatrix()
  }

  update(p: Pose, dt: number, snap = false, reduced = false) {
    this.x = snap ? p.x : damp(this.x, p.x, c.followTime, dt)
    this.y = snap ? p.y : damp(this.y, p.y, c.followTime, dt)
    this.breeze = snap ? p.wind : damp(this.breeze, p.wind, c.windTime, dt)
    this.boost = damp(this.boost, p.boost > 0 ? 1 : 0, c.windTime, dt)
    if (snap) this.boost = p.boost > 0 ? 1 : 0
    if (reduced) this.breeze = this.boost = 0
    const cam = this.lens
    const radius = c.distance + (cam.aspect < c.narrowAspect ? c.narrowPullback : 0)
    const angle = MathUtils.degToRad(c.azimuth)
    cam.position.set(
      p.x + (this.x - p.x) * c.lateralLag + radius * Math.sin(angle),
      p.y + (this.y - p.y) * c.verticalLag + c.height * radius / c.distance + this.breeze * c.windLift,
      radius * Math.cos(angle),
    )
    // The corgi banks independently of the level chase camera.
    cam.rotation.set(MathUtils.degToRad(c.pitch + (reduced ? 0 : p.pitch * c.slopePitch)), MathUtils.degToRad(c.yaw), 0, 'YXZ')
    cam.fov = c.fov + this.breeze * c.windFov + this.boost * c.boostFov
    cam.updateProjectionMatrix()
  }
}
