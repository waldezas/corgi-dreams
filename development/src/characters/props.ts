import { Group, Mesh, BoxGeometry, MeshStandardMaterial } from 'three'

export function block(g: Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number) {
  const m = new Mesh(new BoxGeometry(w,h,d), new MeshStandardMaterial({color:c}))
  m.position.set(x,y,z)
  g.add(m)
  return m
}
