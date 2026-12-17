import {
  Color, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh,
  MeshStandardMaterial, PlaneGeometry, Shape,
} from 'three'
import type { Models } from './models'

export function makeScarf(body: Group, ball: Models['ball']) {
  ball(body, 0xd92048, 0, 0.115, -0.098, 0.77, 0.548, 0.22)
  const star = new Shape()
  for (let i = 0; i < 10; i++) {
    const theta = Math.PI * (0.5 + i / 5)
    const radius = i % 2 ? 0.061 : 0.122
    const x = radius * Math.cos(theta), y = radius * Math.sin(theta)
    if (i) star.lineTo(x, y)
    else star.moveTo(x, y)
  }
  star.closePath()
  const pin = new ExtrudeGeometry(star, {
    depth: 0.024, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3,
  })
  const gold = new MeshStandardMaterial({ color: 0xffcd39, roughness: 0.45, emissive: 0x7d3904 })
  for (const side of [-1, 1]) {
    const badge = new Mesh(pin, gold)
    badge.rotation.y = side * Math.PI / 2
    badge.position.set(0.762 * side, 0.119, -0.092)
    body.add(badge)
  }
  const knot = new Group()
  body.add(knot)
  knot.position.set(-0.31, 0.571, -0.066)
  ball(knot, 0xfa3452, 0, 0, 0, 0.188, 0.127, 0.161)
  const fabric = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide })
  const ribbons = [0, 1].map(i => {
    const geo = new PlaneGeometry(1, 1, 24, 4)
    const colors: number[] = []
    const red = new Color(i ? 0xd41644 : 0xfa3054)
    const trim = new Color(0xffcb58)
    for (let j = 0; j < geo.attributes.position.count; j++) {
      const color = j % 25 === 20 || j % 25 === 21 ? trim : red
      colors.push(color.r, color.g, color.b)
    }
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    const strip = new Mesh(geo, fabric)
    strip.frustumCulled = false
    knot.add(strip)
    return geo
  })
  function flutter(t: number, wind: number) {
    for (const [i, geo] of ribbons.entries()) {
      const pos = geo.attributes.position
      for (let k = 0; k <= 24; k++) {
        const u = k / 24
        const wave = Math.sin(t * 7 - u * 6 + i * 1.8)
        for (let j = 0; j < 5; j++) {
          const v = (j - 2) / 2
          const length = u * (1.32 - i * 0.2 + wind * 0.18) - u ** 7 * (1 - Math.abs(v)) * 0.125
          pos.setXYZ(k + 25 * j,
            u * (i ? -0.79 : -0.37) + v * 0.08,
            u * (0.23 + 0.13 * wave - i * 0.19) + v * (0.105 + u * 0.025),
            length + 0.018 * wave * v)
        }
      }
      pos.needsUpdate = true
      geo.computeVertexNormals()
    }
  }
  return { knot, flutter }
}
