import type { Strings } from '..'

export const suggest: Strings['suggest'] = {
  title: 'Start with the essentials',
  intro: "Untick what you don't need. The items go into today's list.",
  loadError: 'Could not load the suggestions.',
  empty: 'Start empty',
  add: (n) => (n === 1 ? 'Add 1 item' : `Add ${n} items`),
  count: (marked, total) => `${marked}/${total}`,
  markAll: (category) => `Select all in ${category}`,
  modelsLabel: 'List template',
  modelOption: (name, n) => `${name} (${n})`,
  models: {
    essencial: 'Basic groceries',
    completo: 'Monthly shop',
    churrasco: 'For ~10 people',
  },
}
