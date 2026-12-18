import { Pad } from '../input/pad'
import { NeonGlow } from '../effects/neon-glow'
import { zones } from '../config/zones'
import { acts } from '../characters/show'
import { pixelRatio, presets } from '../config/preferences'
import { settings } from '../ui/settings'
import { Sanctuary } from './sanctuary'
import { Island } from '../environment/island'
import { HomeMenu } from '../ui/home'
import { WebGLRenderer } from 'three'
import { Follow } from '../camera/follow'
import { RescueAudio } from '../audio/rescue'
import { flight, visual } from '../config/game'
import { World, disposeScene } from '../environment/world'
import { Controls } from '../input/keyboard'
import { Hud } from '../ui/hud'
import { Session, type GameEvent } from './session'

export class Game {
  private scope = new AbortController()
  private camera = new Follow()
  private renderer = new WebGLRenderer({ canvas: document.querySelector('canvas')!, antialias: true })
  private world = new World(this.camera.lens)
  private glow?:NeonGlow
  private session = new Session(e => this.event(e))
  private audio = new RescueAudio(this.scope.signal)
  private hud = new Hud(this.scope.signal, () => this.session.pause(), () => this.session.restart(),
    () => this.audio.toggle())
  private input = new Controls(this.scope.signal, name => {
    if (name === 'pause') this.session.pause()
    if (name === 'reset') this.session.restart()
    if (name === 'stats' && import.meta.env.DEV) this.hud.stats.hidden = !this.hud.stats.hidden
  })
  private pad = new Pad()
  private title = document.querySelector('.world h1')!
  private trick = document.querySelector<HTMLButtonElement>('#trick')!
  private perform = () => {
    if (!this.atHome && !this.session.paused) this.world.show.cue.play(this.session.pose.time)
  }
  private controller = (button:number) => {
    if(document.querySelector('dialog[open]:not(#pause-panel)')) return
    if (this.atHome) {
      if (button === 0) this.launch()
    } else if (button === 9) this.session.restart()
    else if (button === 1 || this.session.paused) this.session.pause()
    else this.perform()
  }
  private picker=document.querySelector<HTMLSelectElement>('#region')!
  private theme(index:number){
    document.title='Corgi Dreams · '+zones[index][0]
    document.querySelectorAll('#levels button').forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)))
    this.picker.value=String(index)
    this.session.level=index
    this.island.theme(index)
    this.audio.music.select(index)
    document.querySelector('#cotton strong')!.textContent=zones[index][0]
    document.querySelector('#theme')!.textContent=zones[index][0]+' ›'
    try{localStorage.setItem('dreamy.level',zones[index][4])}catch{}
  }

  private atHome = true
  private finishPending = false
  private musicLevel = 0
  private home = new Sanctuary()
  private island = new Island()
  private menu = new HomeMenu(this.scope.signal, this.home, () => this.launch(), () => this.land(), () => this.decorate())
  private quality = 'auto'
  private last = 0
  private frames = 0
  private elapsed = 0
  private frameId = 0

  constructor() {
    const { signal } = this.scope
    const results = document.querySelector<HTMLDialogElement>('#results')!
    const next = document.querySelector<HTMLSelectElement>('#results-next')!
    zones.forEach(([name], i) => next.add(new Option(name, String(i))))
    document.querySelector('#results-restart')!.addEventListener('click', () => {
      results.close()
      this.launch()
    }, { signal })
    document.querySelector('#results-menu')!.addEventListener('click', () => results.close(), { signal })
    document.querySelector('#results-play')!.addEventListener('click', () => {
      results.close()
      this.theme(Number(next.value))
      this.launch()
    }, { signal })
    window.addEventListener('resize', this.resize, { signal })
    window.addEventListener('blur', () => { if (!this.atHome) this.session.pause(true) }, { signal })
    document.addEventListener('visibilitychange', () => {
      if (!this.atHome && document.hidden) this.session.pause(true)
    }, { signal })
    this.trick.addEventListener('click',this.perform,{signal})
    window.addEventListener('keydown', e => {
      if(e.code==='KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) this.perform()
    }, {signal})
    const levels=document.querySelector('#levels')!
    levels.replaceChildren()
    zones.forEach(([name],i)=>{
      this.picker.add(new Option(name,String(i)))
      const button=document.createElement('button')
      button.textContent=name
      button.addEventListener('click',()=>this.theme(i),{signal})
      levels.append(button)
    })
    this.picker.addEventListener('change',()=>this.theme(this.picker.selectedIndex),{signal})
    document.querySelector('#theme')!.addEventListener('click',()=>this.theme((this.picker.selectedIndex+1)%zones.length),{signal})
    let region=0
    try{
      const saved=localStorage.getItem('dreamy.level')
      const legacy=Number(localStorage.getItem('dreamy.region'))
      region=zones.findIndex(zone=>saved?(zone[4]===saved || (saved==='neon-night-ride' && zone[3]===7)):zone[3]===legacy)
    }catch{}
    this.theme(zones[region]?region:0)
    this.menu.show(true)
    this.decorate()
    settings(signal, options => {
      this.session.infinite = options.infinite
      this.input.letters = presets[options.keys]
      this.input.axes.speed = options.speed / 100
      this.input.axes.sensitivity = options.sensitivity / 100
      this.musicLevel = options.master * options.music / 10000
      this.audio.ambient=options.master*options.ambience/10000
      this.audio.music.mix(this.musicLevel, this.atHome, this.session.paused)
      this.audio.volume = options.master * options.effects / 10000
      this.hud.reduced = options.reduced
      document.body.classList.toggle('reduced', options.reduced)
      this.quality = options.quality
      this.resize()
    })
    this.frameId = requestAnimationFrame(this.tick)
    if (import.meta.env.DEV) {
      // Read-only telemetry plus a fixed-step fast-forward for browser regression checks.
      Object.assign(window, { dreamDebug: {
        sample: () => ({
          rainbowAt:this.session.rainbowAt, level:this.session.level,
          ...this.session.pose, paused: this.session.paused, count: this.session.count,
          points: this.session.points, following: this.world.following, ...this.world.feedback,
          fov: this.camera.lens.fov, ...this.world.framing(), ...this.renderer.info.memory,
          programs: this.renderer.info.programs?.length, calls: this.renderer.info.render.calls,
          particles: this.world.particles, sheep: this.world.visibleSheep,
        }),
        advance: (ticks: number) => {
          if (this.atHome) return this.draw(ticks * flight.step)
          for (let i = 0; i < ticks; i++) this.session.frame(flight.step, this.input.axes)
          this.draw(0, true)
          this.last = 0
        },
      } })
    }
  }

  private decorate() {
    this.island.decorate(this.home.data.sheep, this.home.data.placed,this.home.data.found)
  }

  private land() {
    if (this.atHome) return
    const { count, points } = this.session
    this.home.deliver(count, points,this.session.found)
    this.atHome = true
    this.input.enabled = false
    this.session.restart()
    this.menu.show(true, count + ' sheep came home  ·  +' + points + ' Dream Points')
    this.island.enter(true)
    this.decorate()
    this.draw(0)
  }

  private launch() {
    this.finishPending = false
    this.home.launch()
    this.atHome = false
    this.input.enabled = true
    this.menu.show(false)
    this.session.restart()
  }

  private resize = () => {
    const mobile = matchMedia('(pointer: coarse)').matches
    const auto = mobile ? visual.touchPixelRatio : visual.maxPixelRatio
    const cap = this.quality === 'low' ? pixelRatio.low : this.quality === 'high' ? pixelRatio.high : auto
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, cap))
    this.renderer.setSize(innerWidth, innerHeight, false)
    this.glow?.resize(innerWidth,innerHeight,this.quality==='low')
    this.island.resize(innerWidth / innerHeight)
    this.camera.resize(innerWidth, innerHeight)
    this.draw(0, true)
  }

  private event(e: GameEvent) {
    if (e.type === 'complete') this.finishPending = true
    this.hud.event(e)
    this.audio.event(e)
    if(e.type==='pickup'){
      this.world.sparkles.burst(this.session.pose)
      if(this.session.rainbowAt===this.session.pose.time)this.audio.chord([523,659,784,1046])
    }
    if (e.type === 'pause' || e.type === 'restart') {
      this.audio.music.mix(this.musicLevel, this.atHome, this.session.paused)
      this.last = this.frames = this.elapsed = 0
      this.input.clear()
      if (e.type === 'restart') {
        this.world.show.cue.start = -10
        this.world.sparkles.reset()
        this.draw(0, true)
      }
    }
  }

  private draw(dt: number, snap = false) {
    if (this.finishPending) {
      this.finishPending = false
      const { count, points, level } = this.session
      this.land()
      this.menu.show(true)
      document.querySelector('#results-level')!.textContent = zones[level][0]
      document.querySelector('#results-summary')!.textContent = count + ' sheep collected · +' + points + ' Dream Points'
      document.querySelector<HTMLSelectElement>('#results-next')!.value = String((level + 1) % zones.length)
      document.querySelector<HTMLDialogElement>('#results')!.showModal()
    }
    if (this.atHome) {
      if(this.island.update(dt))this.audio.chord([92])
      this.renderer.render(this.island.scene, this.island.camera)
      return
    }
    this.camera.update(this.session.view, dt, snap, this.hud.reduced)
    this.world.update(this.session, this.renderer.domElement.height, this.hud.reduced)
    const cue = this.world.show.cue
    this.audio.action(cue.index,this.session.view.time-cue.start,cue.start)
    const busy = this.session.view.time - cue.start < 4
    this.trick.disabled = busy
    const title = busy ? acts[cue.index] : zones[this.session.level][0]
    if(this.title.textContent !== title) this.title.textContent = title
    if(this.session.level===3){
      if(!this.glow){
        this.glow=new NeonGlow(this.renderer,this.world.scene,this.camera.lens)
        this.glow.resize(innerWidth,innerHeight,this.quality==='low')
      }
      this.glow.render()
    }else this.renderer.render(this.world.scene, this.camera.lens)
    this.hud.update(this.session.view.distance, this.session.view.boost, this.session.view.speed / this.input.axes.speed)
  }

  private tick = (now: number) => {
    this.frameId = requestAnimationFrame(this.tick)
    if(!document.hidden && document.hasFocus()) {
      this.pad.poll(this.controller)
      this.hud.controller(this.pad.connected)
    }
    this.input.stick(this.pad.x)
    if (!this.atHome && this.session.paused) return
    const dt = this.last ? Math.max(0, (now - this.last) / 1000) : 0
    this.last = now
    if (this.atHome) return this.draw(dt)
    this.session.frame(dt, this.input.axes)
    this.draw(dt)
    if (import.meta.env.DEV && !this.hud.stats.hidden) {
      this.frames++
      this.elapsed += dt
      if (this.elapsed >= visual.statsPeriod) {
        const fps = this.frames / this.elapsed
        this.hud.stats.textContent = [
          fps.toFixed(1) + ' FPS · ' + (1000 / fps).toFixed(1) + ' ms',
          'Draw calls ' + this.renderer.info.render.calls,
          'Sheep ' + this.world.visibleSheep + ' · Particles ' + this.world.particles,
        ].join('\n')
        this.elapsed = this.frames = 0
      }
    }
  }

  dispose() {
    cancelAnimationFrame(this.frameId)
    this.scope.abort()
    this.glow?.dispose()
    this.world.dispose()
    disposeScene(this.island.scene)
    this.renderer.dispose()
    if (import.meta.env.DEV) Reflect.deleteProperty(window, 'dreamDebug')
  }
}
