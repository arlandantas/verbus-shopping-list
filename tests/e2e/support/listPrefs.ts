import { expect, type Page } from '@playwright/test'
import { strings } from '../../../src/strings/pt-BR'

/** Opens the list preferences sheet, sets one switch, closes the sheet (S-160). */
export async function setListPref(page: Page, label: string, on: boolean) {
  await page.getByRole('button', { name: strings.listPrefs.open }).click()
  const sheet = page.getByRole('dialog', { name: strings.listPrefs.title })
  const sw = sheet.getByRole('switch', { name: label })
  await sw.setChecked(on, { force: true })
  await expect(sw).toBeChecked({ checked: on })
  await sheet.getByRole('button', { name: strings.overlay.close }).click()
  await expect(sheet).toBeHidden()
}
