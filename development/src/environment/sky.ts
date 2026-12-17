import { Mesh, PerspectiveCamera, PlaneGeometry, ShaderMaterial } from 'three'

// Screen-space sky from the camera ray. All gradient stops are authored in display sRGB.
export function makeSky(camera: PerspectiveCamera, offset = 0) {
  const sky = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: { zone: { value: 0 }, offset: { value: offset }, inverseProjection: { value: camera.projectionMatrixInverse }, orientation: { value: camera.matrixWorld } },
    vertexShader: `
      uniform mat4 inverseProjection, orientation;
      varying vec3 ray;
      void main(){
        gl_Position = vec4(position.xy,1.,1.);
        ray = mat3(orientation) * (inverseProjection * gl_Position).xyz;
      }`,
    fragmentShader: `
      uniform float offset, zone;
      vec3 region(float i, vec3 base, vec3 d){
        float h = smoothstep(-.4,.55,d.y);
        if(i>6.5)return mix(vec3(.48,.04,.48),vec3(.025,.025,.13),h);
        if(i<.5)return base;
        if(i>5.5)return mix(vec3(1.,.89,.94),vec3(.39,.64,.97),h);
        if(i>4.5)return mix(vec3(1.,.94,.76),vec3(.20,.68,.96),h);
        if(i<1.5)return mix(vec3(1.,.98,.65),vec3(.2,.8,1.),h);
        if(i<2.5)return mix(vec3(.99,.48,.75),vec3(.29,.12,.68),h);
        vec3 night=mix(vec3(.45,.37,.79),vec3(.03,.055,.25),h);
        if(i>3.5){
          float y=d.y-.14*sin(d.x*7.+zone*4.);
          night+=vec3(.12,.69,.45)*exp(-abs(y-.21)*6.)*(.8+.2*sin(d.x*96.));
        }
        return night;
      }
      uniform mat4 inverseProjection;
      varying vec3 ray;
      void main(){
        vec3 dir = normalize(ray + vec3(0.,offset,0.));
        float h = dir.y;
        vec3 color = mix(vec3(1.,.759,.795),vec3(1.,.857,.717),smoothstep(-.25,.04,h));
        color = mix(color,vec3(1.,.68,.78),smoothstep(.0,.215,h));
        color = mix(color,vec3(.69,.61,.94),smoothstep(.12,.38,h));
        color = mix(color,vec3(.36,.57,.99),smoothstep(.29,.64,h));
        vec3 sun = normalize(vec3(min(.41, .40 * inverseProjection[0][0]), .15, -1.));
        float r = length(dir-sun);
        float glow = exp(-r*4.3);
        color += vec3(.23,.18,.023)*glow;
        color = mix(color, vec3(1.,.924,.686), .39*exp(-r*r*10.));
        color += vec3(.09,.092,.057)*(1.-smoothstep(.08,.205,r));
        color += vec3(.055,.058,.044)*(1.-smoothstep(.151,.153,r));
        color += vec3(.074,.068,.047)*(1.-smoothstep(.128,.130,r));
        color=mix(region(floor(zone),color,dir),region(floor(zone)+1.,color,dir),smoothstep(.72,1.,fract(zone)));
        float moon = smoothstep(2.72,3.,zone)*(1.-smoothstep(3.72,4.,zone));
        float bite = 1.-smoothstep(.087,.091,length(dir-sun-vec3(.043,.024,0.)));
        color = mix(color,zone>6.5?vec3(1.,.22,.65):vec3(1.,1.,.863),(1.-moon*bite)*(1.-smoothstep(.104,.107,r)));
        if(zone>6.5){
          vec3 moonDir=normalize(vec3(-.43,.34,-1.));
          float moonR=length(dir-moonDir);
          color+=vec3(.09,.24,.31)*exp(-moonR*moonR*90.);
          float disk=1.-smoothstep(.069,.071,moonR);
          float craters=.5+.5*sin(dir.x*129.)*sin(dir.y*113.);
          color=mix(color,vec3(.66,.88,.95)-craters*.12,disk);
          color=pow(color,vec3(2.2));
        }
        gl_FragColor = vec4(color,1.);
      }`,
  }))
  sky.renderOrder = -100
  sky.frustumCulled = false
  return sky
}
