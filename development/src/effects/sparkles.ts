import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three'
import { visual } from '../config/game'
import { seeded } from '../environment/random'
import type { Pose } from '../flight/physics'

const count = visual.sparkles + visual.burst
export class Sparkles {
  private coords = new BufferAttribute(new Float32Array(count * 3), 3)
  private sizes = new BufferAttribute(new Float32Array(count), 1)
  private rand = seeded(123)
  private seeds = Array.from({ length: count }, () =>
    ({ x: this.rand() - 0.5, y: this.rand() - 0.5, z: this.rand(), phase: this.rand() * 6.28 }))
  private start = -Infinity
  private x = 0
  private y = 0
  private mat = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { scale: { value: 720 } },
    vertexShader: `
      attribute float size;
      uniform float scale;
      varying float alt;
      void main(){
        alt = mod(float(gl_VertexID),3.);
        vec4 p = modelViewMatrix*vec4(position,1.);
        gl_Position = projectionMatrix*p;
        gl_PointSize = clamp(scale*size/max(-p.z,1.), 1., 46.);
      }`,
    fragmentShader: `
      varying float alt;
      void main(){
        vec2 p = abs(gl_PointCoord-.5)*2.;
        float d = pow(p.x, .56)+pow(p.y,.56);
        float shine = 1.-smoothstep(.72,1.04,d);
        vec3 color = alt<.5 ? vec3(1.,.904,.51) : vec3(1.,.996,.92);
        gl_FragColor = vec4(color,shine+.32*exp(-dot(p,p)*4.));
      }`,
  })
  readonly points = new Points(new BufferGeometry()
    .setAttribute('position', this.coords).setAttribute('size', this.sizes), this.mat)

  constructor() {
    this.points.frustumCulled = false
  }

  burst(p: Pose) {
    this.start = p.time
    this.x = p.x
    this.y = p.y
  }

  reset() { this.start = -Infinity }

  update(p: Pose, height: number) {
    const t = Math.max(0, p.time - this.start) / visual.burstSeconds
    const active = t < 1 ? count : visual.sparkles
    this.points.geometry.setDrawRange(0, active)
    this.mat.uniforms.scale.value = height
    for (let i = 0; i < active; i++) {
      const a = this.seeds[i]
      if (i < visual.sparkles) {
        const z = (a.z * 90 - p.distance % 90 + 90) % 90
        this.coords.setXYZ(i, a.x * 126, a.y * 64 + Math.sin(a.phase + p.time), -z)
        const fade = Math.min(1, z / 12, (90 - z) / 10)
        this.sizes.setX(i, (0.46 + 0.36 * Math.sin(a.phase + p.time * 2)) * fade)
      } else {
        const r = (1 - (1 - t) ** 3) * (1.5 + a.z * 2.2)
        this.coords.setXYZ(i, this.x + Math.cos(a.phase) * r, this.y + Math.sin(a.phase) * r + t, a.x * 3)
        this.sizes.setX(i, (1 - t) * 0.5)
      }
    }
    this.coords.needsUpdate = this.sizes.needsUpdate = true
    return active
  }
}
