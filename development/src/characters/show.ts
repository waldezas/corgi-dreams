import { makeRig } from './rig'
import { block as box } from './props'
import { encore, makeEncore } from './encore'
import { Group, MathUtils, Quaternion, Euler, Mesh, ConeGeometry, MeshStandardMaterial } from 'three'
import type { Models } from './models'
import type { Pose } from '../flight/physics'

export const acts = ['Hello!', 'Cowboy concert', 'Santa paws', 'Magic show', 'Royal juggling', 'Pancake flip', ...encore]
export class Shuffle {
  index = -1
  start = -10
  private bag: number[] = []
  private previous: number[] = []
  private nextRound() {
    const list = acts.map((_, i) => i)
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    if (list.length > 1 && list[0] === this.index) {
      ;[list[0], list[1]] = [list[1], list[0]]
    }
    if (list.length > 2 && list.every((id, i) => id === this.previous[i])) {
      ;[list[1], list[2]] = [list[2], list[1]]
    }
    this.previous = list.slice()
    this.bag = list
  }
  play(time: number) {
    if (time - this.start < 4) return false
    if (!this.bag.length) this.nextRound()
    this.index = this.bag.shift()!
    this.start = time
    return true
  }
}

export function makeShow(models: Models, dog: ReturnType<Models['corgi']>) {
  const cue = new Shuffle()
  const b = models.ball.bind(models)
  const groups = acts.map(() => new Group())
  const rig = makeRig(dog,models)
  rig.stage.add(...groups)
  const headgear = acts.map(() => rig.wearable())
  const [, cowboy, santa, magician, royal, chef] = groups
  const red = 0xee2040, gold = 0xffc329, white = 0xfffbea, brown = 0x984121, dark = 0x392340
  const extra = makeEncore(models,dog,groups.slice(6),headgear.slice(6),rig)
  function hat(g: Group, color:number, trim:number) {
    b(g,color,0,1.05,0.7,1.09,0.095,0.76)
    b(g,color,0,1.28,0.7,0.63,0.48,0.54)
    b(g,trim,0,1.22,0.7,0.66,0.126,0.56)
  }
  hat(headgear[1],brown,gold)
  const guitar = new Group()
  cowboy.add(guitar)
  guitar.position.set(-0.15,-0.28,1.21)
  b(guitar,0xf88c29,-0.29,0,0,0.5,0.45,0.13)
  b(guitar,0xffac38,0.12,0,0,0.39,0.35,0.13)
  box(guitar,brown,0.86,0,0,1.25,0.18,0.14)
  box(guitar,brown,1.47,0,0,0.29,0.31,0.17)
  b(guitar,dark,0,0,0.128,0.15,0.15,0.024)
  for(const y of [-0.06,0,0.06]) box(guitar,white,0.53,y,0.155,1.83,0.014,0.01)
  b(headgear[2],red,0,1.29,0.69,0.66,0.58,0.54)
  b(headgear[2],red,0.41,1.6,0.68,0.55,0.24,0.3).rotation.z=-0.42
  b(headgear[2],white,0.95,1.31,0.72,0.21,0.21,0.21)
  b(headgear[2],white,0,1.03,0.7,0.81,0.18,0.68)
  for(let i=-2;i<=2;i++) b(headgear[2],white,i*0.2,-0.12+i*i*0.055,1.21,0.21,0.3,0.18)
  b(santa,red,-1.13,0.22,-0.32,1,1.13,0.89)
  b(santa,gold,-1.13,1.12,-0.32,0.77,0.12,0.58)
  for(let i=0;i<3;i++){
    const x=-1.62+i*0.46,y=i===1?1.6:1.41
    box(santa,[0x39c59c,0x6451db,red][i],x,y,-0.3,0.44,0.58,0.4)
    box(santa,gold,x,y,-0.3,0.09,0.61,0.43)
  }
  const wizard=new Group()
  dog.head.add(wizard)
  wizard.position.y=0.67
  b(wizard,0x493194,0,0,0,1.08,0.09,0.78)
  const cone=new Mesh(new ConeGeometry(0.67,1.23,32),new MeshStandardMaterial({color:0x5833b2}))
  cone.position.y=0.61
  wizard.add(cone)
  b(wizard,gold,0,0.14,0,0.64,0.1,0.64)
  b(wizard,gold,0,1.24,0,0.11,0.11,0.11)
  const wand=new Group()
  magician.add(wand)
  wand.position.set(-0.85,0,1)
  box(wand,dark,0,0.49,0,0.1,1,0.1)
  b(wand,gold,0,1,0,0.16,0.16,0.16)
  const sparks=Array.from({length:9},()=>b(magician,gold,0,0,0,0.08,0.13,0.08))
  b(headgear[4],gold,0,1,0.68,0.65,0.14,0.54)
  for(let i=-2;i<=2;i++){
    b(headgear[4],gold,i*0.25,1.2,0.7,0.155,0.37,0.17)
    b(headgear[4],red,i*0.25,1.54,0.7,0.095,0.095,0.095)
  }
  const balls=[red,0x25d8df,gold].map(c=>b(royal,c,0,0,0,0.2,0.2,0.2))
  const toque=new Group()
  dog.head.add(toque)
  toque.position.y=0.64
  box(toque,white,0,0.19,0,1.15,0.54,0.88)
  for(let i=-1;i<=1;i++) b(toque,white,i*0.44,0.59,0,0.42,0.39,0.42)
  const pan=new Group(), pancake=new Group()
  chef.add(pan,pancake)
  pan.position.set(-1.45,-0.14,1.14)
  b(pan,dark,0,0,0,0.69,0.15,0.59)
  b(pan,0x787284,0,0.07,0,0.65,0.1,0.56)
  box(pan,red,0.74,0,0,0.81,0.116,0.13)
  b(pancake,0xffbb4a,0,0,0,0.55,0.126,0.51)
  b(pancake,brown,0,0.057,0,0.49,0.09,0.45)
  box(pancake,0xffeb73,0,0.17,0,0.21,0.084,0.2)
  pancake.position.x=-1.45
  pancake.position.z=1.15
  const q = new Quaternion(), e = new Euler()
  let lastStart = -10, facing = 1
  return {cue, update(p:Pose,reduced:boolean){
    const t=p.time-cue.start
    const active=t>=0 && t<4
    groups.forEach((g,i)=>{g.visible=active && i===cue.index})
    dog.body.scale.setScalar(1)
    toque.visible=active && cue.index===5
    wizard.visible=active && cue.index===3
    if(!active){rig.connect(0);rig.dress(-1,0);return}
    const id=cue.index
    const mix=MathUtils.smoothstep(Math.min(t,4-t),0,0.68)
    dog.body.scale.setScalar(1+0.29*mix)
    const prop=MathUtils.smoothstep(Math.min(t,4-t),0.49,0.95)
    groups[id].scale.setScalar(Math.max(0.001,prop))
    rig.dress(id,prop)
    toque.scale.setScalar(Math.max(0.001,prop))
    wizard.scale.setScalar(Math.max(0.001,prop))
    const beat=Math.sin(t*9)*(reduced?0.25:1)
    // Commit to one turn direction through entry, even on a stick reversal.
    if(lastStart!==cue.start || t>=0.68 && t<=3.32){
      facing=p.side<0 ? 1 : -1
      lastStart=cue.start
    }
    const body=dog.body.rotation
    body.y+=(facing*Math.PI-body.y)*mix
    body.x*=1-mix
    body.z+=(0.04*beat+p.bank*0.12-body.z)*mix
    dog.head.quaternion.slerp(q.setFromEuler(e.set(0.23,0.08*beat,0.1*beat)),mix)
    dog.head.position.x*=1-mix
    if(id!==0)dog.expression(t,0,0.55,0)
    dog.head.position.y+=(0.34-dog.head.position.y)*mix
    for(const i of [0,2]){
      const arm=dog.paws[i], left=i===2
      const lift=left && id===0 ? 0.79+beat*0.36 : 0.15+beat*(left?1:-1)*0.18
      arm.position.y+=(lift-0.25-arm.position.y)*mix
      arm.position.z+=(-0.98-arm.position.z)*mix
      arm.quaternion.slerp(q.setFromEuler(e.set(id===1?0.12:0.57+lift, (left?1:-1)*(id===1?3.5:2.55),0)),mix)
    }
    guitar.rotation.z=0.31+beat*0.07
    if(id===1){
      for(const side of [-1,1]){
        const x=side<0?-0.14:0.92, y=side<0?beat*0.19:0
        const c=Math.cos(guitar.rotation.z),s=Math.sin(guitar.rotation.z)
        rig.grip(side,-0.15+x*c-y*s,-0.28+x*s+y*c,1.43,prop)
      }
    }
    if(id===2)rig.grip(-1,-0.97,0.12,0.54,prop)
    wand.position.y=0.16*beat
    wand.rotation.z=0.56+0.38*beat
    if(id===3)rig.grip(-1,wand.position.x,wand.position.y,1,prop)
    sparks.forEach((m,i)=>m.position.set(wand.position.x-Math.sin(wand.rotation.z)+0.53*Math.cos(i*2.4+t),wand.position.y+Math.cos(wand.rotation.z)+0.61*Math.sin(i*2.4+t),1))
    balls.forEach((m,i)=>{
      const a=t*3+i*2*Math.PI/3
      m.position.set(0.95*Math.cos(a),0.19+1.91*Math.abs(Math.sin(a)),1.18)
    })
    if(id===4){
      for(const s of [-1,1])rig.grip(s,s*0.95,-0.12+0.07*Math.sin(t*9*s),1.18,prop)
    }
    const toss=MathUtils.clamp((t-1.08)/1.62,0,1)
    pan.rotation.z=0.24*Math.sin(toss*Math.PI*4)
    pan.position.y=-0.14+0.12*Math.sin(2*Math.PI*toss)
    if(id===5){
      rig.grip(-1,pan.position.x+0.91*Math.cos(pan.rotation.z),pan.position.y+0.91*Math.sin(pan.rotation.z),1.14,prop)
      dog.head.rotation.x+=0.25*Math.sin(toss*Math.PI)
      dog.head.rotation.y-=0.31*prop
    }
    pancake.position.y=0.14+7.8*toss*(1-toss)
    pancake.rotation.z=2*Math.PI*MathUtils.smoothstep(toss,0,1)
    if(id>=6)extra(groups[id],t,mix,reduced,prop)
    rig.connect(mix)
  }}
}
