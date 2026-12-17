import {BoxGeometry, BufferGeometry, Color, DynamicDrawUsage, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, SphereGeometry} from 'three'
import {fleece} from '../config/home'

// A shared part layout drives every lamb. Each individual uses one draw call.
export function lambFactory(template:Group){
  const sphere=new SphereGeometry(1,16,12)
  const cube=new BoxGeometry(2,2,2)
  const material=new MeshStandardMaterial({roughness:.88})
  const palette=fleece.map(c=>new Color(c))
  const parts=template.children.map(part=>{
    if(!(part instanceof Mesh))throw Error('Missing lamb mesh')
    part.updateMatrix()
    return {name:part.name,base:part.matrix.clone(),side:Math.sign(part.position.x),color:part.material.color as Color}
  })
  const delta=new Matrix4()
  return (kind=0)=>{
    const mesh=new InstancedMesh<BufferGeometry>(sphere,material,parts.length)
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    function dress(index:number){
      kind=index
      parts.forEach(({color},i)=>mesh.setColorAt(i,color===parts[0].color?palette[kind]:color))
      mesh.instanceColor!.needsUpdate=true
    }
    dress(kind)
    parts.forEach(({base},i)=>mesh.setMatrixAt(i,base))
    function animate(time:number,sleep=0){
      const blink=Math.max(sleep,kind===2?.65:0,1-Math.abs(time%4-2)*9)
      const beat=Math.sin(time*(kind===3?7:4))*(1-sleep)
      for(let i=0;i<parts.length;i++){
        const {name,side,base}=parts[i]
        if(name==='ear')delta.makeRotationZ(side*(.21*beat-.48*sleep))
        else if(name==='hoof')delta.makeRotationX(side*.58*beat+sleep*.86)
        else if(name==='eye')delta.makeScale(1+.28*blink,1-.87*blink,1)
        else continue
        mesh.setMatrixAt(i,delta.premultiply(base))
      }
      mesh.instanceMatrix.needsUpdate=true
    }
    function pixelate(enabled:boolean){mesh.geometry=enabled?cube:sphere}
    return Object.assign(mesh,{dress,animate,pixelate})
  }
}
