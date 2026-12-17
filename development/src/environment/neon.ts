import { AdditiveBlending, Color, Group, Mesh, PlaneGeometry, PointLight, OctahedronGeometry, ShaderMaterial, InstancedMesh, BoxGeometry, MeshBasicMaterial, Object3D } from 'three'
import { length } from '../config/course'
import type { Pose } from '../flight/physics'

// A bounded, repeating luminous grid and skyline.
export function neon(){
  const root=new Group()
  const ground=new Mesh(new PlaneGeometry(400,350),new ShaderMaterial({
    uniforms:{travel:{value:0},player:{value:0}}, depthWrite:true,
    vertexShader:`varying vec3 world; void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 world; uniform float travel,player; void main(){
      float z=world.z-travel;
      vec2 coords=vec2(world.x,z)/(${length}./220.);
      vec2 distanceToLine=abs(fract(coords+.5)-.5);
      // Smooth each line over the screen pixels it covers and fade lines
      // that become too dense to resolve near the horizon.
      vec2 pixel=max(fwidth(coords),vec2(.0001));
      vec2 lines=(1.-smoothstep(vec2(.018),vec2(.018)+pixel,distanceToLine))
        *(1.-smoothstep(vec2(.25),vec2(.6),pixel));
      float line=max(lines.x,lines.y);
      float horizon=1.-smoothstep(80.,160.,-world.z);
      float wake=exp(-abs(world.z)*.065)*exp(-abs(world.x-player)*.06);
      gl_FragColor=vec4(mix(pow(vec3(.035,.01,.095),vec3(2.2)),vec3(.04,.83,1.)*(1.+wake*1.8),line*horizon),1.);
    }`
  }))
  ground.rotation.x=-Math.PI/2
  ground.position.set(0,-12,-110)
  root.add(ground)
  const towers=new InstancedMesh(new BoxGeometry(1,1,1),new MeshBasicMaterial({color:0x9b2af0,wireframe:true}),80)
  towers.frustumCulled=false
  // The wireframe skyline sits behind the solid city blocks.
  root.add(towers)
  const obj=new Object3D()
  // A low-resolution silhouette, assembled from shared luminous blocks.
  const rows = [5,7,5,3]
  const count=20
  const clouds=new InstancedMesh(new BoxGeometry(1,1,1),new MeshBasicMaterial(),count*rows.length)
  clouds.frustumCulled=false
  const tint=new Color()
  for(let i=0;i<count*rows.length;i++)clouds.setColorAt(i,tint.setHex([0x8c4ac9,0xc17aed,0x6fdcf2,0xef88cf][Math.floor(i/rows.length)%4]))
  root.add(clouds)
  const distant=new InstancedMesh(new BoxGeometry(1,1,1),new MeshBasicMaterial({color:0x493a79}),48)
  distant.frustumCulled=false
  root.add(distant)
  const wake=new Mesh(new PlaneGeometry(4,8),new ShaderMaterial({
    transparent:true,blending:AdditiveBlending,depthWrite:false,
    uniforms:{intensity:{value:1.6}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float intensity;void main(){
      vec2 p=(vUv-.5)*2.;
      float edge=(1.-smoothstep(.75,1.,abs(p.x)))*(1.-smoothstep(.75,1.,abs(p.y)));
      float halo=exp(-dot(p*vec2(2.4,1.4),p*vec2(2.4,1.4))*2.5);
      float core=exp(-p.x*p.x*300.)*exp(-p.y*p.y*5.);
      gl_FragColor=vec4(vec3(.08,.75,1.)*intensity,(halo*.65+core*.8)*edge);
    }`
  }))
  wake.rotation.x=-Math.PI/2
  root.add(wake)
  const light=new PointLight(0x35dfff,8,14,2)
  const beacons=new InstancedMesh(new OctahedronGeometry(.6),new MeshBasicMaterial({color:0xfd58dc}),24)
  beacons.material.color.multiplyScalar(2.5)
  beacons.frustumCulled=false
  root.add(light,beacons)
  return {root,update(p:Pose,active:boolean){
    root.visible=active
    if(!active)return
    ground.material.uniforms.travel.value=p.distance
    ground.material.uniforms.player.value=p.x
    wake.position.set(p.x,p.y-.85,2)
    light.position.set(p.x,p.y-1,0)
    for(let i=0;i<24;i++){
      const period=length/8
      const d=((i*period/24-p.distance)%period+period)%period
      obj.position.set((i%2?1:-1)*13,1+Math.sin(p.time+i),-d)
      obj.rotation.set(0,p.time*.6+i,Math.PI/4)
      obj.scale.setScalar(1+Math.exp(-Math.abs(d)*.12)*.5)
      obj.updateMatrix()
      beacons.setMatrixAt(i,obj.matrix)
    }
    obj.rotation.set(0,0,0)
    beacons.instanceMatrix.needsUpdate=true
    for(let i=0;i<80;i++){
      const side=i%2?1:-1, row=Math.floor(i/2)
      const d=(row*length/40-p.distance+length)%length
      const x=side*(52+(row%4)*6),height=6+(row*13)%22
      obj.position.set(x,-12+height/2,-d)
      obj.scale.set(4+(row%3),height,5)
      obj.updateMatrix()
      towers.setMatrixAt(i,obj.matrix)
    }
    towers.instanceMatrix.needsUpdate=true
    for(let i=0;i<count;i++){
      const side=i%2?1:-1, row=Math.floor(i/2)
      const period=length/8
      const d=((row*period/10-p.distance)%period+period)%period
      const x=side*(15+(row%4)*5), y=8+(row%4)*3
      for(let j=0;j<rows.length;j++){
        obj.position.set(x,y+j*1.05,-d)
        obj.scale.set(rows[j]*1.25,1.05,1.5)
        obj.updateMatrix()
        clouds.setMatrixAt(i*rows.length+j,obj.matrix)
      }
    }
    clouds.instanceMatrix.needsUpdate=true
    // Broad banks beyond the traffic, moving more slowly than nearby clouds.
    for(let i=0;i<12;i++){
      const side=i%2?1:-1
      const drift=(p.distance*.08)%(length/8)
      const x=side*(45+(Math.floor(i/2)%3)*24)
      const z=-165-(Math.floor(i/2)%3)*22+drift*.12
      for(let j=0;j<4;j++){
        obj.position.set(x,19+(i%3)*7+j*1.6,z)
        obj.scale.set(rows[j]*3.2,1.6,4)
        obj.updateMatrix()
        distant.setMatrixAt(i*4+j,obj.matrix)
      }
    }
    distant.instanceMatrix.needsUpdate=true
  }}
}
