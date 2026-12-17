import { BoxGeometry, CanvasTexture, Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, SRGBColorSpace } from 'three'
import { length } from '../config/course'
import type { Pose } from '../flight/physics'

// Each side has a repeating district with solid towers, window lights and signs.
export function cybercity() {
  const root=new Group()
  const geometry=new BoxGeometry(1,1,1)
  const buildings=new InstancedMesh(geometry,new ShaderMaterial({
    uniforms:{},
    vertexShader:`
      varying vec2 uvFace;
      varying vec3 localNormal;
      void main(){
        uvFace=uv;
        localNormal=normal;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 uvFace;
      varying vec3 localNormal;
      void main(){
        vec3 base=vec3(.035,.025,.095);
        vec2 cell=fract(uvFace*vec2(4.,12.));
        float windowLight=step(.16,cell.x)*step(cell.x,.72)*step(.18,cell.y)*step(cell.y,.52);
        float front=step(.5,abs(localNormal.z));
        float stripe=step(.93,fract(uvFace.y*12.));
        gl_FragColor=vec4(pow(base+front*windowLight*vec3(.04,.18,.23)+stripe*vec3(.08,.02,.12),vec3(2.2)),1.);
      }`
  }),48)
  const signs=new InstancedMesh(geometry,new MeshBasicMaterial(),48)
  const highlights=new InstancedMesh(geometry,new MeshBasicMaterial(),96)
  const cars=new InstancedMesh(geometry,new MeshBasicMaterial({color:0xa43add}),32)
  const carLights=new InstancedMesh(geometry,new MeshBasicMaterial({color:0x40f5ff}),32)
  const lamps=new InstancedMesh(geometry,new MeshBasicMaterial({color:0x52eeff}),48)
  lamps.material.color.multiplyScalar(3)
  signs.material.color.multiplyScalar(2.5)
  highlights.material.color.multiplyScalar(3)
  carLights.material.color.multiplyScalar(3)
  buildings.frustumCulled=signs.frustumCulled=highlights.frustumCulled=false
  const color=new Color(),obj=new Object3D()
  for(let i=0;i<48;i++){
    const hue=i%3===0?0xff388f:i%3===1?0x23dbff:0xffae59
    signs.setColorAt(i,color.setHex(hue))
    highlights.setColorAt(i*2,color.setHex(hue))
    highlights.setColorAt(i*2+1,color.setHex(hue))
  }
  cars.frustumCulled=carLights.frustumCulled=false
  lamps.frustumCulled=false
  root.add(buildings,signs,highlights,cars,carLights,lamps)
  // Original vector-style posters are painted locally onto one reusable texture.
  const canvas=document.createElement('canvas')
  canvas.width=1024; canvas.height=512
  const ctx=canvas.getContext('2d')!
  const bg=ctx.createLinearGradient(0,0,1024,512)
  bg.addColorStop(0,'#170c38'); bg.addColorStop(1,'#651653')
  ctx.fillStyle=bg; ctx.fillRect(0,0,1024,512)
  ctx.strokeStyle='#38eaff';ctx.lineWidth=12;ctx.strokeRect(12,12,1000,488)
  ctx.fillStyle='#ffba46';ctx.beginPath();ctx.ellipse(315,262,118,126,0,0,Math.PI*2);ctx.fill()
  ctx.beginPath();ctx.moveTo(204,200);ctx.lineTo(211,72);ctx.lineTo(292,158);ctx.fill()
  ctx.beginPath();ctx.moveTo(338,155);ctx.lineTo(418,72);ctx.lineTo(430,205);ctx.fill()
  ctx.fillStyle='#25132f';ctx.fillRect(205,218,220,43)
  ctx.strokeStyle='#27eeff';ctx.lineWidth=7;ctx.strokeRect(205,218,220,43)
  ctx.fillStyle='#fff4f3';ctx.beginPath();ctx.ellipse(678,266,126,108,0,0,Math.PI*2);ctx.fill()
  for(let i=0;i<9;i++){const a=i*Math.PI*2/9;ctx.beginPath();ctx.arc(678+99*Math.cos(a),266+76*Math.sin(a),40,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#312447';ctx.fillRect(625,227,106,82)
  ctx.fillStyle='#37f4ff';ctx.fillRect(642,244,20,12);ctx.fillRect(695,244,20,12)
  ctx.fillStyle='#ffcf50';ctx.font='bold 56px sans-serif';ctx.textAlign='center'
  ctx.fillText('DREAM CITY',512,70)
  ctx.fillStyle='#ff6fc5';ctx.font='bold 30px sans-serif';ctx.fillText('FLY TOGETHER',512,450)
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace
  const boardMaterial=new MeshBasicMaterial({map:texture})
  const boards=Array.from({length:4},()=>new Mesh(new PlaneGeometry(15,7.5),boardMaterial))
  root.add(...boards)
  return {root,update(p:Pose,active:boolean){
    root.visible=active
    if(!active)return
    const period=length/8
    for(let i=0;i<48;i++){
      const side=i%2?1:-1,row=Math.floor(i/2)
      const d=((row*period/24-p.distance)%period+period)%period
      const x=side*(26+(row%4)*4)
      const height=15+(row*7)%21,width=7+(row%3)*2
      const visible=d<175
      obj.position.set(x,-12+height/2,-d)
      obj.scale.set(visible?width:0,height,7)
      obj.updateMatrix()
      buildings.setMatrixAt(i,obj.matrix)
      // Signs sit just in front of the building face, with a bright edge.
      obj.position.set(x,-8+height*.56,-d+3.54)
      obj.scale.set(visible?width*.72:0,1.3,.06)
      obj.updateMatrix()
      signs.setMatrixAt(i,obj.matrix)
      for(let j=0;j<2;j++){
        obj.position.set(x+side*(width*.5-.1),-12+height/2,-d+3.57+j*.05)
        obj.scale.set(visible?.14:0,height,.04)
        obj.updateMatrix()
        highlights.setMatrixAt(i*2+j,obj.matrix)
      }
    }
    buildings.instanceMatrix.needsUpdate=true
    signs.instanceMatrix.needsUpdate=true
    highlights.instanceMatrix.needsUpdate=true
    for(let i=0;i<48;i++){
      const side=i%2?1:-1,row=Math.floor(i/2)
      const d=((row*period/24-p.distance)%period+period)%period
      obj.position.set(side*18,-5,-d)
      obj.scale.set(.16,12,.16);obj.updateMatrix();lamps.setMatrixAt(i,obj.matrix)
    }
    lamps.instanceMatrix.needsUpdate=true
    boards.forEach((board,i)=>{
      const d=((i*period/4+48-p.distance)%period+period)%period
      board.position.set(i%2?22:-22,12,-d)
      board.visible=d<155
    })
    for(let i=0;i<32;i++){
      const side=i%2?1:-1
      const d=((i*period/32-p.distance+(p.time*(i%2?7:-5))+period*20)%period)
      const x=side*(15+(i%4)*4)
      const y=5+(i%5)*3+Math.sin(p.time*.8+i)*.3
      obj.position.set(x,y,-d)
      obj.rotation.set(0,side*.12,0)
      obj.scale.set(2,.55,3.8)
      obj.updateMatrix()
      cars.setMatrixAt(i,obj.matrix)
      obj.position.y=y-.31
      obj.scale.set(2.1,.08,3.9)
      obj.updateMatrix()
      carLights.setMatrixAt(i,obj.matrix)
    }
    obj.rotation.set(0,0,0)
    cars.instanceMatrix.needsUpdate=carLights.instanceMatrix.needsUpdate=true
  }}
}
