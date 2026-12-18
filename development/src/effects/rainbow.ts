import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, Color, MathUtils } from 'three'
import { rainbow } from '../config/zones'
import type { Session } from '../core/session'

export function makeRainbow(){
  const geo=new BufferGeometry(), colors:number[]=[], indices:number[]=[]
  const palette=[0xff5182,0xff983d,0xffe041,0x68f7ac,0x42dfff,0x9581ff]
  for(const hue of palette){
    const color=new Color(hue)
    for(let i=0;i<=30;i++){
      const n=colors.length/4
      for(let j=0;j<2;j++)colors.push(color.r,color.g,color.b,1-i/31)
      if(i)indices.push(n-2,n-1,n,n-1,n+1,n)
    }
  }
  const pos=new Float32BufferAttribute(new Float32Array(colors.length/4*3),3)
  geo.setAttribute('position',pos)
  geo.setAttribute('color',new Float32BufferAttribute(colors,4))
  geo.setIndex(indices)
  const mesh=new Mesh(geo,new MeshBasicMaterial({side:DoubleSide,vertexColors:true,transparent:true,depthWrite:false,depthTest:false}))
  // Transparent terrain (order 1) and snow (order 2) must not paint over
  // this depth-independent reward trail after it has already been drawn.
  mesh.renderOrder=10
  mesh.frustumCulled=false
  return {mesh,update(s:Session){
    const p=s.view,t=p.time-s.rainbowAt
    mesh.material.opacity=0.93*MathUtils.smoothstep(t,0,.4)*(1-MathUtils.smoothstep(t,rainbow.seconds-1,rainbow.seconds))
    mesh.visible=mesh.material.opacity>0 || !p.time
    if(!mesh.material.opacity)return
    for(let i=0;i<=30;i++){
      const point=s.trail[(s.cursor+31-i)%31]
      for(let band=0;band<6;band++)for(let j=0;j<2;j++){
        pos.setXYZ(62*band+2*i+j,point.x+(band+j-3)*(.17+i*.003),point.y-.61-i*.015,i*.33)
      }
    }
    pos.needsUpdate=true
  }}
}
