import { devices, expect, test } from '@playwright/test'
import { strings } from '../../src/strings/pt-BR'
import { es } from '../../src/strings/es'
import { clearEmulators } from './support/emulator'
import { skipWelcome } from './support/welcome'

test.use({ ...devices['Pixel 7'], locale: 'pt-BR' })
test.beforeEach(async () => {
  await clearEmulators()
})

test('S-153 AC7: switch to Español, survive a reload, then back to Automático (pt-BR)', async ({
  page,
}) => {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill('ana@example.com')
  await page.getByLabel(strings.login.password).fill('secret123')
  await page.getByRole('button', { name: strings.login.signUp }).click()
  await page.getByLabel(strings.family.nameLabel).fill('Casa')
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page)
  await page.goto('/grupo')
  await page.getByLabel(strings.family.account.language).selectOption('es')
  await page.getByRole('link', { name: es.nav.list }).first().click()
  await expect(page.getByRole('link', { name: es.nav.list }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByRole('link', { name: es.nav.list }).first()).toBeVisible()
  await page.goto('/grupo')
  await page.getByLabel(es.family.account.language).selectOption('')
  await expect(page.getByLabel(strings.family.account.language)).toBeVisible()
})
