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
  // pressed directly: the words drift a little, and a robot that waits for them to hold still scrolls the page away
  await page.getByRole('button', { name: /^Look at Part Five,/ }).evaluate((b: HTMLElement) => b.click())
  await expect(page.getByRole('link', { name: 'Enter Part Five' })).toBeVisible()
  await page.getByRole('link', { name: 'Enter Part Five' }).evaluate((a: HTMLElement) => a.click())
  await expect(page.getByRole('heading', { level: 1 })).toContainText('The Power of Thought')
  expect(bad).toEqual([])
})

/** Go to every passage in a part, a little way in, and see that a phrase of it is alight on the screen. */
test('every passage lights up as it is read', async ({ page }) => {
  test.setTimeout(400_000)
  for (const part of [1, 3, 5, 16]) {
    await page.goto(`./?measure#/${part}`); await drawn(page)
    await page.waitForFunction(p => (window as any).engine?.ready && document.querySelector<HTMLElement>('.chapter')?.dataset.part === String(p), part, { timeout: 60_000 })
    await page.waitForTimeout(500)
    const dark = await page.evaluate(async () => {
      const e = (window as any).engine, out: string[] = []; e.measure()
      for (const b of e.beats.filter((b: any) => b.reader)) {
        e.blink(); scrollTo({ top: b.top + b.hold * 0.45, behavior: 'instant' })
        let ok = false
        for (let i = 0; i < 100 && !ok; i++) { await new Promise(r => setTimeout(r, 100)); ok = [...b.el.querySelectorAll('.phrase')].some((l: any) => { const r = l.getBoundingClientRect(); return +l.style.opacity > 0.9 && +b.words.style.opacity > 0.9 && r.top > 0 && r.bottom < innerHeight && r.left >= -2 && r.right <= innerWidth + 2 }) }
        if (!ok) out.push(b.el.textContent.slice(0, 60))
      }
      return out
    })
    expect(dark, `part ${part}`).toEqual([])
  }
})

test('one key press moves one phrase, and still pictures show whole pages', async ({ page }) => {
  await page.goto('./?measure#/1'); await drawn(page); await page.waitForFunction(() => (window as any).engine?.ready, undefined, { timeout: 60_000 })
  const at = () => page.evaluate(() => (window as any).engine.beats.find((b: any) => b.reader).reader.at)
  await page.evaluate(() => { const e = (window as any).engine; e.measure(); const b = e.beats.find((b: any) => b.reader); e.blink(); scrollTo({ top: e.spot(b.el), behavior: 'instant' }) })
  await expect.poll(at, { timeout: 15_000 }).toBe(0)
  for (const n of [1, 2, 3]) { await page.keyboard.press('ArrowDown'); await expect.poll(at, { timeout: 15_000 }).toBe(n) }
  await page.keyboard.press('ArrowUp'); await expect.poll(at, { timeout: 15_000 }).toBe(2)
  await page.evaluate(() => (window as any).engine.freeze(true)) // a slow machine: the picture rests, the words go on
  await page.keyboard.press('ArrowDown'); await expect.poll(at, { timeout: 15_000 }).toBe(3)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.along')).toHaveCount(0)
  await expect(page.locator('.lesson .plain').first()).toBeAttached()
  await expect(page.locator('#letter .words.here').first()).toBeVisible() // and you are still where you were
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
