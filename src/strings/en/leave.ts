import type { Strings } from '..'

export const leave: Strings['family']['leave'] = {
  row: 'Leave group',
  title: 'Leave group?',
  confirm: 'Leave',
  cancel: 'Cancel',
  others:
    'You will no longer see this group, its list or its history. To come back, you will need a new invite.',
  ownerHandover: (name) =>
    `You are the owner: ownership passes to ${name}, the longest-standing member.`,
  lastMember:
    'You are the only member. When you leave, the group will be archived and no one will be able to see it.',
  offline: 'You are offline. Connect to the internet to leave the group.',
  error: 'Could not leave the group. Please try again.',
  remove: {
    action: (name) => `Remove ${name}`,
    title: (name) => `Remove ${name}?`,
    confirm: 'Remove',
    note: 'They will no longer see this group, the list or new history. Their name stays on past purchases.',
    rotateHint: 'Afterwards, consider rotating the invite so the old link stops working.',
    error: 'Could not remove the member. Please try again.',
  },
}
