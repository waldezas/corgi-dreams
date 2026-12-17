import { block } from './props'
import { dream } from './dream'
import type { Rig } from './rig'
import { Group, MathUtils, Mesh } from 'three'
import type { Models } from './models'

export const encore = ['Aloha ride','Rocket rover','Bubble bounce','Cloud nap','Puppy pounce','Sausage thief','Drum solo']

export function makeEncore(models: Models, dog: ReturnType<Models['corgi']>, groups:Group[], hats:Group[], rig:Rig) {
  const [surf,bot,puff,nap,beg,snack,drum]=groups
  const b=models.ball.bind(models)
  const gold=0xffc333, pink=0xff5496, ice=0x65efef, white=0xfff8ec, ink=0x332547
  const board=new Group()
  surf.add(board)
  b(board,ice,0,0,0,2.1,0.135,0.67)
  b(board,white,0,0.04,0,2,0.115,0.38)
  b(board,pink,0,0.08,0,1.94,0.09,0.14)
  for(let i=0;i<11;i++){
    const a=i*Math.PI/10
    b(surf,[pink,white,gold][i%3],0.8*Math.cos(a),0.17-0.55*Math.sin(a),1.04,0.15,0.15,0.14)
  }
  const jets: Mesh[]=[]
  for(const s of [-1,1]){
    b(hats[0],ink,s*0.35,0.55,1.24,0.334,0.22,0.12)
    b(hats[0],ice,s*0.37,0.62,1.35,0.123,0.035,0.025).rotation.z=0.51
    b(bot,white,s*0.86,0,0,0.34,0.67,0.4)
    b(bot,ink,s*0.86,-0.43,0,0.35,0.19,0.43)
    jets.push(b(bot,ice,s*0.86,-0.84,0,0.18,0.52,0.21))
    b(hats[1],0x027b91,s*0.77,0.62,0.63,0.18,0.32,0.32)
    b(hats[1],gold,s*0.8,0.62,0.87,0.13,0.18,0.14)
  }
  block(hats[0],ink,0,0.57,1.26,0.32,0.065,0.06)
  block(hats[1],ink,0,1.29,0.59,0.044,0.64,0.044)
  b(hats[1],ice,0,1.64,0.59,0.16,0.16,0.16)
  b(hats[1],white,0,0.96,0.68,0.75,0.33,0.57)
  b(hats[1],ink,0,0.57,1.24,0.72,0.226,0.15)
  for(const s of [-1,1]) b(hats[1],ice,s*0.32,0.58,1.375,0.084,0.14,0.035)
  const bubble=b(puff,0xff89ca,0,0.07,0.18,1.04,1.04,0.96)
  for(const s of [-1,1]) b(puff,0xffdcf6,s*0.92,0.16,0.61,0.13,0.24,0.12)
  const bubbleDream=dream(models)
  nap.add(bubbleDream.root)
  bubbleDream.root.position.set(.56,2.52,0)
  bubbleDream.root.scale.setScalar(.81)
  for(const s of [-1,1]){
    block(nap,0x995032,1.29*s,-.39,.34,.15,.94,1.88)
    b(nap,gold,1.29*s,.12,1.15,.146,.146,.146)
  }
  block(nap,0xbd6942,0,-.65,.46,2.72,.26,1.88)
  b(nap,0x9871ed,0,-0.37,0.64,1.35,0.36,0.85)
  for(let i=-3;i<=3;i++) b(nap,white,i*0.34,-0.54,1.07,0.33,0.26,0.31)
  const letters=Array.from({length:3},()=>{
    const z=new Group()
    hats[3].add(z)
    for(const s of [-1,1]) block(z,0x4c3092,0,s*0.17,0,0.35,0.077,0.08)
    block(z,0x4c3092,0,0,0,0.078,0.45,0.08).rotation.z=-0.71
    return z
  })
  for(const s of [-1,1]) for(const dir of [-1,1]){
    b(beg,pink,s*1.14+dir*0.082,1.04,0.7,0.1,0.19,0.08).rotation.z=-dir*0.55
  }
  const fork=new Group(), sausage=new Group()
  snack.add(fork)
  fork.add(sausage)
  block(fork,0x753a24,0,-0.42,0,0.11,0.78,0.1)
  block(fork,white,0,-0.07,0,0.3,0.08,0.08)
  for(let i=-1;i<=1;i++) block(fork,white,i*0.125,0.1,0,0.045,0.36,0.046)
  b(sausage,0xce4721,0,0.15,0,0.59,0.18,0.19)
  for(const s of [-1,1]) b(sausage,0xa63317,0.59*s,0.15,0,0.08,0.11,0.11)
  for(let i=-1;i<=1;i++) block(sausage,gold,i*0.18,0.16,0.18,0.045,0.19,0.029).rotation.z=-0.36
  block(drum,0xca1654,0,-0.45,1.21,1.54,0.6,0.78)
  for(const s of [-1,1]) block(drum,gold,0,-0.45+s*0.29,1.21,1.64,0.095,0.86)
  const sticks=[-1,1].map(s=>{
    const stick=new Group()
    drum.add(stick)
    stick.position.set(s*0.83,0.05,1.41)
    block(stick,0xffcb74,0,0.4,0,0.065,0.8,0.065)
    b(stick,white,0,0.8,0,0.13,0.13,0.13)
    return stick
  })
  return (g:Group,t:number,mix:number,reduced:boolean,prop:number)=>{
    const {head,body,root,tail,paws}=dog
    const sway=Math.sin(t*5)*mix*(reduced?0.25:1)
    if(g===surf){
      board.position.y=-0.68
      for(const s of [-1,1])rig.grip(s,s*0.64,-0.38,0.46,prop)
      body.rotation.z+=0.19*sway
      body.rotation.y+=0.36*sway
    } else if(g===bot){
      root.position.y+=0.36*sway
      jets.forEach((jet,i)=>jet.scale.y=0.49+0.18*Math.sin(t*31+i))
      body.rotation.z+=0.16*sway
    } else if(g===puff){
      root.position.y+=0.56*Math.abs(sway)
      bubble.scale.y=0.85+0.29*Math.abs(sway)
      bubble.scale.x=1.28-0.31*Math.abs(sway)
      dog.expression(t,0,0,0.65*mix)
    } else if(g===nap){
      bubbleDream.update(t,reduced)
      dog.expression(t,mix,0,0)
      head.rotation.z+=0.32*mix
      for(const s of [-1,1])rig.grip(s,s*0.55,-0.12,1,prop)
      head.position.y-=0.27*mix
      root.position.y+=0.1*Math.sin(t*3)*mix
      letters.forEach((z,i)=>{
        const a=(t*0.47+i/3)%1
        z.position.set(-0.28-1.12*a,0.13+1.48*a,1.6)
        z.scale.setScalar(Math.sin(Math.PI*a)*(0.55+a))
        z.rotation.z=0.24*Math.sin(t+i)
      })
    } else if(g===beg){
      const jump=Math.max(0,Math.sin((t-0.8)*4.8))*mix
      root.position.y+=jump*(reduced?0.22:1.04)
      body.rotation.y+=0.98*mix
      head.rotation.y-=0.92*mix
      tail.rotation.z=Math.sin(t*24)*1.32
      for(const i of [0,2])paws[i].rotation.x+=mix*(0.78+jump)
    } else if(g===snack){
      const bite=MathUtils.smoothstep(t,1.32,2.12)
      fork.position.set(-1.04+bite-0.99*MathUtils.smoothstep(t,2.21,2.8),0.49-0.36*bite,1.29+0.25*bite)
      rig.grip(-1,fork.position.x,fork.position.y-0.51,fork.position.z,prop)
      sausage.scale.setScalar(1-MathUtils.smoothstep(t,1.95,2.24))
      head.rotation.z+=mix*(bite-0.5)*0.43
      dog.expression(t,0,0.32,Math.sin(bite*Math.PI),mix*MathUtils.smoothstep(t,2.45,2.7))
    } else if(g===drum){
      sticks.forEach((stick,i)=>{
        const side=i?1:-1
        const strike=(1+side*Math.sin(t*13))/2
        stick.position.y=0.22-0.14*strike
        stick.rotation.z=side*(0.87+0.89*strike)
        rig.grip(side,stick.position.x,stick.position.y,stick.position.z,prop)
      })
      head.position.y+=0.106*Math.sin(t*13)*mix
    }
  }
}
