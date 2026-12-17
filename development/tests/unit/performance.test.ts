import { expect, it } from 'vitest'
import { Vector3 } from 'three'
import { Models } from '../../src/characters/models'
import { makeShow, acts } from '../../src/characters/show'
import { origin } from '../../src/flight/physics'

it('holds the pan handle through the toss while changing direction', () => {
  const models = new Models()
  const dog = models.corgi()
  const show = makeShow(models,dog)
  const p = origin()
  const id = acts.indexOf('Pancake flip')
  show.cue.index = id
  show.cue.start = 0
  for (let frame=60;frame<180;frame++) {
    p.time = frame/60
    p.side = Math.cos(p.time*5)
    p.bank = Math.sin(p.time*5)
    dog.update(p)
    show.update(p,false)
    const pan = dog.body.children.find(g=>g.children.length===acts.length)!.children[id].children[0]
    const handle = pan.localToWorld(new Vector3(0.91,0,0))
    const paw = dog.paws[2].localToWorld(new Vector3(0,0,0.425))
    expect(handle.distanceTo(paw)).toBeLessThan(0.00001)
  }
})

it('restores normal paw positions after every trick', () => {
  const models = new Models()
  const dog = models.corgi()
  const show = makeShow(models,dog)
  const p = origin()
  dog.update(p)
  const initial = dog.paws.map(paw => paw.position.clone())
  for(let i=0;i<acts.length;i++) {
    show.cue.index=i
    show.cue.start=0
    for(const t of [0.2,1.3,2.1,3.8,4]){
      p.time=t
      dog.update(p)
      show.update(p,false)
    }
    expect(dog.paws.map(paw=>paw.position)).toEqual(initial)
    expect(dog.body.scale.x).toBe(1)
  }
})
