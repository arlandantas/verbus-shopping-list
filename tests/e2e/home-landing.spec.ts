import { devices, expect, test } from '@playwright/test'
import { strings } from '../../src/strings/pt-BR'
import { landing as enLanding } from '../../src/strings/en/landing'
import { clearEmulators } from './support/emulator'
import { newMember, twoMembers } from './support/members'

test.use({ ...devices['Pixel 7'] })
test.beforeEach(async () => {
  await clearEmulators()
})

const standalone = `Object.defineProperty(navigator, 'standalone', { value: true })`
const t = strings.landing

test('S-145 AC2: signed in on the browser, / shows the landing with greeting and one CTA', async ({
  browser,
}) => {
  const { ana } = await twoMembers(browser, ['arroz'])
  await ana.goto('/')
  await expect(ana.getByText('Olá, Ana')).toBeVisible()
  await expect(ana.getByRole('button', { name: t.createAccount })).toHaveCount(0)
  await expect(ana.getByRole('button', { name: t.haveInvite })).toHaveCount(0)
  await expect(ana.getByRole('button', { name: t.signIn })).toHaveCount(0)
  await expect(ana.getByRole('navigation', { name: strings.nav.label })).toHaveCount(0)
  await ana.getByRole('button', { name: t.openList }).first().click()
  await expect(ana).toHaveURL(/\/lista$/)
})

test('S-145 AC1: signed in and standalone, / ends in /lista', async ({ browser }) => {
  const { ana } = await twoMembers(browser, ['arroz'])
  await ana.addInitScript(standalone)
  await ana.goto('/')
  await expect(ana).toHaveURL(/\/lista$/)
})

test('S-145 AC1: standalone without a group ends in /grupo', async ({ browser }) => {
  const ana = await newMember(browser, 'solo@example.com', 'Solo')
  await expect(ana).toHaveURL(/\/grupo$/)
  await ana.addInitScript(standalone)
  await ana.goto('/')
  await expect(ana).toHaveURL(/\/grupo$/)
})

test('S-177 AC6: a guest picks English on the landing and it survives a reload', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('combobox', { name: t.language }).selectOption('en')
  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toHaveText(enLanding.heroTitle)
  await page.reload()
  await expect(title).toHaveText(enLanding.heroTitle)
})
