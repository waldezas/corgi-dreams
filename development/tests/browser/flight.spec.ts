import type { Page } from '@playwright/test'
import { test, expect } from './check'
import { length, sheep } from '../../src/config/course'
import { flight, flock, pickup, visual } from '../../src/config/game'
import { Session } from '../../src/core/session'
import type { Pose } from '../../src/flight/physics'

type Sample = Pose & {
  fov: number; centerX: number; center: number; size: number; paused: boolean; count: number
  points: number; following: number; hug: boolean; poof: boolean
  geometries: number; textures: number; programs: number; calls: number; particles: number
}
declare global {
  interface Window { dreamDebug: { sample(): Sample; advance(t: number): void } }
}

async function advance(page: Page, ticks = 0) {
  return page.evaluate(t => {
    window.dreamDebug.advance(t)
    return window.dreamDebug.sample()
  }, ticks)
}

test.beforeEach(async ({ page }) => {
  // Control the simulation clock without changing the browser renderer or input.
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 2000))
  await page.goto('/')
  await page.waitForFunction(() => window.dreamDebug !== undefined, null, { polling: 50 })
  await page.evaluate(() => document.fonts.ready)
  await page.locator('#fly').click()
  await page.evaluate(() => document.getAnimations().forEach(a => a.finish()))
})

test('camera composition in three desktop viewports', async ({ page }, info) => {
  for (const [width, height] of [[1280, 720], [1920, 1080], [1024, 768]]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    const s = await advance(page)
    console.log(width, height, 'center', s.center, 'size', s.size, 'draw calls', s.calls)
    expect(Math.abs(s.centerX - 0.5)).toBeLessThan(0.01)
    expect(s.center).toBeGreaterThan(0.65)
    expect(s.center).toBeLessThan(0.71)
    expect(s.size).toBeGreaterThan(0.12)
    expect(s.size).toBeLessThan(0.16)
    await page.screenshot({ path: info.outputPath('sky-' + width + '.png') })
  }
})

test('steering, pause, window blur, restart and statistics', async ({ page }, info) => {
  for (const [key, axis, sign] of [
    ['a','x',-1], ['ArrowLeft','x',-1],
    ['d','x',1], ['ArrowRight','x',1],
  ] as const) {
    await page.keyboard.press('r')
    await page.keyboard.down(key)
    const s = await advance(page, 48)
    expect(s[axis] * sign).toBeGreaterThan(3)
    if (key === 'a' || key === 'd') {
      expect(s.bank * sign).toBeLessThan(-0.7)
      expect(s.size).toBeGreaterThan(0.12)
      expect(s.size).toBeLessThan(0.16)
      await page.screenshot({ path: info.outputPath(key === 'a' ? 'bank-left.png' : 'bank-right.png') })
    }
    await page.keyboard.up(key)
    expect((await advance(page, 20))[axis] * sign).toBeGreaterThan(s[axis] * sign)
    if (axis === 'x') {
      const level = await advance(page, 60)
      expect(Math.abs(level.bank)).toBeLessThan(0.01)
      expect(Math.abs(level.centerX - 0.5)).toBeLessThan(0.01)
    }
  }
  await page.keyboard.press('r')
  await page.keyboard.down('a')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const paused = await advance(page)
  expect(paused.paused).toBe(true)
  expect(await advance(page, 300)).toEqual(paused)
  await page.keyboard.press('Escape')
  expect((await advance(page, 60)).x).toBeCloseTo(paused.x)
  await page.keyboard.up('a')
  await page.keyboard.down('w')
  const ride = await advance(page, 60)
  await page.keyboard.up('w')
  await page.keyboard.press('r')
  expect((await advance(page, 120)).y).toBeCloseTo(ride.y)
  await page.keyboard.press('p')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('r')
  const s = await advance(page)
  expect(s.time).toBe(0)
  expect(s.x).toBe(0)
  expect(s.paused).toBe(false)
  await page.keyboard.press('F3')
  await page.clock.runFor(600)
  await expect(page.locator('#stats')).toContainText('FPS')
  await page.keyboard.press('F3')
  await expect(page.locator('#stats')).toBeHidden()
})

test('corgi looks back, waves and flips in open sky', async ({ page }, info) => {
  const pilot = new Session()
  let ticks = 0
  for (const [name, at] of [['wave', 19.5], ['yawn', 375], ['flip', 460]] as const) {
    while (pilot.pose.distance < at) {
      pilot.frame(flight.step, { x: 0 })
      ticks++
    }
    const s = await advance(page, ticks)
    expect(s.distance).toBeCloseTo(pilot.pose.distance)
    expect(s.center).toBeGreaterThan(0.52)
    expect(s.center).toBeLessThan(0.8)
    ticks = 0
    await page.screenshot({ path: info.outputPath(name + '.png') })
  }
})

test('a short sidestep passes the sheep without collecting it', async ({ page }, info) => {
  await page.keyboard.down('d')
  await advance(page, 14)
  await page.keyboard.up('d')
  const s = await advance(page, 233)
  expect(s.x).toBeGreaterThan(pickup.halfWidth)
  expect(s.poof).toBe(true)
  expect(s.hug).toBe(false)
  await page.screenshot({ path: info.outputPath('poof.png') })
  expect((await advance(page, 60)).poof).toBe(false)
  expect(s.count).toBe(0)
  await expect(page.locator('output')).toHaveText('0')
})

test('pickup, wind and two full course wraps retain bounded resources', async ({ page }, info) => {
  const caught = await advance(page, 255)
  expect(caught.hug).toBe(true)
  expect(caught.poof).toBe(false)
  expect(caught.count).toBe(1)
  expect(caught.following).toBe(1)
  expect(caught.points).toBe(pickup.points)
  await expect(page.locator('#points')).toHaveText(String(pickup.points))
  expect(caught.particles).toBe(visual.sparkles + visual.burst)
  await expect(page.locator('output')).toHaveText('1')
  await page.screenshot({ path: info.outputPath('rescue.png') })
  const ring = await advance(page, 85)
  expect(ring.boost).toBeGreaterThan(0)
  expect(ring.speed).toBeGreaterThan(flight.cruise)
  await expect(page.locator('#boost')).toBeVisible()
  await advance(page, 35)
  const wind = await advance(page, 100)
  expect(wind.wind).toBeGreaterThan(0.5)
  expect(wind.particles).toBe(visual.sparkles)
  expect(wind.x).toBeGreaterThan(0)
  await expect(page.locator('#breeze')).toBeVisible()
  await expect(page.locator('#breeze')).toHaveText(/Tailwind ↗ 2\.\d×/)
  expect(wind.speed).toBeGreaterThan(flight.cruise * 1.95)
  await page.screenshot({ path: info.outputPath('breeze.png') })
  const jump = await advance(page, 30)
  expect(jump.fov).toBeGreaterThan(73)
  await page.screenshot({ path: info.outputPath('hop.png') })
  const group = await advance(page, 620)
  expect(group.following).toBe(3)
  expect(group.points).toBe(pickup.points * 3)
  await page.clock.fastForward(1600)
  await page.screenshot({ path: info.outputPath('flock.png') })
  await expect(page.locator('#breeze')).toBeHidden()
  const resources = (s: Sample) => [s.geometries, s.textures, s.programs]
  const chunk = Math.round(length / flight.cruise / flight.step / 36)
  let wraps = 0, previous = group.distance, maxCalls = 0
  for (let i = 0; i < 80 && wraps < 2; i++) {
    const s = await advance(page, chunk)
    if (s.distance < previous) wraps++
    previous = s.distance
    maxCalls = Math.max(s.calls, maxCalls)
    if (i === 17 || i === 26) await page.screenshot({ path: info.outputPath('section-' + i + '.png') })
    expect(resources(s)).toEqual(resources(wind))
  }
  console.log({ wraps, resources: resources(wind), maxCalls })
  expect(wraps).toBe(2)
  await page.keyboard.press('r')
  expect((await advance(page)).following).toBe(0)
  await expect(page.locator('#points')).toHaveText('0')
  await expect(page.locator('output')).toHaveText('0')
})

test('fly the full course and bank with a large flock', async ({ page }, info) => {
  // Plan keyboard presses locally, then replay through the browser's real input handler.
  const s = new Session()
  const commands: { keys: string; frames: number }[] = []
  function steer(error: number, negative: string, positive: string) {
    return Math.abs(error) < 0.46 ? '' : error < 0 ? negative : positive
  }
  for (const [at, x] of sheep) {
    while (s.pose.distance < at) {
      const p = s.pose
      const keys = steer(x - p.x - p.vx * flight.coast, 'a', 'd')
      if (commands.at(-1)?.keys !== keys) commands.push({ keys, frames: 0 })
      commands[commands.length - 1].frames += 6
      const axes = { x: +keys.includes('d') - +keys.includes('a') }
      for (let i = 0; i < 6; i++) s.frame(flight.step, axes)
    }
  }
  expect(s.count).toBe(sheep.length)
  for (const cmd of commands) {
    for (const key of cmd.keys) await page.keyboard.down(key)
    await advance(page, cmd.frames)
    for (const key of cmd.keys) await page.keyboard.up(key)
  }
  const full = await advance(page, 90)
  expect(full.following).toBe(Math.min(sheep.length,2*flock.perSide))
  expect(full.following).toBe(2 * flock.perSide)
  expect(full.count).toBe(sheep.length)
  expect(full.points).toBe(pickup.points * sheep.length)
  await page.clock.fastForward(1600)
  await page.screenshot({ path: info.outputPath('full.png') })
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await page.keyboard.down('d')
  const bank = await advance(page, 45)
  await page.keyboard.up('d')
  expect(bank.following).toBe(full.following)
  expect(bank.bank).toBeLessThan(-0.7)
  await page.screenshot({ path: info.outputPath('full-turn.png') })
  await page.keyboard.down('a')
  const reversed = await advance(page, 60)
  await page.keyboard.up('a')
  expect(reversed.bank).toBeGreaterThan(0.7)
  expect(reversed.following).toBe(full.following)
  await page.screenshot({ path: info.outputPath('full-reverse.png') })
  await page.keyboard.press('p')
  expect((await advance(page, 60)).time).toBe(reversed.time)
  await page.keyboard.press('r')
  expect((await advance(page)).following).toBe(0)
})
