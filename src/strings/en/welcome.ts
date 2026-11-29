import type { Strings } from '..'

export const welcome: Strings['welcome'] = {
  skip: 'Skip',
  next: 'Next',
  back: 'Back',
  done: 'Get started',
  stepOf: (n, total) => `Step ${n} of ${total}`,
  steps: [
    {
      title: 'Add items',
      text: 'Type what you need in the list field. You can also paste a whole list at once, from WhatsApp or Notes.',
    },
    {
      title: 'Check off at the store',
      text: 'At the store, tap an item to cross it out. Everyone in the group instantly sees what has been picked up.',
    },
    {
      title: 'Pantry',
      text: 'Keep what you always buy in the Pantry, like rice and coffee. When you run out, just mark it as "Missing" and it goes on the list.',
    },
  ],
  activate: 'Use the Pantry',
  activated: 'Pantry turned on.',
  activateHint: 'It is off for this group. You can turn it on now.',
}
