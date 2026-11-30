import { devices, expect, test } from '@playwright/test'
import { clearEmulators } from './support/emulator'
import { twoMembers } from './support/members'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const names = Array.from({ length: 16 }, (_, i) => `item${String(i + 1).padStart(2, '0')}`)

test('S-096 AC7: progress bar stays at the top after scrolling to the last item', async ({
  browser,
}) => {
  const { ana } = await twoMembers(browser, names)
  await ana.goto('/lista')
  const bar = ana.getByRole('progressbar', { name: 'Itens no carrinho' })
  await expect(bar).toHaveAttribute('aria-valuemax', '16')
  await ana.getByRole('listitem').filter({ hasText: 'item16' }).scrollIntoViewIfNeeded()
  await ana.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(bar).toBeVisible()
  const box = (await bar.boundingBox())!
  expect(box.y).toBeLessThan(40)
  const first = await ana.getByRole('listitem').first().boundingBox()
  expect(first!.y + first!.height).toBeLessThanOrEqual(box.y) // first row scrolled away, not covered
  await expect(ana.getByRole('listitem').filter({ hasText: 'item16' })).toBeVisible()
})

for (const scheme of ['light', 'dark'] as const) {
  test(`S-161 AC1 / S-162 AC1 (${scheme}): visible track and card-backed rows with the radius rule`, async ({
    browser,
  }) => {
    const { ana } = await twoMembers(browser, ['arroz', 'feijão', 'leite'])
    await ana.emulateMedia({ colorScheme: scheme })
    await ana.setViewportSize({ width: 375, height: 800 })
    await ana.goto('/lista')
    const bar = ana.getByRole('progressbar', { name: 'Itens no carrinho' })
    await expect(bar).toBeVisible()
    const css = (sel: ReturnType<typeof ana.locator>, p: string) =>
      sel.evaluate((e, prop) => getComputedStyle(e).getPropertyValue(prop), p)
    const pageBg = await css(ana.locator('body'), 'background-color')
    const track = await css(bar, 'background-color')
    const fill = await css(bar.locator('div'), 'background-color')
    expect(track).not.toBe(pageBg)
    expect(track).not.toBe(fill)
    expect(parseFloat(await css(bar, 'border-top-left-radius'))).toBeGreaterThan(0)

    const rows = ana.getByRole('region', { name: 'Sem categoria' }).locator('li')
    await expect(rows).toHaveCount(3)
    expect(await css(rows.first(), 'background-color')).not.toBe(pageBg)
    expect(await css(rows.nth(1), 'border-bottom-left-radius')).toBe('0px')
    expect(parseFloat(await css(rows.last(), 'border-bottom-left-radius'))).toBeGreaterThan(0)
    await ana.screenshot({
      path: `/tmp/claude-1000/-home-arlan-ai-tests-shopping-list/14a79db0-513a-4e8c-8629-01a6a6772724/scratchpad/list-${scheme}.png`,
    })
  })
}
