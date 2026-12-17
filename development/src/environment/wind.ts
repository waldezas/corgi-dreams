import { BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, ShaderMaterial } from 'three'
import { winds, ahead } from '../config/course'
import { visual } from '../config/game'
import { elevation, type Pose } from '../flight/physics'

export function makeWinds() {
  const root = new Group()
  const material = new ShaderMaterial({
    side: DoubleSide, depthWrite: false, transparent: true,
    uniforms: { time: { value: 0 }, heights: { value: new Float32Array(65) } },
    vertexShader: `
      uniform float heights[65];
      varying vec2 coord;
      varying float visibility;
      void main(){
        coord = uv;
        vec4 p = modelMatrix*vec4(position,1.);
        p.y += heights[int(uv.y*64. + .5)];
        p = viewMatrix*p;
        visibility = smoothstep(2.,11.,-p.z)*(1.-smoothstep(100.,140.,-p.z));
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform float time;
      varying vec2 coord;
      varying float visibility;
      void main(){
        float t = coord.y;
        float flow = fract(t*4.-time*1.35);
        float pulse = exp(-pow(abs(flow-.6)*14.,2.));
        float a = sin(t*3.14159) * (.58 + .42*pulse) * sin(coord.x*3.14159);
        // Tiny points of light travel along the center of each ribbon.
        vec2 dotOffset = vec2((coord.x-.5)*5., (flow-.6)*90.);
        float mote = 1.-smoothstep(.2,1.,length(dotOffset));
        gl_FragColor = vec4(mix(vec3(.47,1.,1.),vec3(1.),pulse), max(mote,a)*visibility);
      }`,
  })
  function ribbonGeometry() {
    const coords: number[] = [], uv: number[] = [], indices: number[] = []
    for (let j = 0; j < 9; j++) {
      const a = j * Math.PI * 2 / 9
      for (let k = 0; k <= 64; k++) {
        const t = k / 64
        const angle = a + t * 1.6
        const cx = Math.cos(angle), cy = Math.sin(angle)
        const r = j % 2 ? 0.44 : 0.73
        const i = coords.length / 3
        for (let l = -1; l <= 1; l++) {
          coords.push(cx * r - l * cy * 0.038, cy * r + l * cx * 0.038, -t)
          uv.push((l + 1) / 2, t)
        }
        if (k) indices.push(i-3,i-2,i, i,i-2,i+1, i-2,i-1,i+1, i+1,i-1,i+2)
      }
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(coords), 3))
    g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
    g.setIndex(indices)
    return g
  }
  const geometry = ribbonGeometry()
  const ribbons = winds.map((w, index) => {
    const ribbon = new Mesh(geometry, index ? material.clone() : material)
    ribbon.frustumCulled = false
    // Scale a unit ribbon to each volume and shear along its drift vector.
    ribbon.matrixAutoUpdate = false
    ribbon.matrix.set(w.radius, 0, -w.dx * 1.9, w.x, 0, w.radius, 0, 0,
      0, 0, w.span, 0, 0, 0, 0, 1)
    root.add(ribbon)
    return ribbon
  })
  let lastLevel=-1
  return { root, update(p: Pose,level:number) {
    if(lastLevel!==level){
      lastLevel=level
      ribbons.forEach((ribbon,i)=>{
        const w=winds[i]
        for(let k=0;k<=64;k++)ribbon.material.uniforms.heights.value[k]=elevation(w.start+w.span*k/64,w.x,level)
      })
    }
    for (let i = 0; i < winds.length; i++) {
      const w = winds[i], ribbon = ribbons[i]
      ribbon.material.uniforms.time.value = p.time
      const d = ahead(w.start, p.distance)
      ribbon.visible = d < visual.windRange && d > -w.span - 14
      ribbon.matrix.setPosition(w.x, 0, -d)
      ribbon.matrixWorldNeedsUpdate = true
    }
  } }
}
