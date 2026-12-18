import { test, expect } from './check'

test('finite flights save results once and support restart, other levels and menu', async ({ page }, info) => {
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 2000))
  await page.goto('/')
  await page.locator('#options').click()
  await expect(page.locator('#infinite')).toBeChecked()
  await page.locator('#infinite').uncheck()
  await page.locator('#settings .primary').click()
  await page.reload()
  await page.locator('#options').click()
  await expect(page.locator('#infinite')).not.toBeChecked()
  await page.locator('#settings .primary').click()
  await page.locator('#fly').click()
  const advance = (ticks: number) => page.evaluate(n => window.dreamDebug.advance(n), ticks)
  for (let level = 0; level < 4; level++) {
    await advance(18000)
    await expect(page.locator('#results')).toBeVisible()
    await expect(page.locator('#results-summary')).toContainText('sheep collected')
    const saved = await page.evaluate(() => localStorage.getItem('dreamy-corgi.home.v1'))
    await advance(200)
    expect(await page.evaluate(() => localStorage.getItem('dreamy-corgi.home.v1'))).toBe(saved)
    if (level === 0) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.screenshot({ path: info.outputPath('results-portrait.png'), animations: 'disabled' })
      await page.locator('#results-restart').click()
      await expect(page.locator('#results')).not.toBeVisible()
      expect(await page.evaluate(() => window.dreamDebug.sample().count)).toBe(0)
      await advance(18000)
      await expect(page.locator('#results')).toBeVisible()
    }
    if (level < 3) {
      await page.locator('#results-next').selectOption(String(level + 1))
      await page.locator('#results-play').click()
      await expect(page).toHaveTitle('Corgi Dreams · ' + ['Sea of Pines', 'Winter Wonderland', 'Neon Night Ride'][level])
    }
  }
  await page.locator('#results-menu').click()
  await expect(page.locator('#home')).toBeVisible()
  await expect(page.locator('#brand')).toBeVisible()
  await expect(page.locator('#results')).not.toBeVisible()
})
