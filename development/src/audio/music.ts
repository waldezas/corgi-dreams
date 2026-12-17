import { tracks, trackVolume } from '../config/zones'

type Voice={source:AudioBufferSourceNode, envelope:GainNode,started:number}

export class Music {
  private ctx?: AudioContext
  private output?: GainNode
  private voices=new Map<number,Voice>()
  private buffers=new Map<number,Promise<AudioBuffer>>()
  private index=0
  private version=0
  private level=0
  private home=true
  private paused=false
  private loading=false

  constructor(private signal:AbortSignal){
    document.addEventListener('visibilitychange',()=>this.mixVolume(),{signal})
    signal.addEventListener('abort',()=>{
      for(const voice of this.voices.values())voice.source.stop()
      this.buffers.clear()
    })
  }

  select(index:number){
    if(index===this.index)return
    this.index=index
    this.mixVolume()
    this.version++
    this.loading=false
    if(this.ctx){
      for(const voice of this.voices.values())voice.source.stop()
      this.voices.clear()
      void this.load(this.ctx)
    }
  }

  start(ctx:AudioContext){
    if(!this.output){
      this.ctx=ctx
      this.output=ctx.createGain()
      this.output.gain.value=0
      this.output.connect(ctx.destination)
      this.mixVolume()
    }
    for(let i=0;i<tracks.length;i++){
      if(!this.buffers.has(i)){
        const pending=this.decode(ctx,i)
        this.buffers.set(i,pending)
        void pending.catch(()=>{if(this.buffers.get(i)===pending)this.buffers.delete(i)})
      }
    }
    if(!this.voices.has(this.index) && !this.loading)void this.load(ctx)
  }

  private async decode(ctx:AudioContext,index:number){
    const response=await fetch(import.meta.env.BASE_URL+'assets/'+tracks[index]+'.mp3',{signal:this.signal})
    if(!response.ok)throw Error('Missing soundtrack')
    return ctx.decodeAudioData(await response.arrayBuffer())
  }

  private async load(ctx:AudioContext){
    this.loading=true
    const version=this.version,index=this.index
    try{
      const pending=this.buffers.get(index)??this.decode(ctx,index)
      this.buffers.set(index,pending)
      const buffer=await pending
      if(version!==this.version || this.signal.aborted)return
      const now=ctx.currentTime
      const source=ctx.createBufferSource(), envelope=ctx.createGain()
      source.buffer=buffer
      source.loop=true
      envelope.gain.setValueAtTime(1,now)
      source.connect(envelope).connect(this.output!)
      source.onended=()=>{
        if(this.voices.get(index)?.source===source)this.voices.delete(index)
        source.disconnect()
        envelope.disconnect()
      }
      this.voices.set(index,{source,envelope,started:now})
      source.start(now)
    }catch(error){
      this.buffers.delete(index)
      if(!this.signal.aborted)console.warn('Music unavailable',error)
    }finally{if(version===this.version)this.loading=false}
  }

  mix(level:number,home:boolean,paused:boolean){
    this.level=level
    this.home=home
    this.paused=paused
    this.mixVolume()
  }

  private mixVolume(){
    if(!this.output)return
    const target=document.hidden?0:this.level*(trackVolume[tracks[this.index]]??1)*(this.paused?0.1:this.home?0.78:1)
    this.output.gain.setTargetAtTime(target,this.output.context.currentTime,target ? .11 : .02)
  }
}
