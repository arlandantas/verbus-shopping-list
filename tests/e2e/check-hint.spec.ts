import { devices, expect, test, type Page } from '@playwright/test'
import { strings } from '../../src/strings/pt-BR'
import { clearEmulators } from './support/emulator'
import { skipWelcome } from './support/welcome'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const hint = (page: Page) => page.getByRole('dialog', { name: strings.checkHint.title })
const box = (page: Page, name: string) => page.getByRole('checkbox', { name: new RegExp(name) })

test('S-164 AC1/AC2/AC5: first check shows the hint once; second check and reload do not', async ({
  page,
}) => {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill('ana@example.com')
  await page.getByLabel(strings.login.password).fill('secret123')
  await page.getByRole('button', { name: strings.login.signUp }).click()
  await page.getByLabel(strings.family.nameLabel).fill('Casa')
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page, { keepCheckHint: true })
  const field = page.getByLabel(strings.list.addLabel)
  for (const name of ['arroz', 'leite', 'pão']) {
    await field.fill(name)
    await field.press('Enter')
    await expect(page.getByRole('listitem').filter({ hasText: name })).toBeVisible()
  }

  await box(page, 'arroz').click()
  await expect(hint(page)).toBeVisible()
  await expect(hint(page)).toContainText(strings.checkHint.body)
  await hint(page).getByRole('button', { name: strings.checkHint.ok }).click()
  await expect(hint(page)).toBeHidden()
  await expect(box(page, 'arroz')).toBeChecked()

  await box(page, 'leite').click()
  await expect(box(page, 'leite')).toBeChecked()
  await expect(hint(page)).toBeHidden()

  await page.reload()
  await box(page, 'pão').click()
  await expect(box(page, 'pão')).toBeChecked()
  await expect(hint(page)).toBeHidden()
})
