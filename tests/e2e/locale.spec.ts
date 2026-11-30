import { devices, expect, test } from '@playwright/test'
import { strings } from '../../src/strings/pt-BR'
import { es } from '../../src/strings/es'
import { clearEmulators } from './support/emulator'
import { AUTH_URL, FIRESTORE_URL } from '../support/ports.ts'
import { skipWelcome } from './support/welcome'

test.use({ ...devices['Pixel 7'], locale: 'pt-BR' })
/** Reads users/{uid}.locale straight from the Firestore emulator (REST, admin bearer), bypassing the app cache. */
async function storedLocale(email: string): Promise<string | null> {
  const lookup = await fetch(
    `${AUTH_URL}/identitytoolkit.googleapis.com/v1/accounts:lookup?key=k`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
      body: JSON.stringify({ email: [email] }),
    },
  )
  const uid = ((await lookup.json()) as { users?: { localId: string }[] }).users?.[0]?.localId
  if (!uid) throw new Error('user not found')
  const res = await fetch(
    `${FIRESTORE_URL}/v1/projects/demo-verbus/databases/(default)/documents/users/${uid}`,
    { headers: { Authorization: 'Bearer owner' } },
  )
  const fields = ((await res.json()) as { fields?: Record<string, { stringValue?: string }> })
    .fields
  return fields?.locale?.stringValue ?? null
}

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
  await expect.poll(() => storedLocale('ana@example.com')).toBe('es') // S-159 AC3
  await page.getByRole('link', { name: es.nav.list }).first().click()
  await expect(page.getByRole('link', { name: es.nav.list }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByRole('link', { name: es.nav.list }).first()).toBeVisible()
  await page.goto('/grupo')
  await page.getByLabel(es.family.account.language).selectOption('')
  await expect.poll(() => storedLocale('ana@example.com')).toBeNull() // S-159 AC3: Automático
  await expect(page.getByLabel(strings.family.account.language)).toBeVisible()
})
