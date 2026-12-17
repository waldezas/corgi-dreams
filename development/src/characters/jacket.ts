import { Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry } from 'three'

export function jacket(body:Group){
  const root=new Group()
  const fabric=new MeshStandardMaterial({color:0x251a57,roughness:.65})
  const glow=new MeshStandardMaterial({color:0x29eeff,emissive:0x00dfff,emissiveIntensity:2})
  const vest=new Mesh(new SphereGeometry(1,24,16),fabric)
  vest.scale.set(.705,.58,.67)
  vest.position.z=.06
  root.add(vest)
  for(const z of [-.47,.58]){
    const trim=new Mesh(new TorusGeometry(.59,.032,8,40),glow)
    trim.scale.set(1.13,.91,1)
    trim.position.z=z
    root.add(trim)
  }
  for(const side of [-1,1]){
    const stripe=new Mesh(new SphereGeometry(1,12,8),glow)
    stripe.position.set(side*.68,.03,.05)
    stripe.scale.set(.035,.035,.56)
    root.add(stripe)
  }
  body.add(root)
  return root
}
