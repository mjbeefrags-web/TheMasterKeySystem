import { appendFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const PARTS = Array.from({ length: 24 }, (_, i) => i + 1)
/** Anything the page throws, and any shader the browser refuses to compile. */
function listen(page: Page) {
  const bad: string[] = []
  page.on('pageerror', e => bad.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) bad.push(m.text().slice(0, 400)) })
  return bad
}
const drawn = (page: Page) => page.waitForFunction(() => !!(window as any).engine?.world || !document.createElement('canvas').getContext('webgl2'), undefined, { timeout: 60_000 })
const row = (line: string) => { console.log(line); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + '\n') }

test('the cover opens the course', async ({ page }) => {
  const bad = listen(page)
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(bad).toEqual([])
})

test('the book, search and glossary work from the keyboard', async ({ page, isMobile }) => {
  const bad = listen(page)
  await page.goto('./#/2')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const open = page.getByRole('button', { name: isMobile ? 'Contents' : 'Search', exact: true })
  await open.focus(); await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Search', exact: true }).click()
  await dialog.getByRole('searchbox').fill('watchman gate')
  await expect(dialog.getByRole('status')).toContainText('passages')
  await dialog.getByRole('searchbox').fill('') // with words in it, the first Escape only empties the box
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(bad).toEqual([])
})

for (const part of PARTS) test(`part ${part} opens, draws and fits`, async ({ page }, info) => {
  const bad = listen(page), t = Date.now()
  await page.goto(`./?measure#/${part}`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await drawn(page)
  const load = Date.now() - t
  const run = await page.evaluate(async () => {
    const e = (window as any).engine
    const out: number[] = []
    for (const u of [1.2, 3.45, 9.1]) {
      e?.goTo(u); await new Promise(r => setTimeout(r, 600))
      out.push(await new Promise<number>(r => { let n = 0; const s = performance.now(), f = () => { n++; performance.now() - s < 1200 ? requestAnimationFrame(f) : r(n / (performance.now() - s) * 1000) }; requestAnimationFrame(f) }))
    }
    const g = document.querySelector('canvas')?.getContext('webgl2'), x = g?.getExtension('WEBGL_debug_renderer_info')
    return { fps: out.map(Math.round), gl: g ? String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : 'none', wide: document.documentElement.scrollWidth - innerWidth }
  })
  if (part === 1) row(`\n### ${info.project.name}\n\nDrawn by: ${run.gl}\n\n| Part | Ready (ms) | Frames per second at three places |\n| --- | --- | --- |`)
  row(`| ${part} | ${load} | ${run.fps.join(', ')} |`)
  expect(run.gl, 'the pictures are really drawn').not.toBe('none')
  expect(run.wide).toBeLessThanOrEqual(1)
  expect(bad).toEqual([])
})
