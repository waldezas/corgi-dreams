// Cotton Candy Skies. Original 32-bar miniature in D, two dotted beats per bar.
// Run with Node and FFmpeg to regenerate the shipped file. No samples or MIDI files.
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Tempo, harmony, melody degrees (0 is a rest), transposition.
const scores = {
  'counting-clouds':[0.27,'GADDBFGA','123030204032310024200100',2],
  'twilight-waltz':[0.29,'BFGDEGSA','300210130020403020102030',-2],
  'moonlit-lullaby':[0.32,'DXGBEGAD','301000200130400300020100',-5],
  'northern-dreams':[0.28,'GBEADCFG','004030200010300200104000',0],
  'tidal-lullaby':[0.31,'DGXAEGAD','200340300120100300020100',-3],
  'snow-pillow':[0.34,'GBXDEGAD','403020100020003010200300',-2],
}
const id=process.argv[2]
const score=scores[id]
if(id && !score) throw new Error('Unknown score')
const rate = 48000, eighth = score?.[0] ?? 0.25
// Bass, then harp voicings ordered low to high.
const chords = {
  D: [38, 57, 62, 66, 69], A: [45, 52, 61, 64, 69], C: [37, 57, 61, 64, 71],
  B: [35, 54, 59, 62, 69], F: [42, 57, 61, 64, 69], G: [43, 55, 59, 62, 66],
  X: [42, 57, 62, 66, 69], E: [40, 55, 59, 62, 67], S: [45, 55, 59, 62, 64],
}
const changes = score ? score[1]+'GXBE'+score[1].slice(4) : 'DCBFGXEA' + 'DCBFGSAD' + 'GAFBEGSA' + 'DCBFGXEA'
// One entry per eighth note. Zero lets the preceding bell ring.
const melody = score ? Array.from(changes,(key,bar)=>Array.from({length:6},(_,i)=>{
  const degree=Number(score[2][(6*bar+i+(bar>=8?6:0))%24])
  return degree ? chords[key][degree]+12 : 0
})) : [
  [78,0,76,74,0,69], [73,0,0,76,0,0], [71,74,78,81,0,78], [76,0,0,0,0,69],
  [71,0,74,79,0,78], [74,0,0,69,0,66], [67,71,74,76,0,74], [73,0,0,0,69,76],
  [78,0,81,86,0,81], [83,0,81,76,0,0], [78,0,74,71,0,74], [73,0,0,69,0,0],
  [67,71,74,79,0,83], [81,0,0,79,0,76], [73,0,76,69,0,73], [74,0,0,0,0,0],
  [0,74,79,83,0,81], [76,0,73,69,0,0], [0,73,78,81,0,76], [74,0,0,71,0,0],
  [67,0,71,76,0,78], [79,0,83,86,0,83], [81,0,79,76,0,74], [73,0,0,0,69,76],
  [78,0,76,74,0,69], [73,0,0,76,0,81], [83,81,78,74,0,71], [69,0,0,0,0,66],
  [67,0,71,74,0,79], [78,0,0,74,0,69], [71,74,79,76,0,74], [73,0,0,69,0,0],
]
const frames = Math.round(changes.length * 6 * eighth * rate)
const stereo = new Float32Array(frames * 2)
const { sin, exp, PI } = Math
function note(start, pitch, voice, volume, pan) {
  if(score && voice==='bell')volume*=0.81
  const hz = 440 * 2 ** ((pitch + (score?.[3] ?? 0) - 69) / 12)
  const offset = Math.round(start * rate)
  const left = Math.sqrt((1 - pan) / 2) * volume
  const right = Math.sqrt((1 + pan) / 2) * volume
  const length = rate * (voice === 'bass' ? 1.36 : 2.5)
  for (let i = 0; i < length; i++) {
    const t = i / rate, w = 2 * PI * hz * t
    let sample
    if (voice === 'bell') {
      sample = (sin(w) + 0.22 * sin(2.003 * w) * exp(-4*t) + 0.16 * sin(3.96*w) * exp(-12*t))
        * (1 - exp(-180*t)) * exp(-2.8*t)
    } else if (voice === 'strings') {
      sample = (sin(w * 1.003) + sin(w * 0.997) + 0.17 * sin(2*w))
        * Math.min(1, t / 0.45) * Math.max(0, Math.min(1, (2.12 - t) / 0.78))
    } else {
      sample = (sin(w) + exp(-6*t) * (0.32 * sin(2*w) + 0.15 * sin(3*w)))
        * (1 - exp(-95*t)) * exp((voice === 'bass' ? -3.2 : -5) * t)
    }
    const at = ((offset + i) % frames) * 2
    const v = sample * Math.min(1, (length - i) / 960)
    stereo[at] += left * v
    stereo[at + 1] += right * v
  }
}
for (const [bar, notes] of melody.entries()) {
  const chord = chords[changes[bar]]
  const start = bar * 6 * eighth
  const middle = bar >= 16 && bar < 24
  note(start, chord[0], 'bass', 0.21, 0)
  for (const i of [1,2,3]) note(start, chord[i], 'strings', middle ? 0.031 : 0.018, i === 2 ? 0.58 : -0.5)
  const pattern = middle ? [0,1,2,3,4,2] : bar % 2 ? [0,2,3,1,4,0] : [0,1,3,4,2,0]
  for (const [i, pitch] of notes.entries()) {
    const at = start + i * eighth + [0, 0.012, -0.004, 0, 0.014, 0.005][i]
    if (pattern[i] && (!score || i!==4)) note(at + 0.008, chord[pattern[i]], 'harp', i === 3 ? 0.12 : 0.088, -0.36)
    if (!pitch) continue
    note(at, pitch, 'bell', (i % 3 === 0 ? 0.17 : 0.127) * (pitch > 80 ? 0.85 : 1), 0.12)
    if (bar >= 8 && i % 3 === 0) note(at + 0.022, pitch - 12, 'harp', 0.085, 0.42)
    if (!score && i === 0 && bar % 4 === 0) note(at + 0.02, pitch + 12, 'bell', 0.041, 0.56)
  }
}
// Wrap note tails and stereo reflections back into the opening measure.
const dry = stereo.slice()
for (const [delay, gain] of [[0.051,0.12],[0.087,0.093],[0.143,0.069],[0.375,0.113],[0.75,0.055]]) {
  const n = Math.round(delay * rate) * 2
  for (let i = 0; i < stereo.length; i++) stereo[(i + n) % stereo.length] += dry[i ^ 1] * gain
}
for (let i = 0; i < stereo.length; i++) stereo[i] = Math.tanh(stereo[i] * 1.68)
const out = fileURLToPath(new URL('../public/assets/'+(id || 'cotton-candy-skies')+'.mp3', import.meta.url))
const result = spawnSync('ffmpeg', ['-v','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0',
  '-c:a','libmp3lame','-b:a','160k','-metadata','title='+(id || 'Cotton Candy Skies'),out],
  { windowsHide: true, input: Buffer.from(stereo.buffer), stdio: ['pipe','inherit','inherit'] })
if (result.status !== 0) throw result.error ?? new Error('Encoding failed')
