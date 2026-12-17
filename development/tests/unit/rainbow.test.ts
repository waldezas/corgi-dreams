import { expect,it } from 'vitest'
import { makeRainbow } from '../../src/effects/rainbow'

it('connects each strip without out-of-range indices or holes',()=>{
  const geometry=makeRainbow().mesh.geometry
  const indices=geometry.getIndex()!
  const vertices=geometry.getAttribute('position').count
  expect(indices.count).toBe(6*30*6)
  for(let i=0;i<indices.count;i++)expect(indices.getX(i)).toBeLessThan(vertices)
  for(let band=0;band<6;band++){
    const offset=band*30*6, first=band*62
    expect(Array.from(indices.array.slice(offset,offset+6))).toEqual([first,first+1,first+2,first+1,first+3,first+2])
  }
})
