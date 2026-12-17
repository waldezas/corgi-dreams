import { neon } from './neon'
import { cybercity } from './cybercity'
import { jacket } from '../characters/jacket'
import { sunglasses } from '../characters/sunglasses'
import { lambFactory } from '../characters/lamb'
import { variety } from '../config/home'
import { seasons } from './seasons'
import { makeRainbow } from '../effects/rainbow'
import { landmarks } from './landmarks'
import { makeShow } from '../characters/show'
import { zones } from '../config/zones'
import { Color } from 'three'
import {
  Box3, DirectionalLight, Fog, HemisphereLight, InstancedMesh, Mesh, Points, Scene,
  type PerspectiveCamera,
} from 'three'
import { Models } from '../characters/models'
import { makeFollowers } from '../characters/followers'
import { ahead, sheep } from '../config/course'
import { pickup, visual } from '../config/game'
import { sheepY, type Session } from '../core/session'
import { makeSurf } from './surf'
import { makeEncounters } from '../effects/encounters'
import { Sparkles } from '../effects/sparkles'
import { makeSky } from './sky'
import { makeScenery } from './scenery'
import { makeWinds } from './wind'

export class World {
  readonly scene = new Scene()
  readonly sparkles = new Sparkles()
  private models = new Models()
  private landmarks = landmarks(this.models)
  private season=seasons(this.models)
  private rainbow=makeRainbow()
  private neon=neon()
  private city=cybercity()
  private corgi = this.models.corgi()
  private jacket=jacket(this.corgi.body)
  private sunglasses=sunglasses(this.corgi.head)
  readonly show = makeShow(this.models,this.corgi)
  private sky
  private light = new HemisphereLight(0xfff3fb, 0xffc3e6, 1.8)
  private color = new Color()
  private template=this.models.sheep()
  private lamb=lambFactory(this.template)
  private herd = sheep.map((_,i) => this.lamb(variety(i)))
  private followers = makeFollowers(this.template)
  private scenery = makeScenery()
  private winds = makeWinds()
  private surf = makeSurf()
  private encounters = makeEncounters()
  feedback = { hug: false, poof: false }
  following = 0
  visibleSheep = 0
  particles = 0

  constructor(private readonly camera: PerspectiveCamera) {
    this.scene.fog = new Fog(visual.fog, visual.fogNear, visual.fogFar)
    const sun = new DirectionalLight(0xffecc8, 2.45)
    sun.position.set(6, 9, 3)
    const rim = new DirectionalLight(0xffc2ae, 2.1)
    rim.position.set(2, 4, -7)
    this.sky = makeSky(camera)
    this.scene.add(this.rainbow.mesh,this.neon.root,this.city.root,this.season.root,this.landmarks.root,this.sky, this.light, sun, rim,
      this.surf.root, this.encounters.root, this.scenery.mesh, this.winds.root, this.sparkles.points, this.corgi.root, this.followers.mesh, ...this.herd)
  }

  update(session: Session, height: number, reduced = false) {
    const p = session.view
    const friend = session.flock.visible[0]
    this.corgi.update(p, friend ? friend.hug * (friend.serial % 2 ? -1 : 1) : 0, friend?.turn, reduced)
    this.jacket.visible=session.level===3
    this.sunglasses.visible=session.level===3
    this.neon.update(p,session.level===3)
    this.city.update(p,session.level===3)
    this.landmarks.update(p,reduced,session.level)
    this.show.update(p,reduced)
    const [,fog,light,sky]=zones[session.level]
    this.scene.fog!.color.setHex(fog)
    this.color.copy(this.scene.fog!.color).convertLinearToSRGB()
    this.scenery.mesh.material.uniforms.fogTint.value.set(this.color.r,this.color.g,this.color.b)
    this.light.color.setHex(light)
    this.sky.material.uniforms.zone.value = sky
    this.rainbow.update(session)
    this.scenery.mesh.material.uniforms.season.value=session.level===3 ? (this.season.update(p,session.level,reduced),1) : this.season.update(p,session.level,reduced)
    this.scenery.update(p.distance, this.camera)
    this.winds.update(p,session.level)
    this.surf.update(session)
    this.feedback = this.encounters.update(session)
    this.particles = this.sparkles.update(p, height)
    this.following = this.followers.update(session.flock, p, this.camera.aspect,session.level===3)
    this.visibleSheep = this.following
    for (let i = 0; i < sheep.length; i++) {
      const [at, x] = session.route.sheep[i]
      const model = this.herd[i]
      model.pixelate(session.level===3)
      const d = ahead(at, p.distance)
      model.visible = d < visual.sheepRange && d > -visual.behind && session.collectedAt[i] < 0 && session.missedAt[i] < 0
      if (!model.visible) continue
      this.visibleSheep++
      model.animate(reduced?0:p.time+i)
      model.position.set(x, sheepY(i, p.time,session.level), -d)
      model.scale.setScalar(Math.min(pickup.maxScale, 1 + d * pickup.distanceScale)
        * Math.min(1, (visual.sheepRange - d) / visual.sheepFade))
      model.rotation.set(0, Math.sin(p.time + i) * 0.29, Math.sin(i + p.time * 2) * 0.13)
    }
  }

  // Measure projected vertices rather than guessing from the bounding sphere.
  framing() {
    const bounds = new Box3()
    this.corgi.body.traverseVisible(m => {
      if (!(m instanceof Mesh)) return
      const pos = m.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const point = m.position.clone().fromBufferAttribute(pos, i)
        bounds.expandByPoint(point.applyMatrix4(m.matrixWorld).project(this.camera))
      }
    })
    return {
      centerX: 0.5 + (bounds.max.x + bounds.min.x) / 4,
      center: 0.5 - (bounds.max.y + bounds.min.y) / 4,
      size: (bounds.max.y - bounds.min.y) / 2,
    }
  }

  dispose() { disposeScene(this.scene) }
}

export function disposeScene(scene: Scene) {
  const resources = new Set<{ dispose(): void }>()
  scene.traverse(m => {
    if (!(m instanceof Mesh || m instanceof Points)) return
    resources.add(m.geometry)
    if (m instanceof InstancedMesh) resources.add(m)
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      resources.add(mat)
      if ('map' in mat && mat.map && typeof mat.map === 'object' && 'dispose' in mat.map)
        resources.add(mat.map as {dispose():void})
    }
  })
  resources.forEach(r => r.dispose())
  scene.clear()
}
