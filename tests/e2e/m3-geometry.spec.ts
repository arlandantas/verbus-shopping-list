import { devices, expect, test, type Page } from '@playwright/test'
import { skipWelcome } from './support/welcome'
import { strings } from '../../src/strings/pt-BR'
import { clearEmulators } from './support/emulator'

test.use({ ...devices['Pixel 7'], viewport: { width: 375, height: 800 } })
test.beforeEach(async () => {
  await clearEmulators()
})

type Rect = { x: number; y: number; width: number; height: number }
const TOL = 0.6

async function setup(page: Page) {
  await page.goto('/entrar')
  await page.getByLabel(strings.login.email).fill('ana@example.com')
  await page.getByLabel(strings.login.password).fill('secret123')
  await page.getByRole('button', { name: strings.login.signUp }).click()
  await page.getByLabel(strings.family.nameLabel).fill('Casa')
  await page.getByRole('button', { name: strings.family.create }).click()
  await skipWelcome(page)
  await page.getByLabel(strings.list.addLabel).fill('feijão')
  await page.getByLabel(strings.list.addLabel).press('Enter')
  await expect(page.getByRole('checkbox', { name: 'feijão' })).toBeVisible()
}

/** Rect of `inner` relative to `outer`: gaps on the four sides. */
async function gaps(page: Page, outerSel: string, innerSel: string) {
  return page.evaluate(
    ([o, i]) => {
      const a = document.querySelector(o!)!.getBoundingClientRect()
      const b = document.querySelector(i!)!.getBoundingClientRect()
      const r = (x: DOMRect): Rect => ({ x: x.x, y: x.y, width: x.width, height: x.height })
      const A = r(a)
      const B = r(b)
      return {
        left: B.x - A.x,
        right: A.x + A.width - (B.x + B.width),
        top: B.y - A.y,
        bottom: A.y + A.height - (B.y + B.height),
      }
    },
    [outerSel, innerSel],
  )
}

type Gaps = { left: number; right: number; top: number; bottom: number }

/** All four gaps equal (centered), or, with `anchor`, the three sides around the thumb's resting edge. */
function expectEqualGaps(g: Gaps, anchor: 'left' | 'right' | 'all' = 'all') {
  const sides = (['left', 'right', 'top', 'bottom'] as const).filter(
    (k) => anchor === 'all' || k === anchor || k === 'top' || k === 'bottom',
  )
  for (const k of sides) expect(Math.abs(g[k] - g[sides[0]!])).toBeLessThanOrEqual(TOL)
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme })

    test(`S-165 AC1: check icon is centered in the box (${colorScheme})`, async ({ page }) => {
      await setup(page)
      await page.getByRole('checkbox', { name: 'feijão' }).click()
      await expect(page.getByRole('checkbox', { name: 'feijão' })).toBeChecked()
      await expectEqualGaps(await gaps(page, '.m3-check__box', '.m3-check__box svg'))
      // Edit sheet: both a checked and an unchecked checkbox
      await page.getByRole('button', { name: strings.list.edit('feijão') }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      const boxes = page.locator('.m3-check__box')
      for (let n = 0; n < (await boxes.count()); n++) {
        const g = await boxes.nth(n).evaluate((el) => {
          const a = el.getBoundingClientRect()
          const b = el.querySelector('svg')!.getBoundingClientRect()
          return {
            left: b.x - a.x,
            right: a.right - b.right,
            top: b.y - a.y,
            bottom: a.bottom - b.bottom,
          }
        })
        expectEqualGaps(g)
      }
    })

    test(`S-166 AC1: switch thumb has equal gap on all four sides (${colorScheme})`, async ({
      page,
    }) => {
      await setup(page)
      await page
        .getByRole('navigation', { name: strings.nav.label })
        .getByRole('link', { name: strings.family.title, exact: true })
        .click()
      const sw = page.getByRole('switch', { name: strings.family.prices.label })
      await expect(sw).toBeVisible()
      const sel = (s: string) =>
        `.m3-switch:has([aria-label="${strings.family.prices.label}"]) ${s}`
      const track = sel('.m3-switch__track')
      const thumb = sel('.m3-switch__thumb')
      const before = await sw.isChecked()
      for (let n = 0; n < 2; n++) {
        // wait out the 150ms thumb transition
        await page.waitForTimeout(400)
        // Thumb rests on the left when off and on the right when on: that edge, top and bottom match.
        expectEqualGaps(await gaps(page, track, thumb), (await sw.isChecked()) ? 'right' : 'left')
        // The invisible input overlays the track and sits near the fixed tab bar, so pointer hit-testing is
        // unreliable here: toggle with the keyboard (same change event as a tap).
        await sw.focus()
        await page.keyboard.press('Space')
        await expect(sw).toBeChecked({ checked: n === 0 ? !before : before })
      }
    })
  })
}
