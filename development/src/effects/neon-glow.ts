import { ACESFilmicToneMapping, Vector2, type Camera, type Scene, type WebGLRenderer } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

// Blur bright HDR pixels into a soft halo, then apply display color conversion.
// Created only when visiting the neon level.
export class NeonGlow {
  private composer:EffectComposer
  private scenePass:RenderPass
  private bloom:UnrealBloomPass
  private output=new OutputPass()

  constructor(private renderer:WebGLRenderer,scene:Scene,camera:Camera){
    this.composer=new EffectComposer(renderer)
    this.scenePass=new RenderPass(scene,camera)
    this.bloom=new UnrealBloomPass(new Vector2(1,1),.38,.2,1.2)
    this.composer.addPass(this.scenePass)
    this.composer.addPass(this.bloom)
    this.composer.addPass(this.output)
  }

  resize(width:number,height:number,low:boolean){
    this.composer.setPixelRatio(Math.min(this.renderer.getPixelRatio(),low ? .75 : 1.25))
    this.composer.setSize(width,height)
  }

  render(){
    const tone=this.renderer.toneMapping
    this.renderer.toneMapping=ACESFilmicToneMapping
    this.composer.render()
    this.renderer.toneMapping=tone
  }

  dispose(){
    this.bloom.dispose()
    this.output.dispose()
    this.scenePass.dispose()
    this.composer.dispose()
  }
}
