import { historyRemoved } from './historyRemoved.ts'
import { listPrefs } from './listPrefs.ts'
import { progress } from './progress.ts'
import { tags } from './tags.ts'

/** Small standalone modules grouped so pt-BR.ts stays under the size limit (ADR-0039). */
export const extras = { listPrefs, progress, tags, historyRemoved }
