import { Group, Quaternion, Vector3 } from 'three'
import type { Models } from './models'

type Dog = ReturnType<Models['corgi']>

// Props were authored facing the player (+Z). The corgi faces local -Z.
export function makeRig(dog: Dog, models: Models) {
  const stage = new Group()
  stage.rotation.y = Math.PI
  dog.body.add(stage)
  const hats: Group[] = []
  function wearable() {
    const pivot = new Group(), mount = new Group()
    pivot.rotation.y = Math.PI
    mount.position.set(0,-0.34,-0.7)
    pivot.add(mount)
    dog.head.add(pivot)
    hats.push(pivot)
    return mount
  }

  const target = new Vector3(), direction = new Vector3()
  const forward = new Vector3(0,0,1), rotation = new Quaternion()
  // Solve the paw centre in body coordinates. The cream pad is 0.425
  // units from its pivot. Aim the leg from the shoulder to that contact.
  function grip(side: number, x:number, y:number, z:number, weight:number) {
    const paw = dog.paws[side < 0 ? 2 : 0]
    target.set(-x,y,-z)
    direction.set(-side*0.52,-0.17,-0.42)
    direction.subVectors(target,direction).normalize()
    rotation.setFromUnitVectors(forward,direction)
    target.addScaledVector(direction,-0.425)
    paw.position.lerp(target,weight)
    paw.quaternion.slerp(rotation,weight)
  }
  const arms = [-1,1].map(side => ({
    paw: dog.paws[side<0 ? 2 : 0],
    shoulder: new Vector3(-side*0.49,-0.16,-0.39),
    sleeve: models.ball(dog.body,0xff902e,0,0,0,0.18,0.18,0.18),
  }))
  function connect(weight:number) {
    for(const {paw,shoulder,sleeve} of arms){
      sleeve.visible=weight>0
      if(!sleeve.visible)continue
      target.set(0,0,0.18).applyQuaternion(paw.quaternion).add(paw.position)
      direction.subVectors(target,shoulder)
      sleeve.position.lerpVectors(shoulder,target,0.5)
      sleeve.scale.set(0.18*weight,0.18*weight,direction.length()/2+0.12)
      sleeve.quaternion.setFromUnitVectors(forward,direction.normalize())
    }
  }
  function dress(index:number, scale:number) {
    hats.forEach((pivot,i)=>{
      pivot.visible=i===index
      pivot.scale.setScalar(Math.max(scale,0.001))
    })
  }
  return {stage,wearable,grip,dress,connect}
}
export type Rig = ReturnType<typeof makeRig>
