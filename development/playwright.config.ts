import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const chrome = existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
const edge = existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')
const dev = 'http://127.0.0.1:5317'
const preview = 'http://127.0.0.1:5318/corgi-dreams/'

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 60000,
  reporter: 'list',
  use: { viewport: { width: 1280, height: 720 }, screenshot: 'only-on-failure' },
  projects: [
    { name: chrome ? 'Chrome' : 'Chromium', use: { channel: chrome ? 'chrome' : undefined, baseURL: dev } },
    ...(edge ? [{ name: 'Edge', testMatch: '**/production.spec.ts', use: { channel: 'msedge' } }] : []),
  ],
  webServer: [
    { command: 'npm run dev -- --host 127.0.0.1 --port 5317 --strictPort --bypass-lock', url: dev },
    { command: 'npm run preview -- --base /corgi-dreams/ --host 127.0.0.1 --port 5318 --strictPort', url: preview },
  ],
})
export { preview }
