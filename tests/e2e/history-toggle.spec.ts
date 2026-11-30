import { devices, expect, test, type Locator, type Page } from '@playwright/test'
import { skipWelcome } from './support/welcome'
import { strings } from '../../src/strings/pt-BR'
import { clearEmulators } from './support/emulator'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const t = strings.family.historyToggle
const nav = (page: Page) =>
  page.getByRole('navigation', { name: strings.nav.label })

/** The invisible input sits under the tab bar's reach: toggle by keyboard instead of a forced pointer click. */
async function toggle(page: Page, sw: Locator) {
  // Disabled while the screen's item subscription loads (the switch cannot tell yet whether the cart is empty)
  await expect(sw).toBeEnabled()
  await sw.focus()
  await page.keyboard.press('Space')
}

test('S-171 AC1-4: switch, blocked with checked items, prices disabled, tab and routes', async ({
  page,
}) => {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill('ana@example.com')
  await page.getByLabel(strings.login.password).fill('secret123')
  await page.getByRole('button', { name: strings.login.signUp }).click()
  await page.getByLabel(strings.family.nameLabel).fill('Casa')
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page)
  const historyTab = nav(page).getByRole('link', { name: strings.history.link, exact: true })
  await expect(historyTab).toBeVisible()

  // an item in the cart blocks turning the history off
  await page.getByLabel(strings.list.addLabel).fill('arroz')
  await page.getByLabel(strings.list.addLabel).press('Enter')
  await page.getByRole('checkbox', { name: 'arroz' }).click()
  await expect(page.getByRole('checkbox', { name: 'arroz' })).toBeChecked()
  await nav(page).getByRole('link', { name: strings.family.title, exact: true }).click()
  const hist = page.getByRole('switch', { name: t.label })
  await toggle(page, hist)
  await expect(page.getByText(t.blocked)).toBeVisible()
  await expect(hist).toBeChecked()
  await page.screenshot({ path: 'test-results/s171-blocked.png' })

  // without checked items it turns off
  await nav(page).getByRole('link', { name: strings.nav.list, exact: true }).click()
  await page.getByRole('checkbox', { name: 'arroz' }).click()
  await nav(page).getByRole('link', { name: strings.family.title, exact: true }).click()
  await toggle(page, hist)
  await expect(hist).not.toBeChecked()
  await expect(historyTab).toHaveCount(0)
  const prices = page.getByRole('switch', { name: strings.family.prices.label })
  await expect(prices).toBeDisabled()
  await expect(page.getByText(t.pricesNeedHistory)).toBeVisible()
  await page.screenshot({ path: 'test-results/s171-off.png' })

  for (const path of ['/historico', '/historico/2026-11', '/finalizar']) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/lista$/)
  }
})
