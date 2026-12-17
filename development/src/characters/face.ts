import { Group } from 'three'
import type { Models } from './models'

export const coat = {
  orange: 0xff902e, tan: 0xd95314, cream: 0xfff4da, pink: 0xff8194, ink: 0x321d33,
}

// The face rig is shared by the island, rescue and flight poses.
export function makeFace(head: Group, ball: Models['ball']) {
  const { orange, cream, pink, ink } = coat
  ball(head, orange, 0, 0.12, 0, 0.75, 0.65, 0.59)
  // Fit a tapered blaze directly to the curved forehead.
  const blaze = ball(head, cream, 0, 0.12, 0, 0.75, 0.65, 0.59)
  blaze.geometry = blaze.geometry.clone()
  const vertices = blaze.geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i)
    const x = vertices.getX(i) * (0.15 + 0.15 * (1 - y) ** 2)
    const z = -Math.sqrt(Math.max(0, 1 - x*x - y*y)) + vertices.getZ(i) * 0.022
    vertices.setXYZ(i, x, y, z)
  }
  blaze.geometry.computeVertexNormals()
  const mouth = ball(head, 0x73223b, 0, -0.212, -0.594, 0.237, 0.144, 0.132)
  const tongue = ball(head, pink, 0, -0.288, -0.716, 0.107, 0.138, 0.071)
  const eyes: Group[] = [], brows: Group[] = []
  for (const s of [-1, 1]) {
    // Layer short, swept cheek tufts under the mask.
    ball(head, 0xffa335, s*0.56, -0.047, 0.067, 0.255, 0.134, 0.27).rotation.z = s*0.28
    ball(head, cream, s*0.49, -0.16, -0.135, 0.277, 0.137, 0.275).rotation.z = s*0.39
    ball(head, cream, s*0.318, -0.149, -0.304, 0.319, 0.189, 0.218).rotation.z = s*0.24
    ball(head, cream, s*0.149, -0.084, -0.571, 0.226, 0.157, 0.209).rotation.z = s*0.13
    ball(head, 0xf98b80, s*0.496, -0.004, -0.436, 0.108, 0.057, 0.054).rotation.y = -s*0.55
    for (let i = 0; i < 2; i++) {
      ball(head, 0xb77151, s*(0.201 + i*0.061), -0.103 + 0.04*i, -0.776 + i*0.025, 0.013, 0.014, 0.013)
    }
    const eye = new Group(), brow = new Group()
    eye.position.set(s*0.359, 0.158, -0.5)
    brow.position.set(s*0.367, 0.365, -0.447)
    eye.rotation.y = brow.rotation.y = -s*0.42
    eyes.push(eye)
    brows.push(brow)
    head.add(eye, brow)
    ball(eye, ink, 0, 0, 0, 0.126, 0.151, 0.091)
    ball(eye, 0x8c4930, 0, -0.032, -0.035, 0.104, 0.106, 0.068)
    ball(eye, 0x291832, 0, 0.01, -0.061, 0.095, 0.107, 0.062)
    ball(eye, 0xffffff, 0.042, 0.06, -0.112, 0.037, 0.041, 0.022)
    ball(eye, 0xffecc8, -0.045, -0.061, -0.107, 0.017, 0.016, 0.013)
    ball(brow, cream, 0, 0, 0, 0.109, 0.047, 0.049)
  }
  ball(head, ink, 0, 0.01, -0.772, 0.146, 0.099, 0.101)
  ball(head, 0x97627a, 0.036, 0.054, -0.857, 0.045, 0.019, 0.014)
  ball(head, 0xffad48, 0.024, 0.717, -0.069, 0.176, 0.132, 0.114).rotation.z = 0.6
  ball(head, orange, -0.087, 0.708, -0.065, 0.166, 0.086, 0.137).rotation.z = -0.37

  return (time: number, blink: number, pant: number, yawn: number, wink = 0) => {
    for (let i = 0; i < eyes.length; i++) {
      const close = Math.max(blink, yawn, i === 0 ? wink : -wink)
      const eye = eyes[i]
      eye.scale.y = 1 - 0.86 * close
      eye.rotation.z = (i ? -1 : 1) * (0.08 + close * 0.18)
      for (let j = 1; j < eye.children.length; j++) eye.children[j].visible = close < 0.62
      brows[i].position.y = 0.377 + 0.038 * pant - 0.045 * close
      brows[i].rotation.z = (i ? -1 : 1) * (0.15 + 0.3 * pant)
    }
    mouth.position.y = -0.194 - 0.084 * yawn
    mouth.scale.set(0.223 - yawn * 0.05, 0.09 + 0.052 * pant + yawn * 0.12, 0.132)
    tongue.scale.y = 0.083 + pant * (0.068 + 0.022 * Math.sin(time * 15))
    tongue.position.y = -0.168 - tongue.scale.y * 0.79 - 0.19 * yawn
    tongue.rotation.z = 0.13 * pant * Math.sin(7 * time)
    tongue.visible = blink < 0.99 || pant > 0.1
  }
}
