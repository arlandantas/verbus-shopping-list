import { defineConfig } from '@playwright/test'
import {
  DEV_PORT,
  DEV_URL,
  PREVIEW_PORT,
  PREVIEW_SUB_PORT,
  PREVIEW_SUB_URL,
  PREVIEW_URL,
} from './tests/support/ports.ts'

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.spec.ts',
  workers: 1, // tests share one emulator and wipe it between runs
  reporter: 'list',
  use: { baseURL: PREVIEW_URL, locale: 'pt-BR' },
  webServer: [
    {
      command: `pnpm build --mode development && pnpm vite preview --host 127.0.0.1 --port ${PREVIEW_PORT}`,
      url: PREVIEW_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      // Same app built under a sub-path (GitHub Pages style) for the PWA offline checks
      command: `VITE_BASE=/sub/ pnpm exec vite build --mode development --outDir dist-sub --emptyOutDir && VITE_BASE=/sub/ pnpm exec vite preview --outDir dist-sub --host 127.0.0.1 --port ${PREVIEW_SUB_PORT}`,
      url: `${PREVIEW_SUB_URL}/sub/`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      // Vite dev server (StrictMode on); reuses the one from `pnpm dev:local` when running
      command: `pnpm exec vite --mode development --port ${DEV_PORT} --strictPort`,
      url: DEV_URL,
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: 'chromium',
      testIgnore: ['**/overlay-dev.spec.ts', '**/pwa-sub.spec.ts'],
      use: { browserName: 'chromium' },
    },
    {
      name: 'pwa-sub',
      testMatch: '**/pwa-sub.spec.ts',
      use: { browserName: 'chromium', baseURL: PREVIEW_SUB_URL },
    },
    {
      name: 'dev-server',
      testMatch: '**/overlay-dev.spec.ts',
      use: { browserName: 'chromium', baseURL: DEV_URL },
    },
  ],
})
