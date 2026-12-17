import { jacket } from '../characters/jacket'
import { sunglasses } from '../characters/sunglasses'
import { lambFactory } from '../characters/lamb'
import { landmarks } from './landmarks'
import { fleece } from '../config/home'
import { dream } from '../characters/dream'
import { snowFriend } from './snowman'
import { zones } from '../config/zones'
import {
  Color, DirectionalLight, HemisphereLight, InstancedMesh, MathUtils, Mesh,
  MeshStandardMaterial, Object3D, PerspectiveCamera, Scene, SphereGeometry,
} from 'three'
import { Models } from '../characters/models'
import { bedtime, residents, type Item } from '../config/home'
import { makeSky } from './sky'

// Batch the little tufts, petals and stepping stones by visibility group.
function cluster() {
  const part = new Object3D()
  const pieces: { color: Color, matrix: typeof part.matrix }[] = []
  return {
    add(color: number, x: number, y: number, z: number, w: number, h = w, d = w, tilt = 0) {
      part.position.set(x, y, z)
      part.scale.set(w, h, d)
      part.rotation.z = tilt
      part.updateMatrix()
      pieces.push({ color: new Color(color), matrix: part.matrix.clone() })
    },
    build() {
      const mesh = new InstancedMesh(new SphereGeometry(1, 18, 12), new MeshStandardMaterial(), pieces.length)
      pieces.forEach((v, i) => { mesh.setMatrixAt(i, v.matrix); mesh.setColorAt(i, v.color) })
      return mesh
    },
  }
}

function landscape() {
  const land = cluster(), flowers = cluster(), lamps = cluster(), sky = cluster()
  const ball = land.add
  ball(0x9264b2, 0, -1.32, 0, 4.52, 1.53, 3.67)
  ball(0xff9aba, 0, -0.88, 0, 4.73, 1.08, 3.82)
  ball(0x8fe6b5, 0, -0.48, 0, 4.89, 0.79, 3.97)
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18, x = Math.cos(a), z = Math.sin(a)
    ball(i % 2 ? 0x79d8bb : 0x83dec2, x * 4.47, -0.33, z * 3.54, 0.57, 0.36, 0.58)
    if (i % 3 === 1) ball(0xc285bf, x * 3.45, -1.25, z * 2.71, 0.55, 0.66, 0.54)
    if (Math.abs(x) < 0.28) continue
    const px = x * 4.04, pz = z * 3.15
    ball(0x37b9a1, px - 0.1, 0.21, pz, 0.09, 0.21, 0.1, 0.75)
    ball(0x60ce83, px + 0.11, 0.21, pz, 0.1, 0.24, 0.09, -0.7)
    const petal = i % 3 === 0 ? ball : flowers.add
    const y = 0.43 + 0.13 * Math.sin(i * 19)
    for (let j = 0; j < 5; j++) {
      const b = j * Math.PI * 0.4
      petal([0xfffaf0, 0xff679d, 0xffbc47][i % 3], px + 0.13 * Math.cos(b), y + 0.13 * Math.sin(b), pz, 0.105)
    }
    petal(0xffad31, px, y, pz + 0.09, 0.095)
  }
  for (let i = 0; i < 4; i++) {
    ball(0xffe6bb, Math.sin(i * 2) * 0.32, 0.25 - i * 0.074, 1.85 + i * 0.52, 0.48, 0.08, 0.24)
  }
  for (const s of [-1, 1]) {
    const x = s * 3, z = -1.56, height = s < 0 ? 2.6 : 2
    ball(0xa85963, x, 1, z, 0.22, 1.38, 0.22, -s * 0.11)
    ball(0xc26c72, x - s * 0.38, 1.51, z, 0.12, 0.75, 0.12, s * 0.93)
    for (let j = 0; j < 9; j++) {
      const b = j * 2.4
      ball((s < 0 ? [0xff83ac, 0xffaac2, 0xfa6097] : [0xbe7df1, 0xff98cb, 0xd79cfa])[j % 3],
        x + Math.cos(b) * 0.76, height + 0.58 * Math.sin(b), z + 0.36 * Math.sin(2 * b), 0.73, 0.8, 0.71)
    }
    for (let i = 0; i < 3; i++) ball(0x46be9d, x + s * (0.25 + 0.36 * i), 0.23, -0.76 + i * 0.32, 0.47, 0.63 - i * 0.09, 0.41)
    const lx = s * 2.25
    lamps.add(0x9a5271, lx, 0.53, 2.27, 0.067, 0.55, 0.067)
    lamps.add(0x943e78, lx, 1, 2.27, 0.29, 0.088, 0.29)
    lamps.add(0xffc33c, lx, 1.29, 2.27, 0.235, 0.31, 0.235)
    lamps.add(0xfff895, lx, 1.3, 2.31, 0.21, 0.24, 0.22)
    lamps.add(0xd23d79, lx, 1.57, 2.27, 0.34, 0.135, 0.34)
    lamps.add(0xffc641, lx, 1.75, 2.27, 0.085, 0.13, 0.085)
  }
  for (let i = 0; i < 140; i++) {
    const x = Math.sin(i * 13.42) * 30
    const y = -10 + 3 * Math.sin(0.52 * i) + 2.6 * Math.sin(x * 0.46)
    sky.add([0xffdbec, 0xf3cbff, 0xffeef6][i % 3], x, y, -17 - 11 * Math.cos(i * 19), 3.4, 2.2, 2.7)
  }
  return { land: land.build(), flowers: flowers.build(), lanterns: lamps.build(), sky: sky.build() }
}

export class Island {
  scene = new Scene()
  camera = new PerspectiveCamera(40, 1, 0.1, 120)
  private models = new Models()
  private sky=makeSky(this.camera,0.41)
  private snow=snowFriend(this.models)
  private bubble=dream(this.models)
  private dog = this.models.corgi()
  private jacket=jacket(this.dog.body)
  private sunglasses=sunglasses(this.dog.head)
  private lamb=lambFactory(this.models.sheep())
  private sheep = residents.map(() => this.lamb())
  private art = landscape()
  private baseColors=this.art.land.instanceColor!.clone()
  private souvenirs=landmarks(this.models,true).art
  private bow=cluster()
  private ribbon=this.makeBow()
  private makeBow(){
    for(const side of [-1,1])this.bow.add(0xff597b,.23*side,0,0,.24,.18,.1,side*.35)
    this.bow.add(0xffcc53,0,0,.06,.12)
    return this.bow.build()
  }
  private cushion = new Mesh(new SphereGeometry(1, 32, 18), new MeshStandardMaterial())
  private shadows = residents.map(() => {
    const shadow = cluster()
    shadow.add(0x58bd9f, 0, 0, 0, 0.54, 0.034, 0.45)
    return shadow.build()
  })
  private time = 0
  private settling = false

  constructor() {
    const sun = new DirectionalLight(0xffedc9, 2.15)
    sun.position.set(4, 7, 3)
    const rim = new DirectionalLight(0xffc5aa, 2.3)
    rim.position.set(-5, 6, -6)
    const nest = cluster()
    nest.add(0x5dc3a4, 0, 0.25, 0.12, 1.81, 0.09, 1.65)
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI / 9
      nest.add(0xfff5ef, 1.24 * Math.cos(a), 0.44, 1.09 * Math.sin(a) + 0.14, 0.39, 0.29, 0.39)
    }
    this.cushion.scale.set(1.43, 0.34, 1.3)
    this.cushion.position.set(0, 0.5, 0.16)
    this.ribbon.position.set(0,0.99,1.29)
    this.scene.add(this.ribbon)
    for(const {g} of this.souvenirs){
      g.position.set(-3.13,.37,-.76)
      g.scale.setScalar(.51)
      this.scene.add(g)
    }
    this.snow.root.position.set(-2.2,0.69,1.77)
    this.snow.root.scale.setScalar(0.55)
    this.bubble.root.position.set(2.29,2.29,0.84)
    this.scene.add(this.bubble.root,this.sky,this.snow.root, sun, rim, new HemisphereLight(0xfff5ff, 0xffb3dd, 1.9),
      ...Object.values(this.art), this.dog.root, this.cushion, nest.build(), ...this.sheep, ...this.shadows)
    this.dog.body.rotation.y = Math.PI
    this.dog.paws.forEach((p, i) => {
      p.position.x *= 0.63
      p.position.z = i % 2 ? 0.56 : -0.68
      p.rotation.y = i % 2 ? 0 : Math.PI
    })
  }

  theme(index:number){
    this.sky.material.uniforms.zone.value=zones[index][3]
    this.jacket.visible=index===3
    this.sunglasses.visible=index===3
    this.snow.root.visible=index===2
    for(const m of this.souvenirs)m.g.visible=index===m.level
    const land=this.art.land
    land.instanceColor!.copyArray(this.baseColors.array)
    if(index===2){
      const color=new Color()
      for(let i=0;i<land.count;i++){
        land.getColorAt(i,color)
        if(color.g>color.r)land.setColorAt(i,color.setHex(0xf2fbff))
      }
    }
    land.instanceColor!.needsUpdate=true
    this.art.land.material.color.setHex(index===2?0xd4eaff:zones[index][2])
    this.art.sky.material.color.setHex(zones[index][1])
  }

  resize(aspect: number) {
    this.camera.aspect = aspect
    const distance = Math.max(12.4, 10.6 / aspect)
    this.camera.position.set(0, 0.72 + distance * 0.31, distance)
    this.camera.lookAt(0, 0.72, 0)
    this.camera.updateProjectionMatrix()
  }

  enter(returned: boolean) {
    this.time = 0
    this.settling = returned
  }

  decorate(count: number, placed: Item[], found:number) {
    this.ribbon.visible=placed.includes('bow')
    let index=0
    for(const color of fleece.slice(1).filter((_,i)=>found&(1<<i)).concat(fleece[0])){
      const end=color===fleece[0]?this.sheep.length:index+1
      while(index<end)this.sheep[index++].dress(fleece.indexOf(color))
    }
    this.sheep.forEach((m, i) => { m.visible = this.shadows[i].visible = i < count })
    this.art.flowers.visible = placed.includes('flowers')
    this.art.lanterns.visible = placed.includes('lanterns')
    this.cushion.material.color.setHex(placed.includes('bed') ? 0xff539b : 0x9982fd)
  }

  update(dt: number) {
    const t = this.time += dt
    this.snow.wave(t)
    for(const m of this.souvenirs)m.crown.rotation.z=Math.sin(t*1.6)*.13
    const sleep = this.settling ? MathUtils.smootherstep(t, bedtime.delay, bedtime.delay + bedtime.settle) : 0
    this.bubble.root.visible=sleep>.45
    this.bubble.root.scale.setScalar(MathUtils.smoothstep(sleep,.45,1)*.71)
    this.bubble.update(t,document.body.classList.contains('reduced'))
    const { root, head, ears, tail, scarf } = this.dog
    root.position.y = 1.27 + Math.sin(t * 2.6) * 0.029 - sleep * 0.14
    head.position.y = 0.49 - 0.32 * sleep
    head.rotation.set(0.18 - sleep * 0.38, Math.sin(t * 1.43) * 0.32 * (1 - sleep), 0.12 * Math.cos(t * 1.8) + sleep * 0.24)
    ears[0].rotation.z = 0.41 + 0.49 * sleep
    ears[1].rotation.z = -ears[0].rotation.z
    tail.rotation.z = Math.sin(t * 7) * (1 - sleep)
    scarf.visible = false
    const blink = Math.max(sleep, Math.max(0, 1 - Math.abs(t % 4 - 3) * 9))
    this.dog.expression(t, blink, 0.76 * (1 - sleep), Math.sin(Math.PI * sleep))
    this.art.sky.position.x = Math.sin(t * 0.17) * 1.6
    this.sheep.forEach((m, i) => {
      if (!m.visible) return
      m.animate(t+i,sleep)
      const [x, z] = residents[i]
      const walk = Math.sin(t * 1.25 + i)*(1-sleep)
      m.scale.setScalar(0.53)
      const ground = -0.48 + 0.79 * Math.sqrt(1 - (x / 4.89) ** 2 - (z / 3.97) ** 2)
      m.position.set(x + 0.16 * walk, ground + 0.47 + 0.1 * Math.abs(Math.sin(t * 2.5 + i))*(1-sleep) - 0.075 * sleep, z)
      this.shadows[i].position.set(m.position.x, ground + 0.012, z)
      m.rotation.set(0, -Math.sign(x) * 0.58 + 0.27 * walk, walk * 0.12)
    })
    return sleep===1 && t<12 && Math.floor((t-.1)/2.8)>Math.floor((t-dt-.1)/2.8)
  }
}
