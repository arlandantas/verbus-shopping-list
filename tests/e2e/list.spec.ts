import { setListPref } from './support/listPrefs'
import { devices, expect, test, type Browser, type Page } from '@playwright/test'
import { strings } from '../../src/strings/pt-BR'
import { setItemCategory } from './support/categorize'
import { skipWelcome } from './support/welcome'
import { clearEmulators, seedCategory } from './support/emulator'
import { twoMembers } from './support/members'
import { PREVIEW_URL } from '../support/ports.ts'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const PASSWORD = 'secret123'
const BASE_URL = PREVIEW_URL

async function signUp(page: Page, email: string) {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill(email)
  await page.getByLabel(strings.login.password).fill(PASSWORD)
  await page.getByRole('button', { name: strings.login.signUp }).click()
}

async function setupFamily(page: Page): Promise<string> {
  await signUp(page, 'ana@example.com')
  await expect(page).toHaveURL(/\/grupo$/)
  await page.getByLabel(strings.family.nameLabel).fill('Casa')
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page)
  await page.goto('/grupo')
  await expect(page.getByTestId('invite-code')).toBeVisible()
  const code = (await page.getByTestId('invite-code').textContent()) ?? ''
  await page
    .getByRole('navigation', { name: strings.nav.label })
    .getByRole('link', { name: strings.nav.list, exact: true })
    .click()
  await expect(page).toHaveURL(/\/lista$/)
  return code
}

const field = (page: Page) => page.getByLabel(strings.list.addLabel)
const row = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name })

test('S-019 AC1: "3 kg feijão" + Enter shows the item at once; field clears and keeps focus', async ({
  page,
}) => {
  await setupFamily(page)
  await field(page).fill('3 kg feijão')
  await field(page).press('Enter')
  await expect(row(page, 'feijão')).toContainText('3 kg')
  await expect(field(page)).toHaveValue('')
  await expect(field(page)).toBeFocused()
})

test('S-019 AC2: empty or blank input adds nothing and the button is disabled', async ({
  page,
}) => {
  await setupFamily(page)
  const add = page.getByRole('button', { name: strings.list.add, exact: true })
  await expect(add).toBeDisabled()
  await field(page).fill('   ')
  await expect(add).toBeDisabled()
  await field(page).press('Enter')
  await expect(page.getByRole('listitem')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: strings.emptyState.title })).toBeVisible()
})

test('S-019 AC3: toggling the checkbox checks an item (struck through) and back', async ({
  page,
}) => {
  await setupFamily(page)
  await field(page).fill('arroz')
  await field(page).press('Enter')
  await expect(row(page, 'arroz')).toBeVisible()

  await page.getByRole('checkbox', { name: 'arroz' }).click()
  const label = row(page, 'arroz').getByText('arroz')
  await expect(page.getByRole('checkbox', { name: 'arroz' })).toBeChecked()
  await expect(label).toHaveCSS('text-decoration-line', 'line-through')

  await page.getByRole('checkbox', { name: 'arroz' }).click()
  await expect(page.getByRole('checkbox', { name: 'arroz' })).not.toBeChecked()
  await expect(label).not.toHaveCSS('text-decoration-line', 'line-through')
})

test('S-124: last row closes the card; an open section with no visible rows keeps a fully rounded header', async ({
  page,
}) => {
  await setupFamily(page)
  await field(page).fill('arroz')
  await field(page).press('Enter')
  await expect(row(page, 'arroz')).toBeVisible()
  const section = page.getByRole('region', { name: 'Sem categoria' })
  const header = section.getByRole('button').first()
  const radius = (loc: typeof header, prop: string) =>
    loc.evaluate((e, p) => parseFloat(getComputedStyle(e).getPropertyValue(p)), prop)
  expect(
    await radius(section.locator('li:last-child'), 'border-bottom-left-radius'),
  ).toBeGreaterThan(0)
  expect(await radius(header, 'border-bottom-left-radius')).toBe(0)
  expect(await header.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(
    await section
      .locator('li')
      .first()
      .evaluate((e) => getComputedStyle(e).backgroundColor),
  )

  await page.getByRole('checkbox', { name: 'arroz' }).click()
  await setListPref(page, strings.listPrefs.showChecked, false)
  await expect(section.getByRole('listitem')).toHaveCount(1)
  await expect(header).toHaveAttribute('aria-expanded', 'true')
  expect(await radius(header, 'border-bottom-left-radius')).toBe(0)
  expect(await radius(section.getByRole('listitem'), 'border-bottom-left-radius')).toBeGreaterThan(
    0,
  )
})

test('S-019 AC4: offline add shows at once with sync indicator; reconnect clears it and it persists', async ({
  page,
  context,
}) => {
  await setupFamily(page)
  await context.setOffline(true)
  await field(page).fill('leite')
  await field(page).press('Enter')
  await expect(row(page, 'leite')).toBeVisible()
  await expect(row(page, 'leite').getByText(strings.list.pendingSync)).toBeVisible()

  await context.setOffline(false)
  await expect(row(page, 'leite').getByText(strings.list.pendingSync)).toHaveCount(0)
  await page.reload()
  await expect(row(page, 'leite')).toBeVisible()
})

test('S-019 AC5: an item added by one member appears for the other', async ({ page, browser }) => {
  const code = await setupFamily(page)
  const ctx = await (browser as Browser).newContext({ ...devices['Pixel 7'], baseURL: BASE_URL })
  const b = await ctx.newPage()
  await signUp(b, 'beto@example.com')
  await expect(b).toHaveURL(/\/grupo$/)
  await b.getByLabel(strings.family.join.codeLabel).fill(code)
  await b.getByRole('button', { name: strings.family.join.submit }).click()
  await skipWelcome(b)
  await b.goto('/entrar')
  await expect(field(b)).toBeVisible()

  await field(page).fill('café')
  await field(page).press('Enter')
  await expect(row(b, 'café')).toBeVisible()
  await ctx.close()
})

test('S-019 AC6: empty list shows a pt-BR message; header has family name and /grupo link', async ({
  page,
}) => {
  await setupFamily(page)
  await expect(page.getByRole('heading', { name: strings.emptyState.title })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Casa' })).toBeVisible()
  await page.getByRole('link', { name: strings.family.title, exact: true }).click()
  await expect(page).toHaveURL(/\/grupo$/)
})

const headings = (page: Page) => page.locator('h2 > button > span:first-child').allTextContents()

test('S-044 AC2: the list groups Mercearia, Laticínios, Sem categoria', async ({ page }) => {
  await setupFamily(page)
  for (const name of ['pilha', 'leite', 'arroz']) {
    await field(page).fill(name)
    await field(page).press('Enter')
    await expect(row(page, name)).toBeVisible()
  }
  await setItemCategory(page, 'leite', 'Laticínios')
  await setItemCategory(page, 'arroz', 'Mercearia')
  const expected = ['Mercearia', 'Laticínios', 'Sem categoria']
  await expect.poll(() => headings(page)).toEqual(expected)
  await expect(
    page.getByRole('region', { name: 'Laticínios' }).getByRole('listitem'),
  ).toContainText(['leite'])
  await expect(
    page.getByRole('region', { name: 'Sem categoria' }).getByRole('listitem'),
  ).toContainText(['pilha'])
})

test('S-044 AC4: deleting a category moves its items to Sem categoria without reload', async ({
  browser,
}) => {
  const { ana, beto } = await twoMembers(browser, ['pilha'])
  const t = strings.categories
  await seedCategory('Pets') // groups start without categories (S-092)
  await ana.goto('/entrar')
  await setItemCategory(ana, 'pilha', 'Pets')
  await expect(beto.getByRole('region', { name: 'Pets' })).toContainText('pilha')

  await ana.goto('/categorias')
  await ana.getByRole('button', { name: t.deleteFor('Pets') }).click()
  await ana.getByRole('button', { name: t.confirm }).click()
  await expect(beto.getByRole('region', { name: 'Pets' })).toHaveCount(0)
  await expect(beto.getByRole('region', { name: 'Sem categoria' })).toContainText('pilha')
})

test('S-060 AC3/AC5: field sits in the lower half above the tabs; last item is not covered', async ({
  page,
}) => {
  await setupFamily(page)
  for (let i = 1; i <= 14; i++) {
    await field(page).fill(`item${String(i).padStart(2, '0')}`)
    await field(page).press('Enter')
  }
  const box = (await field(page).boundingBox())!
  const nav = (await page.getByRole('navigation', { name: strings.nav.label }).boundingBox())!
  const viewport = page.viewportSize()!
  expect(box.y).toBeGreaterThan(viewport.height / 2)
  expect(box.y + box.height).toBeLessThanOrEqual(nav.y + 1)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.getByRole('checkbox', { name: 'item14' }).click()
  await expect(page.getByRole('checkbox', { name: 'item14' })).toBeChecked()
})

test('S-160 AC1-AC6/AC8: preferences sheet toggles each option and persists after reload', async ({
  page,
}) => {
  await setupFamily(page)
  await field(page).fill('3 kg feijão')
  await field(page).press('Enter')
  await field(page).fill('leite')
  await field(page).press('Enter')
  await page.getByRole('button', { name: strings.list.edit('feijão') }).click()
  await page.getByRole('radio', { name: strings.tags.label.urgent }).click()
  await page.getByRole('button', { name: strings.item.save }).click()
  await expect(page).toHaveURL(/\/lista$/)
  await row(page, 'leite').click()
  const gear = page.getByRole('button', { name: strings.listPrefs.open })
  expect((await gear.boundingBox())!.width).toBeGreaterThanOrEqual(48)
  await expect(row(page, 'feijão').getByText(strings.tags.label.urgent)).toBeVisible()
  await expect(page.getByRole('progressbar')).toBeVisible()

  await setListPref(page, strings.listPrefs.showTags, false)
  await expect(row(page, 'feijão').getByText(strings.tags.label.urgent)).toHaveCount(0)
  await setListPref(page, strings.listPrefs.showQuantities, false)
  await expect(row(page, 'feijão')).not.toContainText('3 kg')
  await setListPref(page, strings.listPrefs.showProgress, false)
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.getByRole('button', { name: strings.progress.finishLabel })).toBeEnabled()
  await setListPref(page, strings.listPrefs.showChecked, false)
  await expect(page.getByText(strings.market.hiddenRow(1))).toBeVisible()

  await page.reload()
  await expect(row(page, 'feijão')).toBeVisible()
  await expect(page.getByText(strings.market.hiddenRow(1))).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(row(page, 'feijão').getByText(strings.tags.label.urgent)).toHaveCount(0)
  await page.getByRole('button', { name: strings.listPrefs.open }).click()
  const sheet = page.getByRole('dialog', { name: strings.listPrefs.title })
  for (const l of ['showChecked', 'showProgress', 'showTags', 'showQuantities'] as const)
    await expect(sheet.getByRole('switch', { name: strings.listPrefs[l] })).not.toBeChecked()
  await expect(sheet.getByRole('switch', { name: strings.listPrefs.keepAwake })).not.toBeChecked()
})

test('S-174 AC8: empty state is centered in the free area at 375 px, no console errors', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 375, height: 700 })
  await setupFamily(page)
  const title = page.getByRole('heading', { name: strings.emptyState.title })
  await expect(title).toBeVisible()
  const block = await page.locator('.empty-state').boundingBox()
  const bar = await page.getByLabel(strings.list.addLabel).boundingBox()
  const t = await title.boundingBox()
  expect(block && bar && t).toBeTruthy()
  expect(block!.y + block!.height).toBeLessThanOrEqual(bar!.y + 1)
  const mid = block!.y + block!.height / 2
  expect(Math.abs(t!.y + t!.height / 2 - mid)).toBeLessThan(block!.height / 4)
  expect(block!.x).toBeGreaterThanOrEqual(0)
  expect(block!.x + block!.width).toBeLessThanOrEqual(375)
  expect(Math.abs(t!.x + t!.width / 2 - 187.5)).toBeLessThan(2)
  expect(t!.y).toBeGreaterThan(block!.y)
  expect(t!.y + t!.height).toBeLessThan(block!.y + block!.height)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  expect(errors).toEqual([])
})
