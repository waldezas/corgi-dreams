import {test,expect} from './check'
import {tracks,zones} from '../../src/config/zones'

test('four independent long flights keep their own music through wraps and restarts',async({page},info)=>{
  const files:string[]=[]
  page.on('request',req=>{
    if(req.url().endsWith('.mp3'))files.push(req.url().split('/').pop()!)
  })
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    const levels:GainNode[]=[],sources:AudioBufferSourceNode[]=[]
    const ended=new Set<AudioBufferSourceNode>()
    const scheduled=new Map<AudioParam,number>()
    const spans=new Map<AudioParam,number>()
    const set=AudioParam.prototype.setValueAtTime,ramp=AudioParam.prototype.linearRampToValueAtTime
    AudioParam.prototype.setValueAtTime=function(value,when){
      scheduled.set(this,when)
      return set.call(this,value,when)
    }
    AudioParam.prototype.linearRampToValueAtTime=function(value,when){
      if(scheduled.has(this))spans.set(this,when-scheduled.get(this)!)
      return ramp.call(this,value,when)
    }
    AudioNode.prototype.connect=new Proxy(AudioNode.prototype.connect,{
      apply(target,node,args){
        if(node instanceof AudioBufferSourceNode && node.loop && node.buffer!.duration>10 && args[0] instanceof GainNode)
        {
          levels.push(args[0])
          sources.push(node)
          node.addEventListener('ended',()=>ended.add(node))
        }
        return Reflect.apply(target,node,args)
      }
    })
    AudioBufferSourceNode.prototype.start=function(when){
      start.call(this,when)
      if(this.loop && this.buffer!.duration>10)document.body.dataset.tracks=String(levels.length)
    }
    Object.assign(window,{
      levels:()=>levels.map(l=>l.gain.value),
      playing:()=>sources.map((node,id)=>ended.has(node)?-1:id).filter(id=>id>=0),
      spans:()=>levels.map(l=>spans.get(l.gain)),
    })
  })
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now()+2000))
  await page.goto('/')
  const tick=async(n:number)=>page.evaluate(n=>{
    window.dreamDebug.advance(n)
    document.getAnimations().forEach(a=>a.finish())
    return window.dreamDebug.sample()
  },n)
  await page.click('#map')
  await expect(page.locator('body')).toHaveAttribute('data-tracks','1')
  await expect(page.locator('#region option')).toHaveCount(4)
  for(let i=0;i<4;i++){
    await page.selectOption('#region',String(i))
    await expect(page.locator('body')).toHaveAttribute('data-tracks',String(i+1))
    if(i>0){
      const read=()=>page.evaluate(()=>(window as unknown as {levels:()=>number[];playing:()=>number[]}).playing())
      await expect.poll(read).toEqual([i])
      const levels=await page.evaluate(()=>(window as unknown as {levels:()=>number[]}).levels())
      expect(levels[i]).toBe(1)
    }
    await page.click('#cotton')
    expect((await tick(160)).distance).toBeLessThan(42)
    await page.screenshot({path:info.outputPath(['cotton.png','sea.png','winter.png','neon.png'][i])})
    if(i===3){
      await tick(270)
      await page.screenshot({path:info.outputPath('neon-slide.png')})
    }
    let last=0,wrapped=false
    for(let n=0;n<40;n++){
      const s=await tick(260)
      await expect(page.locator('.world h1')).toHaveText(zones[i][0])
      if(s.distance<last){wrapped=true;break}
      last=s.distance
    }
    expect(last).toBeGreaterThan(1550)
    expect(wrapped).toBe(true)
    await page.keyboard.press('r')
    expect((await tick(0)).distance).toBe(0)
    await expect(page.locator('.world h1')).toHaveText(zones[i][0])
    await expect(page.locator('body')).toHaveAttribute('data-tracks',String(i+1))
    expect(files.sort()).toEqual(tracks.map(t=>t+'.mp3').sort())
    await page.click('#home-button')
    await tick(192)
    await expect(page.locator('#levels [aria-pressed=true]')).toHaveText(zones[i][0])
    await page.screenshot({path:info.outputPath(['home.png','harbor.png','dream.png','neon-home.png'][i])})
    if(i<3)await page.click('#map')
  }
  const buttons=page.locator('#levels button')
  await expect(buttons).toHaveCount(4)
  await buttons.nth(0).click()
  await expect(page.locator('body')).toHaveAttribute('data-tracks','5')
  await buttons.nth(1).click()
  await buttons.nth(2).click()
  await expect(page.locator('body')).toHaveAttribute('data-tracks','7')

  const final=await page.evaluate(()=>(window as unknown as {levels:()=>number[]}).levels())
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {playing:()=>number[]}).playing())).toEqual([6])
  expect(final[6]).toBeCloseTo(1,3)
  await page.reload()
  await expect(page.locator('#theme')).toContainText('Winter Wonderland')
  await buttons.nth(0).click()
  await page.click('#fly')
  await page.evaluate(()=>{Math.random=()=>0})
  await page.keyboard.press('r')
  const s=await tick(1100)
  expect(s.count).toBe(3)
  expect(s.time-(s as typeof s & {rainbowAt:number}).rainbowAt).toBeLessThan(6)
  await tick(45)
  await page.screenshot({path:info.outputPath('rainbow.png')})
})

test('winter renders at low and high quality with named menu controls',async({page})=>{
  for(const quality of ['low','high']){
    await page.goto('/')
    await page.evaluate(q=>{
      localStorage.setItem('dreamy.region','6')
      localStorage.setItem('dreamy-corgi.settings.v1',JSON.stringify({quality:q}))
    },quality)
    await page.reload()
    for(const button of await page.locator('#home button:visible').all())await expect(button).toHaveAccessibleName(/.+/)
    await page.click('#fly')
    const result=await page.evaluate(async()=>{
      const next=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve))
      const start=await next()
      let end=start,frames=0
      while(end-start<1600){end=await next();frames++}
      return {width:document.querySelector('canvas')!.width,fps:frames*1000/(end-start)}
    })
    expect(result.width).toBe(quality==='low'?1024:1280)
    console.log(quality,result)
  }
})

test('neon bloom renders at low and high quality and survives portrait resizing',async({page},info)=>{
  for(const quality of ['low','high']){
    await page.goto('/')
    await page.evaluate(q=>{
      localStorage.setItem('dreamy.level','on-synthwave-loop')
      localStorage.setItem('dreamy-corgi.settings.v1',JSON.stringify({quality:q}))
    },quality)
    await page.reload()
    await page.click('#fly')
    await page.waitForTimeout(1400)
    const fps=await page.evaluate(async()=>{
      const next=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve))
      const start=await next()
      let end=start,frames=0
      while(end-start<1600){end=await next();frames++}
      return frames*1000/(end-start)
    })
    console.log('neon bloom',quality,{fps})
    await page.screenshot({path:info.outputPath('glow-'+quality+'.png')})
    await page.setViewportSize({width:390,height:844})
    await page.screenshot({path:info.outputPath('glow-portrait-'+quality+'.png')})
    await page.click('#home-button')
    await expect(page.locator('#brand')).toHaveText('Corgi Dreams')
    await page.locator('#levels button').first().click()
    await page.click('#fly')
    await expect(page.locator('.world h1')).toHaveText('Cotton Candy Sky')
    await page.setViewportSize({width:1280,height:720})
  }
})

test('three-lane neon platforms remain continuous along the course', async ({ page }, info) => {
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 2000))
  await page.addInitScript(() => localStorage.setItem('dreamy.level', 'on-synthwave-loop'))
  await page.goto('/')
  await page.locator('#fly').click()
  for (const distance of [85, 335, 395]) {
    await page.evaluate(target => {
      for (let i = 0; i < 300 && window.dreamDebug.sample().distance < target; i++)
        window.dreamDebug.advance(15)
    }, distance)
    await page.screenshot({ path: info.outputPath('platform-' + distance + '.png'), animations: 'disabled' })
  }
  await expect(page.locator('.world h1')).toHaveText('Neon Night Ride')
})
