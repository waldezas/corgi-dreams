import {
  Color, Frustum, InstancedMesh, Matrix4, ShaderMaterial, Sphere, SphereGeometry, Vector3,
  type PerspectiveCamera,
} from 'three'
import { ahead, length, sectionSize } from '../config/course'
import { visual } from '../config/game'
import { seeded } from './random'

interface Puff {
  at: number
  transform: Matrix4
  tint: Color
  radius: number
}

// One batch for the opaque landscape. The upper faces catch the peach sunset,
// the lower faces pick up lavender reflected light from the cloud sea.
function material() {
  return new ShaderMaterial({
    uniforms: {
      season: {value:0},
      fogTint: { value: new Vector3().fromArray(new Color(visual.fog).convertLinearToSRGB().toArray()) },
      limits: { value: [visual.fogNear, visual.fogFar] },
    },
    vertexShader: `
      uniform float season;
      varying vec3 n, tint, point;
      void main(){
        tint = instanceColor;
        vec4 p = instanceMatrix * vec4(position,1.);
        p.y-=season*65.;
        point = p.xyz;
        n = normal / vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      varying vec3 n, tint, point;
      uniform vec3 fogTint;
      uniform vec2 limits;
      void main(){

        vec3 N = normalize(n);
        vec3 V = normalize(cameraPosition-point);
        float diffuse = dot(N,normalize(vec3(.48,.84,-.35)));
        float rim = pow(1.-clamp(dot(N,V),0.,1.),2.);
        vec3 shade = mix(vec3(.58,.51,.86),vec3(.97,.73,.85), smoothstep(-.88,.34,diffuse));
        shade = mix(shade, vec3(1.05,1.0,.97),smoothstep(-.06,.96,diffuse));
        vec3 col = tint*shade + vec3(.12,.066,.042)*rim;
        col += vec3(.076,.049,.023)*smoothstep(.4,.99,N.y)*rim;
        float fog = smoothstep(limits.x,limits.y,length(cameraPosition-point));
        col *= mix(vec3(.83,.77,1.),vec3(1.),smoothstep(-30.,-10.,point.y));
        col *= mix(vec3(1.), fogTint / vec3(1.,.78,.81), .65);
        gl_FragColor = vec4(mix(col,fogTint,fog*.94),1.);
      }`,
  })
}

export function makeScenery() {
  const rand = seeded(924)
  const puffs: Puff[] = []
  function add(at: number, x: number, y: number, w: number, h: number, d: number, color = 0xfff9ff) {
    puffs.push({
      at: (at + length) % length,
      tint: new Color(color).convertLinearToSRGB(),
      radius: Math.max(w, h, d),
      transform: new Matrix4().makeScale(w, h, d).setPosition(x, y, 0),
    })
  }
  function cloud(at: number, x: number, y: number, size: number, color: number) {
    add(at, x, y, size * 1.7, size * 0.6, size, color)
    for (let j = 0; j < 9; j++) {
      const t = (j / 8 - 0.5) * 2
      const r = size * (0.34 + rand() * 0.44) * (1.1 - Math.abs(t) * 0.5)
      add(at + (rand() - 0.5) * size, x + t * size * 1.42,
        y + (0.2 + rand() * 0.48 - t * t * 0.41) * size, r * 1.2, r, r, color)
    }
  }
  function island(at: number, x: number, y: number, s: number, twilight: boolean) {
    const grass = twilight ? 0x9ff4f2 : 0x91ead2
    add(at, x, y - 2 * s, 9 * s, 3.9 * s, 7 * s, 0xb0749c)
    add(at, x, y, 9.5 * s, 2 * s, 7.5 * s, grass)
    for (let j = 0; j < 12; j++) {
      const a = j * Math.PI / 6
      const size = s * (1.2 + rand())
      add(at + Math.cos(a) * s * 5, x + Math.sin(a) * s * 6.4, y - s * 2, size, size * 1.85, size, 0xcc82a7)
      add(at + Math.cos(a) * s * 6, x + Math.sin(a) * s * 7.6, y, size, size * 0.83, size, grass)
    }
    for (let j = 0; j < 4; j++) {
      const cx = x + (j - 1.5) * 3.38 * s, z = at + (rand() - 0.5) * s * 4
      const height = s * (j === 1 ? 8.7 : 3.7 + rand() * 2.9)
      const petal = twilight ? 0xc3acff : j === 3 ? 0xffad74 : 0xff83ac
      const ground = Math.sqrt(1 - ((cx-x)/(9.5*s))**2 - ((z-at)/(7.5*s))**2)
      add(z, cx, y + s * (2 * ground - 0.13), s * 1.65, s * 0.21, s * 1.06, 0x67b5ac)
      add(z, cx, y + height / 2, 0.39 * s, height * 0.57, 0.4 * s, 0x8c4f72)
      for (let k = -1; k <= 1; k++) {
        const r = height * (k === 0 ? 0.41 : 0.31)
        add(z, cx + k * r * 0.86, y + height - Math.abs(k) * r * 0.68, r, r * 1.16, r, petal)
      }
    }
    for (let j = 0; j < 24; j++) {
      const fx = (rand() - 0.5) * 13
      const fz = -2 - rand() * 3
      const h = Math.sqrt(Math.max(0, 1 - (fx / 9.5) ** 2 - (fz / 7.5) ** 2)) * 2
      add(at + fz*s, x + fx*s, y + h*s, s*0.43, s*0.56, s*0.45, j%2 ? 0xffcd62 : 0xff87a2)
    }
    for (let j = 0; j < 6; j++) {
      const r = s * (0.48 + rand() * 0.79)
      add(at + j, x + (rand() - 0.5) * 12 * s, y - (6 + rand() * 6) * s, r, r * 1.29, r, 0xce94bb)
    }
  }

  for (let at = 0; at < length; at += 16) {
    for (let j = -2; j <= 2; j++) {
      const x = j * 22 + rand() * 9
      const shade = rand() > 0.55 ? 0xffedff : 0xfffcf8
      cloud(at + rand() * 10, x, -32 - rand() * 5, 9 + rand() * 4, shade)
    }
    for (const sign of [-1, 1]) {
      const section = Math.floor(at / sectionSize)
      const tall = section === 3 || section === 1
      cloud(at, sign * (77 + rand() * 22), -15 + rand() * (tall ? 24 : 16),
        11 + rand() * 8, section === 3 ? 0xe7dfff : 0xfff1fe)
      cloud(at, sign * (41 + rand() * 10), -21 + rand() * 10, 4 + rand() * 3, 0xfff8ff)
      if (rand() < 0.25) {
        cloud(at, sign * (52 + rand() * 36), 17 + rand() * 30, 2 + rand() * 5, 0xfff7fa)
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const at = i * sectionSize
    island(at + 37, -37, 4, 1.06, i === 3)
    island(at + 78, 42, -4, 0.94, i === 3)
    island(at + 230, i % 2 ? -46 : 46, i === 2 ? 12 : 4, 1.3, i === 3)
    if (i === 1) island(at + 165, -37, -4, 0.87, false)
  }

  const coarse = matchMedia('(pointer: coarse)').matches
  const mesh = new InstancedMesh(new SphereGeometry(1, coarse ? 12 : 16, coarse ? 8 : 11), material(), puffs.length)
  mesh.frustumCulled = false
  const frustum = new Frustum(), bounds = new Sphere(), transform = new Matrix4()
  function update(distance: number, camera: PerspectiveCamera) {
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(transform.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    let count = 0
    for (const puff of puffs) {
      const d = ahead(puff.at, distance)
      if (d < -40 || d > visual.sceneryRange) continue
      puff.transform.elements[14] = -d
      bounds.center.setFromMatrixPosition(puff.transform)
      bounds.radius = puff.radius
      if (!frustum.intersectsSphere(bounds)) continue
      mesh.setMatrixAt(count, puff.transform)
      mesh.setColorAt(count++, puff.tint)
    }
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  mesh.count = 0
  return { mesh, update }
}
