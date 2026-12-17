import { test, expect } from './check'
import { preview } from '../../playwright.config'

test('neon music applies its 85 percent mix when selected at home and in flight',async({page})=>{
  await page.addInitScript(()=>{
    const envelopes=new WeakSet<AudioNode>()
    let output:GainNode|undefined
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=new Proxy(connect,{
      apply(target,node,args){
        if(node instanceof AudioBufferSourceNode && node.loop && (node.buffer?.duration??0)>10)
          envelopes.add(args[0])
        if(envelopes.has(node) && args[0] instanceof GainNode)output=args[0]
        return Reflect.apply(target,node,args)
      },
    })
    Object.assign(window,{readMusicMix:()=>output?.gain.value})
  })
  const mix=()=>page.evaluate(()=>(window as unknown as {readMusicMix:()=>number}).readMusicMix())
  await page.goto(preview)
  await page.locator('#levels button').first().click()
  await expect.poll(mix).toBeCloseTo(.82*.78,2)
  await page.locator('#levels button').nth(3).click()
  await expect.poll(mix).toBeCloseTo(.82*.78*.85,2)
  await page.click('#fly')
  await expect.poll(mix).toBeCloseTo(.82*.85,2)
  await page.click('#home-button')
  await page.locator('#levels button').first().click()
  await expect.poll(mix).toBeCloseTo(.82*.78,2)
})

test('one continuous song plays across its seam, fades, mutes and persists independently', async ({ page }) => {
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    const connect = AudioNode.prototype.connect
    let envelope: GainNode, master: GainNode, meter: AnalyserNode, count = 0, bells = 0
    const bell = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (when) { bells++; bell.call(this, when) }
    AudioNode.prototype.connect = new Proxy(connect, {
      apply(target, node, args) {
        if(node===envelope && args[0] instanceof GainNode)master=args[0]
        if (node instanceof AudioBufferSourceNode && node.loop && args[0] instanceof GainNode) {
          envelope = args[0]
          meter = node.context.createAnalyser()
          meter.fftSize = 2048
          Reflect.apply(target, node, [meter])
        }
        return Reflect.apply(target, node, args)
      },
    })
    AudioBufferSourceNode.prototype.start = function (when) {
      if (!this.loop || this.buffer!.duration < 10) return start.call(this, when)
      const buffer = this.buffer!
      count++
      Object.assign(window, { measure: () => {
        const samples = new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return { count, bells, gain: master.gain.value, duration: buffer.duration,
          rms: Math.sqrt(samples.reduce((sum, n) => sum + n*n, 0) / samples.length) }
      } })
      // Exercise the real decoded loop boundary just after playback begins.
      start.call(this, when, buffer.duration - 0.25)
    }
  })
  const read = () => page.evaluate(() => (window as unknown as {
    measure: () => { count: number; bells: number; gain: number; duration: number; rms: number }
  }).measure())
  await page.goto(preview)
  await page.locator('#fly').click()
  await page.waitForFunction(() => 'measure' in window)
  await page.waitForTimeout(800)
  const playing = await read()
  expect(playing.duration).toBeCloseTo(48, 1)
  expect(playing.rms).toBeGreaterThan(0.005)
  expect(playing.gain).toBeCloseTo(0.82, 2)
  await page.locator('#pause').click()
  await expect.poll(async () => (await read()).gain).toBeLessThan(0.10)
  await page.locator('#pause-settings').click()
  await page.locator('#music').press('Home')
  await page.locator('#settings .primary').click()
  await page.locator('#restart').click()
  await expect.poll(async () => (await read()).gain).toBeLessThan(0.0001)
  await expect.poll(async () => (await read()).bells, { timeout: 15000 }).toBe(2)
  expect((await read()).count).toBe(1)
  await page.reload()
  await page.locator('#options').click()
  await expect(page.locator('#music')).toHaveValue('0')
  await expect(page.locator('#effects')).toHaveValue('100')
})
