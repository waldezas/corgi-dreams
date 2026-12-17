import { makeScarf } from './scarf'
import { coat, makeFace } from './face'
import { tricks } from './tricks'
import { Group, MathUtils, Mesh, MeshStandardMaterial, SphereGeometry } from 'three'
import { flight, visual } from '../config/game'
import type { Pose } from '../flight/physics'

// Shared within one scene. Local +Z points toward the chase camera.
export class Models {
  private sphere = new SphereGeometry(1, 24, 16)
  private small = new SphereGeometry(1, 12, 8)
  private materials = new Map<number, MeshStandardMaterial>()

  ball(parent: Group, color: number, x: number, y: number, z: number,
    width: number, height: number, depth: number) {
    if (!this.materials.has(color)) {
      this.materials.set(color, new MeshStandardMaterial({ color, roughness: 0.88 }))
    }
    const m = new Mesh(width < 0.24 ? this.small : this.sphere, this.materials.get(color))
    m.position.set(x, y, z)
    m.scale.set(width, height, depth)
    parent.add(m)
    return m
  }

  corgi() {
    const root = new Group(), body = new Group(), head = new Group()
    const { orange, tan, cream, pink } = coat
    const ball = this.ball.bind(this)
    root.add(body)
    body.add(head)
    head.position.set(0, 0.23, -0.7)
    // Lift the waist behind the ribcage and round the haunches.
    const coatMesh=ball(body, orange, 0, 0, 0.08, 0.69, 0.57, 0.99)
    const torso=coatMesh.geometry=this.sphere.clone()
    const pos=torso.attributes.position
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i),y=pos.getY(i)
      const waist=Math.exp(-((z-.24)**2)*14)
      pos.setX(i,pos.getX(i)*(1-.105*waist+.065*z))
      pos.setY(i,y+.086*waist*Math.max(0,-y))
    }
    torso.computeVertexNormals()
    ball(body, cream, 0, -0.2, 0.12, 0.64, 0.41, 0.92)
    const expression = makeFace(head, ball)
    const ears: Group[] = [], paws: Group[] = []
    for (const s of [-1, 1]) {
      const ear = new Group()
      head.add(ear)
      ears.push(ear)
      ear.position.set(s * 0.47, 0.46, 0)
      const outer = ball(ear, orange, 0, 0.22, 0, 0.29, 0.5, 0.165)
      // Taper the ear tips while keeping the bases round.
      const geo = this.sphere.clone()
      const vertices = geo.attributes.position
      for (let i = 0; i < vertices.count; i++) {
        vertices.setX(i, vertices.getX(i) * (1 - 0.43 * vertices.getY(i)))
      }
      geo.computeVertexNormals()
      outer.geometry = geo
      ball(ear, cream, 0, 0.22, -0.07, 0.235, 0.407, 0.115).geometry = geo
      ball(ear, pink, 0, 0.21, -0.103, 0.19, 0.37, 0.105).geometry = geo
      ball(ear, tan, 0, 0.27, 0.085, 0.195, 0.344, 0.087).geometry = geo
      ball(ear, cream, s * 0.02, 0.005, -0.18, 0.112, 0.114, 0.06)
      ball(body, 0xffae49, s * 0.568, 0.192, 0.316, 0.107, 0.089, 0.166).rotation.x = 0.42
      ball(body, cream, s * 0.34, -0.22, -0.39, 0.302, 0.346, 0.368)
      ball(body, orange, s * 0.325, -0.02, 0.63, 0.38, 0.47, 0.48)
      ball(body, cream, s * 0.265, -0.174, 0.83, 0.325, 0.32, 0.32)
      for (const back of [false, true]) {
        const paw = new Group()
        paws.push(paw)
        body.add(paw)
        paw.position.set(s * (back ? 0.426 : 0.62), -0.245, back ? 0.77 : -0.33)
        paw.rotation.y = s * (back ? 0.23 : 1.94)
        ball(paw, orange, 0, 0, 0.16, 0.193, 0.194, 0.325)
        ball(paw, cream, 0, 0, 0.425, 0.191, 0.193, 0.189)
        ball(paw, 0xd57674, 0, -0.035, 0.608, 0.079, 0.058, 0.018)
        for (let i = -1; i <= 1; i++) {
          ball(paw, pink, i * 0.073, 0.064 - Math.abs(i) * 0.02, 0.594, 0.031, 0.038, 0.018)
        }
      }
    }
    const tail = new Group()
    body.add(tail)
    tail.position.set(0, 0.11, 0.89)
    ball(tail, orange, 0, 0.155, 0.19, 0.172, 0.237, 0.176).rotation.x = 0.64
    ball(tail, cream, 0, 0.307, 0.275, 0.146, 0.173, 0.144)
    for (const s of [-1, 1]) {
      ball(tail, cream, s * 0.085, 0.303, 0.305, 0.09, 0.157, 0.114).rotation.z = -s * 0.53
    }
    const { knot: scarf, flutter } = makeScarf(body, ball)
    return { root, body, head, paws, ears, tail, scarf, expression, update(p: Pose, hug = 0, turn = -1, reduced = false) {
      const t = p.time
      const act = tricks(p, reduced)
      const side = p.side * (1 - Math.abs(hug))
      const face = visual.corgi
      root.position.set(p.x, p.y - 0.24 + visual.bob * Math.sin(t * visual.bobRate) + act.jump * 1.12, 0)
      body.rotation.set(MathUtils.degToRad(flight.pitch * p.pitch) + act.tilt * 0.55 - act.flip,
        MathUtils.degToRad(flight.yaw * p.bank - face.sideAngle * side) + act.wiggle * 0.26,
        MathUtils.degToRad(flight.bank * p.bank) + act.roll + act.wiggle * 0.18, 'YXZ')
      head.rotation.set(MathUtils.degToRad(face.chinLift) + act.look * 0.14 + act.yawn * 0.32 - act.tuck * 0.48,
        -side * MathUtils.degToRad(14 + face.glanceAngle * act.look) + 0.07 * Math.sin(t * 2.4) + act.shake * 0.37 - side * act.wave * 0.24,
        side * (act.look * 0.2 - act.wave * 0.48) + act.shake * 0.18, 'YXZ')
      const blink = Math.max(0, 1 - Math.abs(t % 4.6 - 2.4) * 9)
      expression(t, blink, (0.34 + act.look * 0.66) * (1 - act.yawn), act.yawn, act.wink * Math.sign(side))
      // Turn for a cheek nuzzle and wrap the nearer paw around the new arrival.
      const squeeze = hug * (0.92 + 0.08 * Math.cos(t * 13))
      const amount = Math.abs(hug)
      body.rotation.y = body.rotation.y * (1 - amount) + amount * turn * Math.PI - hug * 0.36
      body.rotation.z = body.rotation.z * (1 - amount) + squeeze * 0.09
      body.rotation.x *= 1 - amount
      head.rotation.y += squeeze * 0.84
      head.rotation.z += squeeze * 0.26
      head.position.x = -squeeze * 0.08
      head.position.y = 0.23 + amount * 0.17
      tail.rotation.z = Math.sin(t * 7) * (0.85 + 0.42 * act.wave) + squeeze * 0.68 + act.wiggle * 0.55
      flutter(reduced ? 0 : t, act.wind)
      for (let i = 0; i < ears.length; i++) {
        const twitch = reduced ? 0 : Math.max(0, Math.sin(t * 2.6 + i * 0.7)) ** 16
        ears[i].rotation.z = (i ? -1 : 1) * (0.44 + twitch * 0.22 + act.yawn * 0.37) + 0.12 * act.shake
        ears[i].rotation.x = act.wind * 0.85 + act.tuck * 0.47 + Math.sin(t * 6 + i) * 0.07
      }
      for (let i = 0; i < paws.length; i++) {
        const side = i < 2 ? -1 : 1
        const reach = i % 2 === 0 ? Math.max(0, -hug * side) : 0
        const wave = i % 2 === 0 ? Math.max(0, side * p.side) * act.wave * (1 - amount) : 0
        if (i % 2 === 0) {
          paws[i].position.x = side * 0.62
          paws[i].rotation.y = side * (1.94 + 0.44 * reach - wave * 1.63 + act.wind * 0.92)
          paws[i].position.z = -0.33 - reach * 0.77
          paws[i].position.y = -0.245 + reach * 0.32 + wave * 0.116
        }
        paws[i].rotation.z = wave * side * act.waveBeat * 0.69
        const rest = i % 2 === 0 ? 0.57 : 0.35
        const paddle = rest + act.jump * 0.64 + act.tuck * 0.95 + 0.32 * Math.sin(t * 5 + i * 2)
        paws[i].rotation.x = (1 - reach - wave) * (paddle * (1 - act.wind) + act.wind * 0.08)
          + reach * 0.87 - wave * (1.04 + act.waveBeat * 0.26)
      }
    } }
  }

  sheep(wool=0xfff8ec) {
    const g = new Group(), face = 0x594060
    const ball = this.ball.bind(this)
    ball(g, wool, 0, 0, 0, 0.82, 0.68, 0.68)
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5
      ball(g, wool, Math.cos(a) * 0.59, Math.sin(a) * 0.43, 0.02, 0.355, 0.34, 0.49)
    }
    ball(g, face, 0, 0, 0.57, 0.47, 0.44, 0.32)
    for (const s of [-1, 1]) {
      const ear = ball(g, face, 0.51 * s, 0.17, 0.62, 0.247, 0.132, 0.13)
      ear.rotation.z = 0.4 * s
      ear.name = 'ear'
      ball(g,0x211933,.19*s,.041,.86,.077,.102,.049).name='eye'
      ball(g,0xffffff,.19*s+.015,.061,.904,.027,.032,.014).name='eye'
      ball(g,0xf5a38c,.543*s,.18,.732,.13,.063,.029).rotation.z=.4*s
      ball(g,0x291e3c,.053*s,-.148,.874,.064,.021,.027).rotation.z=.29*s
      ball(g,face,.31*s,-.604,-.285,.105,.18,.126).name='hoof'
      ball(g, 0xff96aa, 0.31 * s, -0.091, 0.81, 0.074, 0.043, 0.04)
      ball(g, wool, 0.22 * s, 0.38, 0.656, 0.213, 0.171, 0.193)
      ball(g, face, 0.39 * s, -0.693, 0.18, 0.116, 0.212, 0.142).name = 'hoof'
    }
    ball(g, wool, 0,.08,-.671,.23,.22,.21)
    ball(g, 0xef637b, 0,-.372,.59,.395,.083,.192)
    ball(g, 0xffc444, 0,-.475,.797,.117,.127,.106)
    ball(g, 0xfff3bd, .043,-.43,.883,.028,.03,.019)
    ball(g, wool, 0, 0.446, 0.715, 0.23, 0.192, 0.177)
    ball(g, 0xfdb4b1, 0, -0.083, 0.90, 0.067, 0.045, 0.02)
    return g
  }
}
