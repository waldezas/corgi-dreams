import { Group, MathUtils } from 'three'
import { ahead } from '../config/course'
import { landmarksByLevel } from '../config/zones'
import { elevation, type Pose } from '../flight/physics'
import type { Models } from '../characters/models'

// Build the fixed set of landmarks once. Flying close wakes them up.
export function landmarks(models: Models,home=false) {
  const root = new Group()
  const ball = models.ball.bind(models)
  const art = landmarksByLevel.flatMap(group=>home?group.slice(0,1):group).filter(m=>m.region<6).map(({level,region,x,at})=>{
    const g = new Group(), crown = new Group()
    root.add(g)
    g.add(crown)
    g.position.set(x,elevation(at,x,level)-2,0)
    ball(g,0xffdef5,0,-0.5,0,2.1,0.72,1.66)
    for(const s of [-1,1]) ball(g,0xffecfb,s*1.35,-0.12,0,0.9,0.6,1)
    if(region<3) ball(g,[0xfffaf1,0x55ad77,0x8e5785][region],0,1.2,0,0.22,1.7,0.22)
    crown.position.y=2.53
    if(region===0){
      ball(crown,0xff5597,0,0,0,1.65,1.65,0.58)
      for(let j=0;j<20;j++){
        const a=j*0.49,r=0.07*j
        ball(crown,0xffecbc,r*Math.cos(a),r*Math.sin(a),0.56-0.1*r*r,0.21,0.21,0.13)
      }
    } else if(region===1){
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4
        ball(crown,0xff84ce,Math.sin(a),Math.cos(a),0,0.5,0.95,0.42).rotation.z=-a
      }
      ball(crown,0xffc333,0,0,0.32,0.81,0.81,0.45)
    } else if(region===2){
      for(let j=-1;j<=1;j++) ball(crown,0xaa68ee,j*1.09,1-Math.abs(j),0,1.32,1.55,1.26)
      for(let j=0;j<9;j++) ball(crown,0xffdf74,1.8*Math.sin(j*2.4),Math.cos(j*2.4)+0.4,1.16,0.14,0.25,0.14)
    } else if(region===3){
      ball(crown,0x654bbb,0,0,0,1,1.25,0.92)
      for(const s of [-1,1]){
        ball(crown,0xfff2ae,s*0.39,0.22,0.8,0.42,0.47,0.14)
        ball(crown,0x352255,s*0.39,0.22,0.94,0.17,0.25,0.1)
        ball(crown,0x9d87fe,s*1.28,0,0,0.97,0.42,0.42).rotation.z=s*0.42
      }
      ball(crown,0xffb232,0,-0.18,1,0.21,0.21,0.21)
    } else if(region===5){
      ball(crown,0xff7754,0,-.8,0,1.8,.46,.74)
      ball(crown,0x874966,0,.4,0,.08,1.42,.08)
      for(let i=0;i<11;i++) ball(crown,0xfff6d2,.6-i*.047,-.26+i*.18,0,.69-i*.055,.18,.18)
    } else {
      for(let j=-2;j<=2;j++){
        const gem=ball(crown,j%2?0x66ffde:0x9eceff,j*0.72,-1,0,0.48,2.48-Math.abs(j)*0.46,0.52)
        gem.rotation.z=-j*0.35
      }
    }
    return {g,crown,x,at,region,level}
  })
  return {root, art, update(p: Pose, reduced:boolean,selected:number){
    for(const {g,crown,x,at,region,level} of art){
      const d=ahead(at,p.distance)
      g.visible=level===selected && d<130 && d>-10
      if(!g.visible) continue
      g.position.z=-d
      const wake=1-MathUtils.smoothstep(Math.hypot(p.x-x,d*0.32),2,11)
      const motion=reduced?0:wake
      g.scale.setScalar(MathUtils.smoothstep(Math.hypot(p.x-x,d*0.25),2.2,5)*MathUtils.smoothstep(d,-10,-1)*MathUtils.smoothstep(130-d,0,28))
      crown.rotation.z=region===0?motion*4:0
      crown.scale.setScalar(region===1?0.57+0.65*motion:1)
      if(region===2) for(const [i,light] of crown.children.entries()){
        if(i>=3)light.position.y=0.4+Math.cos(i*2.4)+motion*(2+Math.sin(p.time*3+i))
      }
      if(region===3)crown.position.y=2.5+motion*3
      if(region===5)crown.rotation.z=reduced?0:Math.sin(p.time*2)*(.15+motion*.35)
      if(region===4)crown.rotation.y=motion*3
    }
  }}
}
