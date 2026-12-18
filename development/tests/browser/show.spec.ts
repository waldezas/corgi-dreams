import { test, expect } from './check'
import { acts } from '../../src/characters/show'

test('all uninterrupted tricks and standard controller input', async ({page},info)=>{
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now()+2000))
  await page.addInitScript(()=>{
    const pad = {mapping:'standard', axes:[0], buttons:Array.from({length:10},()=>({pressed:false}))}
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
    Object.assign(window,{pad})
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(when){
      if(!this.loop)document.body.dataset.cloud='yes'
      start.call(this,when)
    }
  })
  await page.goto('/')
  await page.locator('#fly').click()
  await page.clock.runFor(40)
  await expect(page.locator('#trick-key')).toHaveText('A')
  await expect(page.locator('#trick')).toHaveAttribute('aria-label', 'Random trick (Xbox A)')
  await expect(page.locator('#steer-label')).toHaveText('Left stick · Steer')
  await expect(page.locator('body')).toHaveAttribute('data-cloud','yes')
  const advance=(n:number)=>page.evaluate(n=>window.dreamDebug.advance(n),n)
  const pad=async (button:number,x=0)=>{
    await page.evaluate(([i,x])=>{
      const p=Reflect.get(window,'pad')
      p.axes[0]=x
      p.buttons.forEach((b:{pressed:boolean},j:number)=>b.pressed=i===j)
    },[button,x])
    await page.clock.runFor(40)
  }
  const names=new Set<string>()
  for(let i=0;i<acts.length;i++){
    if(i===0)await pad(0)
    else if(i===1)await page.locator('#trick').click()
    else await page.keyboard.press('m')
    await advance(86)
    const name=await page.locator('.world h1').innerText()
    names.add(name)
    await page.keyboard.press('m')
    await advance(18)
    await expect(page.locator('.world h1')).toHaveText(name)
    await page.screenshot({path:info.outputPath('act-'+acts.indexOf(name)+'.png'),clip:{x:410,y:280,width:460,height:410}})
    await advance(150)
    await expect(page.locator('#trick')).toBeEnabled()
    await pad(-1)
  }
  expect(names).toEqual(new Set(acts))
  await pad(9)
  await pad(-1,-1)
  await advance(60)
  expect(await page.evaluate(()=>window.dreamDebug.sample().x)).toBeLessThan(-6)
  await pad(1)
  await expect(page.locator('#pause-panel')).toBeVisible()
  await pad(9)
  expect(await page.evaluate(()=>window.dreamDebug.sample().time)).toBeLessThan(0.1)
  await page.evaluate(() => { Reflect.get(window, 'pad').connected = false })
  await page.clock.runFor(40)
  await expect(page.locator('#trick-key')).toHaveText('M')
  await expect(page.locator('#steer-key')).toHaveText('←→')
  await expect(page.locator('#trick')).toHaveAttribute('aria-label', 'Random trick (M)')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => { Reflect.get(window, 'pad').connected = true })
  await page.clock.runFor(40)
  await expect(page.locator('.keys')).toBeVisible()
  await expect(page.locator('.touch')).toBeHidden()
  await expect(page.locator('#trick-badge')).toHaveText('A')
  const trickBounds = await page.locator('#trick').boundingBox()
  const hintsBounds = await page.locator('.keys').boundingBox()
  expect(trickBounds!.y + trickBounds!.height).toBeLessThan(hintsBounds!.y)
  await page.screenshot({ path: info.outputPath('xbox-portrait.png'), animations: 'disabled' })
  await page.evaluate(() => { Reflect.get(window, 'pad').connected = false })
  await page.clock.runFor(40)
  await expect(page.locator('.keys')).toBeHidden()
  await expect(page.locator('.touch')).toBeVisible()
})
