import { devices, expect, test, type Page } from '@playwright/test'
import { strings } from '../../src/strings/pt-BR'
import { clearEmulators } from './support/emulator'
import { setListPref } from './support/listPrefs'
import { skipWelcome } from './support/welcome'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const t = strings.listPrefs
const field = (page: Page) => page.getByLabel(strings.list.addLabel)
const names = (page: Page) =>
  page
    .getByRole('main')
    .getByRole('checkbox')
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''))

async function setup(page: Page) {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill('ana@example.com')
  await page.getByLabel(strings.login.password).fill('secret123')
  await page.getByRole('button', { name: strings.login.signUp }).click()
  await expect(page).toHaveURL(/\/grupo$/)
  await page.getByLabel(strings.family.nameLabel).fill('Casa')
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page)
  await page.goto('/lista')
  for (const n of ['feijão', 'arroz', 'leite']) {
    await field(page).fill(n)
    await field(page).press('Enter')
    await expect(page.getByRole('checkbox', { name: n })).toBeVisible()
  }
  await page.getByRole('button', { name: strings.list.edit('leite') }).click()
  await page.getByRole('radio', { name: strings.tags.label.urgent }).click()
  await page.getByRole('button', { name: strings.item.save }).click()
  await expect(page).toHaveURL(/\/lista$/)
  await page.getByRole('checkbox', { name: 'arroz' }).click()
}

async function setSort(page: Page, label: string) {
  await page.getByRole('button', { name: t.open }).click()
  const sheet = page.getByRole('dialog', { name: t.title })
  await sheet.getByRole('radio', { name: label }).click()
  await sheet.getByRole('button', { name: strings.overlay.close }).click()
  await expect(sheet).toBeHidden()
}

test('S-168: group off, sort modes and vibrate persist after reload', async ({ page }) => {
  await setup(page)
  await expect(page.getByRole('region', { name: strings.noCategory })).toBeVisible()
  expect(await names(page)).toEqual(['feijão', 'leite', 'arroz'])

  await setSort(page, t.sortTag)
  expect(await names(page)).toEqual(['leite', 'feijão', 'arroz'])
  await setSort(page, t.sortAdded)
  expect(await names(page)).toEqual(['feijão', 'leite', 'arroz'])

  await setListPref(page, t.groupByCategory, false)
  await expect(page.getByRole('region', { name: strings.noCategory })).toHaveCount(0)
  await expect(page.getByRole('region', { name: t.flatList })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('region', { name: t.flatList })).toBeVisible()
  expect(await names(page)).toEqual(['feijão', 'leite', 'arroz'])
  await page.getByRole('button', { name: t.open }).click()
  const sheet = page.getByRole('dialog', { name: t.title })
  await expect(sheet.getByRole('radio', { name: t.sortAdded })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  await expect(sheet.getByRole('switch', { name: t.groupByCategory })).not.toBeChecked()
})

test('S-168: vibrate on check calls navigator.vibrate and persists', async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as unknown as { __v: number[] }).__v = []
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: (p: number) => {
        ;(window as unknown as { __v: number[] }).__v.push(p)
        return true
      },
    })
  })
  await setup(page)
  const calls = () => page.evaluate(() => (window as unknown as { __v: number[] }).__v.length)
  expect(await calls()).toBe(0)
  await setListPref(page, t.vibrate, true)
  await page.reload()
  await page.getByRole('checkbox', { name: 'feijão' }).click()
  await expect.poll(calls).toBe(1)
  await page.getByRole('button', { name: t.open }).click()
  await expect(page.getByRole('switch', { name: t.vibrate })).toBeChecked()
})

test('S-168: vibrate switch is disabled with a hint when unsupported', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: undefined })
  })
  await setup(page)
  await page.getByRole('button', { name: t.open }).click()
  const sheet = page.getByRole('dialog', { name: t.title })
  await expect(sheet.getByRole('switch', { name: t.vibrate })).toBeDisabled()
  await expect(sheet.getByText(t.vibrateUnavailable).last()).toBeVisible()
})
