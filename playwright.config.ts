import { defineConfig, devices } from '@playwright/test'
const url = process.env.SITE ?? 'http://localhost:4173/'
export default defineConfig({
  testDir: 'tests', timeout: 120_000, retries: process.env.CI ? 1 : 0, workers: 1, reporter: [['list']],
  use: { baseURL: url, trace: 'off', screenshot: 'only-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--enable-unsafe-swiftshader'] } } },
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome', launchOptions: { args: ['--enable-unsafe-swiftshader'] } } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge', launchOptions: { args: ['--enable-unsafe-swiftshader'] } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], headless: !process.env.CI, launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'iphone', use: { ...devices['iPhone 12'] } },
    { name: 'android', use: { ...devices['Pixel 5'] } },
  ],
  webServer: process.env.SITE ? undefined : { command: 'npm run preview -- --port 4173 --strictPort', url, reuseExistingServer: !process.env.CI },
})
