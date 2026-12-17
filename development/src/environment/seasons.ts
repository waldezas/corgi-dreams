import { landmarksByLevel } from '../config/zones'
import { ahead,length } from '../config/course'
import { Color, Group, InstancedMesh, MathUtils, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry } from 'three'
import { seeded } from './random'
import { snowFriend } from './snowman'
import type { Models } from '../characters/models'
import type { Pose } from '../flight/physics'

export function seasons(models:Models){
  const root=new Group(), rand=seeded(9128)
  const ground=new Mesh(new PlaneGeometry(480,380),new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{travel:{value:0},ice:{value:0},blend:{value:0}},
    vertexShader:`varying vec3 v;
    void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying vec3 v;uniform float travel,ice,blend;
    void main(){
      float z=(travel-v.z)*6.2831853/${length}.;
      float x=v.x+sin(z*15.)*8.;
      float waves=sin(z*533.+sin(v.x*.37)*2.)+sin(z*758.+v.x*.25);
      vec3 sea=mix(vec3(.09,.62,.78),vec3(.39,.89,.86),.5+.45*sin(z*36.+v.x*.05));
      sea+=.26*smoothstep(1.63,2.,waves);
      vec3 river=mix(vec3(.54,.82,.99)+.015*waves+.04*sin(z*36.+v.x*.16),vec3(.95,.96,1.),smoothstep(10.,12.,abs(x)));
      gl_FragColor=vec4(mix(sea,river,ice),blend*(1.-smoothstep(69.,163.,-v.z)));
    }`,
  }))
  ground.rotation.x=-Math.PI/2
  ground.position.set(0,-11,-124)
  ground.renderOrder=1
  root.add(ground)
  const terrain=new InstancedMesh(new SphereGeometry(1,12,9),new MeshStandardMaterial({transparent:true}),1300)
  terrain.frustumCulled=false
  root.add(terrain)
  const pose=new Object3D(), color=new Color()
  const pieces:{x:number,y:number,d:number,w:number,h:number,l:number,c:number,snow:number}[]=[]
  function add(x:number,y:number,d:number,w:number,h:number,l:number,c:number,snow=c){
    pieces.push({x,y,d,w,h,l,c,snow})
  }
  for(const s of [-1,1]){
    for(let i=0;i<17;i++){
      const d=i*12, x=s*(48+rand()*39),h=19+rand()*24
      add(x,-11,d,19,h,18,0x679da8,0x899fcf)
      add(x,-11+h*.8,d,11,h*.24,11,0xf2ffff)
    }
    for(let i=0;i<26;i++){
      const d=i*8,x=s*(29+rand()*11)
      add(x,-11,d,15,4,10,0x5cbd94,0xecfdff)
      for(let j=0;j<5;j++){
        const a=x+rand()*12-6, z=d+rand()*6, h=2+rand()*6
        add(a,-7,z,1.9,h,2,0x188972,0x5094ab)
        add(a,-7+h*.55,z,1.6,h*.55,1.7,0x61d577,0xf7ffff)
      }
      add(s*(18+rand()*8),-10,d,5,1.8,5,0xa0e6bb,0xffffff)
    }
    for(let i=0;i<10;i++){
      const x=s*(28+rand()*24), d=i*21, y=2+rand()*10
      add(x,y,d,12,1,16,0xfffcfa)
      for(let j=0;j<7;j++)add(x+rand()*15-7,y+rand()*3,d+rand()*5,4,2+rand()*3,5,0xfffcff)
    }
  }
  const flakes=new InstancedMesh(new SphereGeometry(1,6,4),new MeshStandardMaterial({transparent:true,color:0xffffff}),240)
  flakes.frustumCulled=false
  root.add(flakes)
  const friends=landmarksByLevel[2].map(()=>snowFriend(models))
  root.add(...friends.map(f=>f.root))
  const cold=new Color()
  return {root,update(p:Pose,level:number,reduced:boolean){
    const smooth=MathUtils.smoothstep
    const blend=level===1 || level===2?1:0
    const ice=level===2?1:0
    ground.material.uniforms.blend.value=terrain.material.opacity=blend
    ground.material.uniforms.ice.value=ice
    ground.material.uniforms.travel.value=p.distance
    flakes.renderOrder=2
    flakes.material.opacity=blend*ice
    // Warm up both batches on the first frame so switching regions never compiles a shader.
    root.visible=blend>0 || p.time===0
    if(!root.visible)return blend
    let n=0
    for(const piece of pieces){
      const d=(piece.d*length/(8*208)-p.distance+length)% (length/8)-32
      if(d>155)continue
      const shore=piece.y<0 && Math.abs(piece.x)<48
      pose.position.set(piece.x+(shore?Math.sign(piece.x)*(1-ice)*(9+6*Math.cos(piece.d*.068)):0),piece.y,-d)
      pose.scale.set(piece.w,piece.h,piece.l)
      pose.updateMatrix()
      terrain.setMatrixAt(n,pose.matrix)
      terrain.setColorAt(n++,color.setHex(piece.c).lerp(cold.setHex(piece.snow),ice))
    }
    terrain.count=n
    terrain.instanceMatrix.needsUpdate=true
    terrain.instanceColor!.needsUpdate=true
    for(let i=0;i<flakes.count;i++){
      const t=reduced?0:p.time
      pose.position.set(p.x+29*Math.sin(i*53)+Math.sin(t+i),p.y+17-(i*17.67+t*1.8)%30,6-(i*4.137-p.distance+length)%(length/34))
      pose.scale.setScalar(0.035+(i%5)*0.018)
      pose.updateMatrix()
      flakes.setMatrixAt(i,pose.matrix)
    }
    flakes.instanceMatrix.needsUpdate=true
    friends.forEach((f,i)=>{
      const {at,x}=landmarksByLevel[2][i]
      const d=ahead(at,p.distance)
      f.root.visible=level===2 && d>-12 && d<115
      f.root.position.set(x,p.y-2,-d)
      const clear=smooth(Math.hypot(p.x-f.root.position.x,d*.42),1.2,4.8)
      f.root.scale.setScalar(clear*2.15*smooth(d,-12,1)*smooth(115-d,0,45))
      f.wave(reduced?0:p.time)
    })
    return blend
  }}
}
