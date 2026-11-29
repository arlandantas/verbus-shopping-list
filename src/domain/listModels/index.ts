import { churrasco } from './churrasco'
import { completo, essencial } from './master'
import type { ListModel } from './types'

export type { ListModel } from './types'
export { MASTER_CATEGORY_NAMES } from './master'

/** Models offered to new groups. */
export const LIST_MODELS: readonly ListModel[] = [essencial, completo, churrasco]
/** Until S-133 adds the picker, the screen uses Essencial. */
export const CURRENT_MODEL: ListModel = essencial
