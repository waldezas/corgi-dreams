// Original loop synthesized locally without samples.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
// A measured tempo near the user's reference, with a new original harmony.
const rate=44100,bpm=103,beat=60/bpm,bars=16,duration=bars*4*beat
const frames=Math.round(duration*rate), audio=new Float32Array(frames*2)
const notes=[45,48,52,55,43,47,50,54,41,45,48,52,43,47,50,55]
for(let i=0;i<frames;i++){
 const t=i/rate, b=t/beat, step=Math.floor(b*2), phase=b%1
 const midi=notes[Math.floor(b/4)%notes.length]
 const hz=440*2**((midi-69)/12)
 const pulse=(2*((t*hz)%1)-1)*Math.exp(-phase*3)
 const chord=(Math.sin(t*hz*2*Math.PI)+Math.sin(t*hz*2.997*Math.PI))*.12
 const kick=Math.sin(2*Math.PI*(46*t-14*beat*Math.exp(-phase*20)))*Math.exp(-phase*15)
 const noise=Math.sin(i*12.9898)*Math.sin(i*78.233)
 const snare=(Math.floor(b)%4===1||Math.floor(b)%4===3)?noise*Math.exp(-phase*15)*.18:0
 const hat=noise*Math.exp(-(b*2%1)*28)*.045
 const arp=notes[(step+Math.floor(b/4))%notes.length]+12
 const ahz=440*2**((arp-69)/12)
 const melody=Math.sin(2*Math.PI*ahz*t)*Math.exp(-(b*2%1)*5)
 const v=Math.tanh(pulse*.19+chord+kick*.32+snare+hat+melody*.14)
 audio[2*i]=v;audio[2*i+1]=v
}
const out=fileURLToPath(new URL('../public/assets/neon-night-ride.mp3',import.meta.url))
const result=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a','160k',out],{input:Buffer.from(audio.buffer),windowsHide:true,stdio:['pipe','inherit','inherit']})
if(result.status!==0)throw result.error??Error('Encoding failed')
