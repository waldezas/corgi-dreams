import { lambFactory } from './lamb'
import { Group } from 'three'
import { block } from './props'
import type { Models } from './models'

// Miniature stage inside the thought cloud. Local +Z faces the viewer.
export function dream(models:Models){
  const root=new Group()
  const b=models.ball.bind(models)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    b(root,0xfffcff,1.31*Math.cos(a),0.63*Math.sin(a),0,0.64,0.54,0.21)
  }
  b(root,0xe2edff,0,0,0.05,1.71,0.97,0.2)
  b(root,0xffffff,-0.75,-1.13,0,0.21,0.18,0.13)
  b(root,0xffffff,-0.93,-1.49,0,0.12,0.12,0.12)
  b(root,0x68ce90,0,-0.61,0.31,1.53,0.16,0.32)
  for(const s of [-1,1]){
    block(root,0x995134,s*.24,-.31,.47,.105,.59,.09)
    block(root,0xd78c47,0,-.31+s*.11,.48,.78,.08,.08)
  }
  const pup=models.corgi()
  pup.scarf.visible=false
  pup.body.rotation.y=-1.87
  pup.head.rotation.y=-0.52
  pup.ears[0].rotation.z=.34
  pup.ears[1].rotation.z=-.34
  const lamb=lambFactory(models.sheep())
  const runners=[lamb(),pup.root,lamb()]
  root.add(...runners)
  function update(t:number,reduced:boolean){
    runners.forEach((m,i)=>{
      const u=reduced ? (i+.5)/3 : (t*.58+1-i/3)%1
      const x=u*3.1-1.55
      const hop=Math.max(0,1-x*x*1.53)
      m.position.set(x,-.29+hop*.84,.64)
      m.scale.setScalar(Math.min(1,u*7,(1-u)*7)*(i===1?.281:.308))
      m.rotation.z=-x*hop*.98
      if(i!==1)m.rotation.y=.77
    })
  }
  return {root,update}
}
