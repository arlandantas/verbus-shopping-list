import { devices, expect, test, type Page } from '@playwright/test'
import { skipWelcome } from './support/welcome'
import { strings } from '../../src/strings/pt-BR'
import { clearEmulators } from './support/emulator'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const nav = (page: Page) => page.getByRole('navigation', { name: strings.nav.label })
const tab = (page: Page, name: string) => nav(page).getByRole('link', { name, exact: true })
const row = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name })
const hist = (page: Page) => page.getByRole('switch', { name: strings.family.historyToggle.label })

async function add(page: Page, text: string) {
  const field = page.getByLabel(strings.list.addLabel)
  await field.fill(text)
  await field.press('Enter')
}

test('S-172 AC1-4, AC7, AC8: history off completes on check, Desfazer, Despensa, back on', async ({
  page,
}) => {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill('ana@example.com')
  await page.getByLabel(strings.login.password).fill('secret123')
  await page.getByRole('button', { name: strings.login.signUp }).click()
  await page.getByLabel(strings.family.nameLabel).fill('Casa')
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page)

  // a recurring item, then turn the history off on the Grupo screen
  await add(page, '3 kg feijão')
  await page.getByRole('button', { name: strings.list.edit('feijão') }).click()
  await page.getByLabel(strings.item.recurring).check()
  await page.getByRole('button', { name: strings.item.save }).click()
  await add(page, 'leite')
  await tab(page, strings.family.title).click()
  await expect(hist(page)).toBeEnabled()
  await hist(page).click({ force: true })
  await expect(hist(page)).not.toBeChecked()
  await expect(tab(page, strings.history.link)).toHaveCount(0)
  await tab(page, strings.nav.list).click()

  // no summary bar; the gear sheet hides the two switches
  await expect(page.getByRole('button', { name: strings.progress.finishLabel })).toHaveCount(0)
  await page.getByRole('button', { name: strings.listPrefs.open }).click()
  await expect(page.getByLabel(strings.listPrefs.showChecked)).toHaveCount(0)
  await expect(page.getByLabel(strings.listPrefs.showProgress)).toHaveCount(0)
  await page.keyboard.press('Escape')

  // checking completes the item at once, no first-check dialog
  await page.getByRole('checkbox', { name: 'feijão' }).click()
  await expect(row(page, 'feijão')).toHaveCount(0)
  await expect(page.getByText(strings.historyOff.concluded('feijão'))).toBeVisible()
  await expect(page.getByText(strings.checkHint.title)).toHaveCount(0)
  await page.screenshot({ path: 'test-results/s172-concluded.png' })
  await tab(page, strings.pantry.link).click()
  await expect(row(page, 'feijão')).toContainText(strings.pantry.atHome)
  await tab(page, strings.nav.list).click()

  // Desfazer brings another item back as pending
  await page.getByRole('checkbox', { name: 'leite' }).click()
  await expect(row(page, 'leite')).toHaveCount(0)
  await page.getByRole('button', { name: strings.list.undo }).click()
  await expect(row(page, 'leite')).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'leite' })).not.toBeChecked()

  // turning it back on shows Histórico and Finalizar
  await tab(page, strings.family.title).click()
  await expect(hist(page)).toBeEnabled()
  await hist(page).click({ force: true })
  await expect(hist(page)).toBeChecked()
  await expect(tab(page, strings.history.link)).toBeVisible()
  await tab(page, strings.nav.list).click()
  await expect(page.getByRole('button', { name: strings.progress.finishLabel })).toBeVisible()
})
