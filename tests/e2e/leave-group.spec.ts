import { devices, expect, test, type Page } from '@playwright/test'
import { strings } from '../../src/strings/pt-BR'
import { skipWelcome } from './support/welcome'
import { clearEmulators } from './support/emulator'
import { PREVIEW_URL } from '../support/ports.ts'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const PASSWORD = 'secret123'
const t = strings.family.leave

async function signUpWithGroup(page: Page, email: string, group: string) {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill(email)
  await page.getByLabel(strings.login.password).fill(PASSWORD)
  await page.getByRole('button', { name: strings.login.signUp }).click()
  await page.getByLabel(strings.family.nameLabel).fill(group)
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page)
}

async function leaveFromGroupScreen(page: Page) {
  await page.goto('/grupo')
  await page.getByRole('button', { name: t.row }).click()
  return page.getByRole('dialog', { name: t.title })
}

test('S-138 AC7: in two groups, leaving one lands in the other', async ({ page, browser }) => {
  await signUpWithGroup(page, 'ana@example.com', 'Casa')
  const ctx = await browser.newContext({ ...devices['Pixel 7'], baseURL: PREVIEW_URL })
  const b = await ctx.newPage()
  await signUpWithGroup(b, 'beto@example.com', 'Outra')
  await b.goto('/grupo')
  const code = (await b.getByTestId('invite-code').textContent()) ?? ''

  await page.goto(`/convite/${code}`)
  await page.getByRole('button', { name: strings.invite.confirm }).click()
  await skipWelcome(page)
  await expect(page.getByRole('heading', { name: 'Outra' })).toBeVisible()

  const dlg = await leaveFromGroupScreen(page)
  await expect(dlg.getByText(t.others)).toBeVisible()
  await dlg.getByRole('button', { name: t.confirm }).click()
  await expect(page.getByRole('heading', { name: 'Casa', level: 1 })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Casa', level: 1 })).toBeVisible()
  await ctx.close()
})

test('S-138 AC7: the only member leaves, confirms the archive notice and sees create/join', async ({
  page,
}) => {
  await signUpWithGroup(page, 'ana@example.com', 'Casa')
  const dlg = await leaveFromGroupScreen(page)
  await expect(dlg.getByText(t.lastMember)).toBeVisible()
  await dlg.getByRole('button', { name: t.confirm }).click()
  await expect(page.getByLabel(strings.family.nameLabel)).toBeVisible()
  await expect(page.getByRole('button', { name: strings.family.create })).toBeVisible()
})

test('S-130 AC3: the owner removes a member, who loses the group', async ({ page, browser }) => {
  await signUpWithGroup(page, 'ana@example.com', 'Casa')
  await page.goto('/grupo')
  const code = (await page.getByTestId('invite-code').textContent()) ?? ''
  const ctx = await browser.newContext({ ...devices['Pixel 7'], baseURL: PREVIEW_URL })
  const b = await ctx.newPage()
  await signUpWithGroup(b, 'beto@example.com', 'Outra')
  await b.goto(`/convite/${code}`)
  await b.getByRole('button', { name: strings.invite.confirm }).click()
  await skipWelcome(b)
  await b.goto('/grupo')
  await b.getByRole('button', { name: strings.family.members(2) }).click()
  await expect(b.getByRole('button', { name: /^Remover / })).toHaveCount(0)

  await page.reload()
  await page.getByRole('button', { name: strings.family.members(2) }).click()
  const r = strings.family.leave.remove
  await page.getByRole('button', { name: /^Remover / }).click()
  const dlg = page.getByRole('dialog')
  await expect(dlg.getByText(r.rotateHint)).toBeVisible()
  await dlg.getByRole('button', { name: r.confirm }).click()
  await expect(page.getByRole('button', { name: strings.family.members(1) })).toBeVisible()

  await b.reload()
  await expect(b.getByRole('heading', { name: 'Outra', level: 1 })).toBeVisible()
  await b.goto('/grupo')
  await expect(b.getByRole('heading', { name: 'Casa', level: 1 })).toHaveCount(0)
  await ctx.close()
})
