import { Music } from './music'
import type { GameEvent } from '../core/session'

// Original, temporary two-note bell. The browser unlocks sound on user input.
export class RescueAudio {
  readonly music: Music
  private context?: AudioContext
  private voices = new Set<OscillatorNode>()
  volume = 1
  private cloud?: AudioBuffer
  private breeze?:GainNode
  private ambience=0
  set ambient(value:number){
    this.ambience=value
    this.background()
  }
  private background(){
    if(this.breeze)this.breeze.gain.setTargetAtTime(document.hidden?0:this.ambience*0.13,this.breeze.context.currentTime,0.2)
  }
  private lastStart=-10
  private lastStep=-1
  private muted = false

  constructor(signal: AbortSignal) {
    this.music = new Music(signal)
    const unlock = () => {
      if (!window.AudioContext) return
      this.context ??= new AudioContext()
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {})
      void this.music.start(this.context)
      if(!this.breeze){
        const ctx=this.context,noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
        noise.buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
        const samples=noise.buffer.getChannelData(0)
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
        noise.loop=true
        filter.frequency.value=390
        this.breeze=ctx.createGain()
        this.breeze.gain.value=0
        noise.connect(filter).connect(this.breeze).connect(ctx.destination)
        noise.start()
        this.background()
      }
    }
    document.addEventListener('visibilitychange',()=>this.background(),{signal})
    window.addEventListener('keydown', unlock, { signal })
    window.addEventListener('pointerdown', unlock, { signal })
    window.addEventListener('click', unlock, { signal })
    for (const type of ['pointerover','click','focusin']) {
      window.addEventListener(type, e => {
        if (!(e.target instanceof Element)) return
        const button = e.target.closest('button:not(:disabled,[data-steer])')
        if (!button || (e instanceof PointerEvent && e.relatedTarget instanceof Node && button.contains(e.relatedTarget))) return
        if (type === 'focusin' && !button.matches(':focus-visible')) return
        this.whoosh(type === 'click')
      }, { signal })
    }
    signal.addEventListener('abort', () => {
      this.stop()
      void this.context?.close()
    })
  }

  private whoosh(press: boolean) {
    const ctx = this.context
    if (!ctx || !this.volume) return
    const duration = press ? 0.29 : 0.16
    if (!this.cloud) {
      this.cloud = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.3), ctx.sampleRate)
      const samples = this.cloud.getChannelData(0)
      for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1
    }
    const noise = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), gain = ctx.createGain()
    const now = ctx.currentTime
    noise.buffer = this.cloud
    tone.type = 'bandpass'
    tone.frequency.setValueAtTime(press ? 1650 : 510, now)
    tone.frequency.exponentialRampToValueAtTime(press ? 285 : 1080, now + duration)
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(this.volume * (press ? 0.26 : 0.11), now + duration*0.24)
    gain.gain.linearRampToValueAtTime(0, now + duration)
    noise.connect(tone).connect(gain).connect(ctx.destination)
    noise.start()
    noise.stop(now + duration)
  }

  chord(notes:number[]){
    const ctx=this.context
    if(!ctx || !this.volume || ctx.state!=='running')return
    notes.forEach((hz,i)=>{
      const voice=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime+i*.07
      voice.frequency.value=hz
      const snore=hz===92
      if(snore){
        voice.type='triangle'
        voice.frequency.linearRampToValueAtTime(158,now+.44)
        voice.frequency.linearRampToValueAtTime(74,now+.81)
      }
      gain.gain.setValueAtTime(0,now)
      gain.gain.linearRampToValueAtTime(this.volume*(snore?.18:.055),now+(snore?.29:.01))
      gain.gain.exponentialRampToValueAtTime(.0001,now+(snore?1.12:.45))
      voice.connect(gain).connect(ctx.destination)
      this.voices.add(voice)
      voice.onended=()=>{this.voices.delete(voice);gain.disconnect()}
      voice.start(now)
      voice.stop(now+1.15)
    })
  }

  action(id:number,t:number,start:number){
    if(t<.78 || t>=3.44 || id<0)return
    if(start!==this.lastStart){this.lastStart=start;this.lastStep=-1}
    const step=Math.floor((t-.78)/(id===9?1.35:id===12?.24:id===1?.36:.85))
    if(step===this.lastStep)return
    this.lastStep=step
    if(id===9)this.chord([92])
    else if(id===1)this.chord(step%2?[196,247,294]:[147,220,294])
    else if(id===12)this.chord([step%2?122:171])
    else if(id===5 && step===2)this.chord([174,261])
    else if(id===6 || id===7)this.whoosh(false)
    else this.chord([392,494,587,784].slice(step%3,step%3+2))
  }

  toggle() {
    this.muted = !this.muted
    if (this.muted) this.stop()
    return this.muted
  }

  private stop() {
    for (const voice of this.voices) voice.stop()
    this.voices.clear()
  }

  event(event: GameEvent) {
    if(event.type==='landmark')this.chord([[523,784],[587,740,880],[440,659,988],[330,247],[988,1318,1568],[392,523,659],[1046,1318,1760]][event.region])
    if(event.type==='ring')this.chord([659,988,1318])
    if(event.type==='wind' && event.active)this.whoosh(true)
    if(event.type==='restart')this.lastStart=-10
    if (event.type === 'restart' || event.type === 'pause') this.stop()
    const ctx = this.context
    if (event.type !== 'pickup' || this.muted || !this.volume || ctx?.state !== 'running') return
    const base = [523.25, 587.33, 659.25, 783.99][(event.count - 1) % 4]
    for (const [delay, ratio] of [[0, 1], [0.105, 1.5]]) {
      const start = ctx.currentTime + delay
      const voice = ctx.createOscillator(), envelope = ctx.createGain()
      voice.frequency.value = base * ratio
      envelope.gain.setValueAtTime(0, start)
      envelope.gain.linearRampToValueAtTime(0.055 * this.volume, start + 0.015)
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.53)
      voice.connect(envelope).connect(ctx.destination)
      this.voices.add(voice)
      voice.onended = () => {
        this.voices.delete(voice)
        voice.disconnect()
        envelope.disconnect()
      }
      voice.start(start)
      voice.stop(start + 0.55)
    }
  }
}
