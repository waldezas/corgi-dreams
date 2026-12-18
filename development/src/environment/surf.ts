import {
  AdditiveBlending, BoxGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D,
  OctahedronGeometry, SphereGeometry, TorusGeometry,
} from 'three'
import { ahead, ramps, rings, routes } from '../config/course'
import { neonPlatforms, surfing as cfg } from '../config/game'
import { platformColors } from './platform-colors'
import { elevation } from '../flight/physics'
import type { Session } from '../core/session'

export function makeSurf() {
  const root = new Group()
  const hoop = new TorusGeometry(cfg.ringRadius, 0.13, 10, 64)
  const inner = new TorusGeometry(cfg.ringRadius - 0.19, 0.045, 8, 64)
  const crystal = new OctahedronGeometry(0.31)
  const gold = new MeshStandardMaterial({ color: 0xffae28, emissive: 0xb05112, roughness: 0.4 })
  const light = new MeshBasicMaterial({ color: 0xfffee1 })
  const gates = rings.map(([at, x]) => {
    const g = new Group()
    g.add(new Mesh(hoop, gold), new Mesh(inner, light))
    for (let i = 0; i < 8; i++) {
      const jewel = new Mesh(crystal, light)
      const a = i * Math.PI / 4
      jewel.position.set(Math.sin(a) * cfg.ringRadius, Math.cos(a) * cfg.ringRadius, 0)
      jewel.rotation.z = -a
      jewel.scale.y = i % 2 ? 1 : 1.6
      g.add(jewel)
    }
    g.position.set(x, elevation(at, x), 0)
    root.add(g)
    return g
  })

  // Small scalloped banks mark the climb. Both sides of a fork lead back to the course.
  const pieces: { at: number; x: number; y: number[]; w: number; h: number; color: number }[] = []
  for (const [from, to, x] of ramps) {
    for (let d = from; d < to; d += 1.55) {
      const edge = Math.min(1, (d - from + 3) / 9, (to - d + 3) / 9)
      const width = cfg.rampWidth * edge
      const base = routes.map((_,level)=>elevation(d,x,level)-cfg.rampClearance)
      pieces.push({ at: d, x, y: base, w: width, h: 0.92, color: 0x9de6ff })
      for (const side of [-1, 1]) {
        pieces.push({ at: d, x: x + side * width * 0.82, y: base.map(y=>y+0.18),
          w: (1.34 + 0.43 * Math.sin(d + side)) * edge, h: 1.11 + 0.32 * Math.sin(d + side), color: 0xfff6ff })
      }
    }
  }
  const banks = new InstancedMesh(new SphereGeometry(1, 16, 10),
    new MeshStandardMaterial({ roughness: 1 }), pieces.length)
  banks.frustumCulled = false
  root.add(banks)
  // Flat panels and luminous rails share the same route as the cloud ramps.
  const platformLanes = platformColors(ramps.length)
  const laneCount = neonPlatforms.lanes
  const segments: {at:number; x:number; span:number; y:number; angle:number; colors:number[]}[]=[]
  for(const [platform,[from,to,x]] of ramps.entries()){
    for(let d=from;d<to;d+=2){
      const span=Math.min(2,to-d)
      const y1=elevation(d,x,3)-cfg.rampClearance
      const y2=elevation(d+span,x,3)-cfg.rampClearance
      segments.push({at:d+span/2,x,span,y:(y1+y2)/2,angle:Math.atan2(y2-y1,span),colors:platformLanes[platform]})
    }
  }
  const tile=new BoxGeometry(1,1,1)
  const panels=new InstancedMesh(tile,new MeshBasicMaterial({color:0x211144}),segments.length)
  const rails=new InstancedMesh(tile,new MeshBasicMaterial({color:0x35eaff}),segments.length*2)
  rails.material.color.multiplyScalar(3)
  const halos=new InstancedMesh(tile,new MeshBasicMaterial({color:0x25aaff,transparent:true,opacity:.18,depthWrite:false,blending:AdditiveBlending}),segments.length*2)
  const bands=new InstancedMesh(tile,new MeshBasicMaterial(),segments.length*laneCount)
  for(let i=0;i<segments.length*laneCount;i++)bands.setColorAt(i,new Color())
  panels.frustumCulled=rails.frustumCulled=halos.frustumCulled=false
  bands.frustumCulled=false
  root.add(panels,bands,halos,rails)
  const part=new Object3D()
  const matrix = new Matrix4(), color = new Color()
  return { root, update(session: Session) {
    const p = session.view
    const neon=session.level===3
    banks.visible=!neon
    panels.visible=rails.visible=halos.visible=neon
    bands.visible=neon
    for (let i = 0; i < gates.length; i++) {
      const [at,x]=session.route.rings[i]
      const g = gates[i], d = ahead(at, p.distance)
      const crossed = session.ringAt[i]
      const t = crossed < 0 ? 0 : Math.max(0, p.time - crossed) / 0.48
      g.visible = d < cfg.ringRange && (crossed < 0 ? d > -4 : t < 1)
      if (!g.visible) continue
      g.position.set(x,elevation(at,x,session.level),-d)
      g.rotation.z = p.time * 0.38 + t * 1.6
      g.scale.setScalar(Math.min(1, (cfg.ringRange - d) / 20) *
        (crossed < 0 ? Math.min(1, (d + 4) / 4) : 1 + 5 * t * t))
    }
    if(neon){
      let n=0
      for(const segment of segments){
        const d=ahead(segment.at,p.distance)
        if(d < -16 || d > cfg.rampRange)continue
        part.rotation.set(segment.angle,0,0)
        part.position.set(segment.x,segment.y,-d)
        part.scale.set(cfg.rampWidth*2,.24,segment.span)
        part.updateMatrix()
        panels.setMatrixAt(n,part.matrix)
        const laneWidth=(cfg.rampWidth*2-.6)/laneCount
        for(let b=0;b<laneCount;b++){
          part.position.x=segment.x+(b-(laneCount-1)/2)*laneWidth
          part.position.y=segment.y+.13
          part.scale.set(laneWidth-.035,.035,segment.span)
          part.updateMatrix()
          bands.setMatrixAt(n*laneCount+b,part.matrix)
          const wake=Math.exp(-Math.abs(d)*.07)
          bands.setColorAt(n*laneCount+b,color.setHex(segment.colors[b]).multiplyScalar(1+wake*1.6))
        }
        for(const [j,side] of [-1,1].entries()){
          part.position.x=segment.x+side*(cfg.rampWidth-.15)
          part.position.y=segment.y+.18
          part.scale.set(.18,.16,segment.span)
          part.updateMatrix()
          rails.setMatrixAt(n*2+j,part.matrix)
          part.scale.set(.8,.65,segment.span)
          part.updateMatrix()
          halos.setMatrixAt(n*2+j,part.matrix)
        }
        n++
      }
      panels.count=n
      rails.count=halos.count=n*2
      bands.count=n*laneCount
      bands.instanceColor!.needsUpdate=true
      panels.instanceMatrix.needsUpdate=rails.instanceMatrix.needsUpdate=halos.instanceMatrix.needsUpdate=bands.instanceMatrix.needsUpdate=true
      return
    }
    let count = 0
    for (const b of pieces) {
      const d = ahead(b.at, p.distance)
      if (d < -16 || d > cfg.rampRange) continue
      const scale = Math.min(1, (cfg.rampRange - d) / 24)
      matrix.makeScale(b.w * scale, b.h * scale, 2.85 * scale).setPosition(b.x, b.y[session.level], -d)
      banks.setMatrixAt(count, matrix)
      banks.setColorAt(count++, color.setHex(b.color))
    }
    banks.count = count
    banks.instanceMatrix.needsUpdate = true
    if (banks.instanceColor) banks.instanceColor.needsUpdate = true
  } }
}
