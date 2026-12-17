import { Group } from 'three'
import type { Models } from '../characters/models'

export function snowFriend(models:Models){
  const root=new Group(), arm=new Group(), ball=models.ball.bind(models)
  const snow=0xfffdff, coal=0x34244c
  ball(root,snow,0,-0.79,0,2.1,0.52,1.4)
  ball(root,snow,0,0,0,0.88,0.95,0.85)
  ball(root,snow,0,1.13,0,0.7,0.69,0.68)
  ball(root,0xe33858,0,0.62,0,0.79,0.16,0.81)
  for(const s of [-1,1]){
    ball(root,coal,s*.26,1.23,.61,.077,.09,.08)
    ball(root,0xff9aab,s*.38,1.07,.57,.11,.06,.05)
    ball(root,coal,0,.1+s*.23,.84,.105,.105,.1)
  }
  ball(root,0xff8822,0,1.09,.73,.11,.119,.32)
  ball(root,0x4353a8,0,1.69,0,.74,.15,.73)
  ball(root,0x4353a8,0,1.82,0,.57,.36,.56)
  ball(root,snow,0,2.22,0,.18,.18,.18)
  root.add(arm)
  arm.position.set(.66,.32,0)
  ball(arm,0x8c4d2e,0,.54,0,.07,.63,.068)
  ball(arm,0xe33858,0,1.16,0,.21,.3,.2)
  ball(arm,0xe33858,-.16,1.09,0,.14,.13,.14)
  return {root,wave(t:number){arm.rotation.z=-.85+.53*Math.sin(4*t)}}
}
