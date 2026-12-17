import { test as base, expect } from '@playwright/test'

export const test = base.extend<{ errors: string[] }>({
  errors: [async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('requestfailed', r => errors.push(r.url() + ': ' + r.failure()?.errorText))
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url() + ': ' + r.status()) })
    await use(errors)
    expect(errors).toEqual([])
  }, { auto: true }],
})
export { expect }
