import type { Strings } from '..'

export const historyToggle: Strings['family']['historyToggle'] = {
  label: 'Record shopping history',
  explain:
    'When you finish shopping, it goes to the history. When off, checking an item completes it right away, with no Finish and no history; what was already saved is kept.',
  blocked: 'Finish the current shopping before turning the history off',
  pricesNeedHistory: 'Turn the history on to record prices',
}
