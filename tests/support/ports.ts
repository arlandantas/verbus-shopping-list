// Single source of the local ports (S-156). Auth/Firestore come from firebase.json; Vite ports
// have defaults here. Each can be overridden by env. Plain-JS-compatible TS so Node can run it.
import { readFileSync } from 'node:fs'

const firebase = JSON.parse(
  readFileSync(new URL('../../firebase.json', import.meta.url), 'utf8'),
) as { emulators: Record<string, { port: number }> }

const num = (name: string, fallback: number): number => {
  const v = Number(process.env[name])
  return Number.isInteger(v) && v > 0 ? v : fallback
}

export const AUTH_PORT = num('VERBUS_AUTH_PORT', firebase.emulators.auth.port)
export const FIRESTORE_PORT = num('VERBUS_FIRESTORE_PORT', firebase.emulators.firestore.port)
export const PREVIEW_PORT = num('VERBUS_PREVIEW_PORT', 4173)
export const PREVIEW_SUB_PORT = num('VERBUS_PREVIEW_SUB_PORT', 4174)
export const DEV_PORT = num('VERBUS_DEV_PORT', 5173)

export const HOST = '127.0.0.1'
export const AUTH_URL = `http://${HOST}:${AUTH_PORT}`
export const FIRESTORE_URL = `http://${HOST}:${FIRESTORE_PORT}`
export const PREVIEW_URL = `http://${HOST}:${PREVIEW_PORT}`
export const PREVIEW_SUB_URL = `http://${HOST}:${PREVIEW_SUB_PORT}`
export const DEV_URL = `http://localhost:${DEV_PORT}`
