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
