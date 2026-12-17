import { expect,it } from 'vitest'
import { Session } from '../../src/core/session'
import { Sanctuary } from '../../src/core/sanctuary'
import { landmarksByLevel,tracks,zones } from '../../src/config/zones'
import { sheep, routes, length } from '../../src/config/course'
import { flight } from '../../src/config/game'
import { restore } from '../../src/config/preferences'

it('gives each region a soundtrack and fires a landmark only once on crossing',()=>{
  expect(new Set(tracks).size).toBe(zones.length)
  for(const {at,x,region,level} of landmarksByLevel.flat()){
    const hits:number[]=[]
    const s=new Session(e=>{if(e.type==='landmark')hits.push(e.region)})
    s.level=level
    s.restart()
    expect(s.pose.distance).toBe(0)
    Object.assign(s.pose,{distance:at-.15,x})
    for(let i=0;i<10;i++)s.frame(flight.step,{x:0})
    expect(hits).toEqual([region])
  }
})

it('spaces rainbows by 3–5 pickups, saves rare sheep and clears trip progress',()=>{
  const s=new Session()
  let previous=0
  for(const [at,x] of sheep){
    Object.assign(s.pose,{distance:at-.1,x})
    s.frame(flight.step,{x:0})
    if(s.pose.time===s.rainbowAt){
      expect(s.count-previous).toBeGreaterThanOrEqual(3)
      expect(s.count-previous).toBeLessThanOrEqual(5)
      previous=s.count
    }
  }
  expect(previous).toBeGreaterThan(15)
  expect(s.found).toBe(7)
  let raw=''
  const store=()=>({getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v}})
  const h=new Sanctuary(store)
  h.launch()
  h.deliver(s.count,s.points,s.found)
  h.toggle('bow')
  expect(new Sanctuary(store).data).toMatchObject({found:7,placed:['bow']})
  s.restart()
  expect(s.found).toBe(0)
  expect(s.rainbowAt).toBeLessThan(0)
})

it('raises the old default and respects mute and custom levels',()=>{
  for(const [music,target] of [[48,82],[0,0],[34,34]])expect(restore(JSON.stringify({music}),false).music).toBe(target)
})

it('has four long distinct courses with no automatic level change on wrap or restart',()=>{
  expect(zones).toHaveLength(4)
  expect(routes).toHaveLength(4)
  expect(length).toBeGreaterThanOrEqual(7*252)
  for(const key of ['sheep','rings','hills'] as const)
    expect(new Set(routes.map(route=>JSON.stringify(route[key]))).size).toBe(4)
  routes.forEach((route,level)=>{
    const s=new Session()
    s.level=level
    s.restart()
    let last=0
    for(let i=0;i<12000;i++){
      s.frame(flight.step,{x:0})
      if(s.pose.distance<last)break
      last=s.pose.distance
    }
    expect(last).toBeGreaterThan(length-1)
    expect(s.pose.distance).toBeLessThan(1)
    expect(s.route).toBe(route)
    s.restart()
    expect(s.route).toBe(route)
    expect(s.pose.distance).toBe(0)
  })
})
