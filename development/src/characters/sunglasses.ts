import { CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three'

// An angular visor mounted directly to the head, facing local -Z.
export function sunglasses(head:Group){
  const root=new Group()
  const points=[
    [-.72,.38],[-.50,.27],[-.18,.23],[0,.19],[.18,.23],[.50,.27],[.72,.38],
    [.62,.03],[.32,-.035],[.12,.025],[0,.08],[-.12,.025],[-.32,-.035],[-.62,.03],
  ]
  const shape=new Shape()
  points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y))
  shape.closePath()
  const lens=new Mesh(new ShapeGeometry(shape),new MeshBasicMaterial({color:0x100b1b,side:DoubleSide}))
  lens.position.z=-.78
  root.add(lens)
  const glow=new MeshBasicMaterial({color:0x32ebff})
  for(let i=0;i<points.length;i++){
    const [x,y]=points[i], [nx,ny]=points[(i+1)%points.length]
    const bar=new Mesh(new CylinderGeometry(.018,.018,Math.hypot(nx-x,ny-y),8),glow)
    bar.position.set((x+nx)/2,(y+ny)/2,-.79)
    bar.rotation.z=Math.atan2(ny-y,nx-x)-Math.PI/2
    root.add(bar)
  }
  head.add(root)
  return root
}
