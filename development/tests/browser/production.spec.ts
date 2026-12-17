import { test, expect } from './check'
import { preview } from '../../playwright.config'
import { pickup } from '../../src/config/game'

test('production subpath, real-time rendering, controls and pickup', async ({ page, browser }, info) => {
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (when) {
      const root = document.documentElement
      root.dataset.notes = String(Number(root.dataset.notes || 0) + 1)
      start.call(this, when)
    }
  })
  await page.goto(preview)
  await page.locator('#fly').click()
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('canvas')).toBeVisible()
  expect(await page.evaluate(() => 'dreamDebug' in window)).toBe(false)
  await page.keyboard.press('F3')
  await expect(page.locator('#stats')).toBeHidden()
  await page.getByRole('button', { name: 'Pause flight' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.screenshot({ path: info.outputPath('pause.png') })
  await page.getByRole('button', { name: 'Resume' }).click()
  await page.keyboard.down('ArrowLeft')
  await page.waitForTimeout(300)
  await page.keyboard.up('ArrowLeft')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Restart flight' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  const perf = await page.evaluate(async () => {
    const gl = document.querySelector('canvas')!.getContext('webgl2')!
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
    const next = () => new Promise<number>(resolve => requestAnimationFrame(resolve))
    const start = await next()
    let last = start, frames = 0
    while (last - start < 3000) {
      last = await next()
      frames++
    }
    return { gpu, frames, fps: frames * 1000 / (last - start), ms: (last - start) / frames }
  })
  console.log(browser.version(), perf)
  await expect(page.locator('output')).toHaveText('1', { timeout: 20000 })
  await expect(page.locator('#points')).toHaveText(String(pickup.points))
  await expect(page.locator('html')).toHaveAttribute('data-notes', '2')
  await page.screenshot({ path: info.outputPath('production.png') })
  await page.keyboard.press('p')
  await page.locator('#pause-settings').click()
  await page.locator('#sound').click()
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false')
  await page.locator('#settings .primary').click()
  await page.keyboard.press('r')
  await expect(page.locator('output')).toHaveText('1', { timeout: 20000 })
  await expect(page.locator('html')).toHaveAttribute('data-notes', '2')
  await page.keyboard.press('r')
  await expect(page.locator('output')).toHaveText('0')
})
