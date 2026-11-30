import type { Strings } from '..'
import { leave } from './leave'
import { account } from './locale'
import { historyToggle } from './historyToggle'
import { prices } from './prices'

export const family: Strings['family'] = {
  title: 'Group',
  nameLabel: 'Group name',
  create: 'Create group',
  creating: 'Creating…',
  createError: 'Could not create the group. Please try again.',
  offlineWarning: 'You are offline. Connect to the internet to create the group.',
  members: (n) => (n === 1 ? '1 member' : `${n} members`),
  memberFallback: 'Member',
  membersSection: 'Members',
  goToList: 'Go to the list',
  leave,
  account,
  rename: { row: 'Rename group', title: 'Rename group', save: 'Save', cancel: 'Cancel' },
  prices,
  historyToggle,
  features: {
    title: 'Group features',
    createNote: 'You can change all of this later on the Group screen.',
    groupNote: 'Turning one off deletes nothing: turn it back on and everything returns.',
  },
  recurring: {
    label: 'Use the Pantry',
    explain:
      'Keep what you always buy, like rice and coffee, and mark it "Missing" when it runs out so it goes back on the list.',
  },
  join: {
    title: 'Already have a code?',
    codeLabel: 'Invite code',
    submit: 'Join with code',
    submitting: 'Joining…',
    notFound: 'Invite not found',
    offlineWarning: 'You are offline. Connect to the internet to join the group.',
    error: 'Could not join the group. Please try again.',
  },
  invite: {
    title: 'Invite',
    code: 'Code',
    link: 'Link',
    share: 'Share invite',
    copyCode: 'Copy code',
    shareText: (name) => `Join the group ${name} on Nosso Carrinho`,
    copied: 'Link copied!',
    codeCopied: 'Code copied!',
    copyFailed: 'Could not copy. Please copy it manually.',
    rotate: 'Generate new code',
    rotateTitle: 'Generate new code?',
    rotateNote:
      'The current code and link stop working. Anyone who already joined stays in the group.',
    rotateConfirm: 'Change code',
    rotateCancel: 'Cancel',
    rotateError: 'Could not generate the code. Please try again.',
    rotateOffline: 'You are offline. Connect to the internet to generate a new code.',
  },
}

export const groups: Strings['groups'] = {
  switchLabel: 'Switch group',
  sheetTitle: 'Your groups',
  active: 'Active group',
  createNew: 'Create new group',
  joinWithCode: 'Join with code',
  joinAnother: 'Join another group',
}

export const invite: Strings['invite'] = {
  title: (name) => `Join ${name}?`,
  confirm: 'Join group',
  confirming: 'Joining…',
  notFound: 'Invite not found',
  offlineWarning: 'You are offline. Connect to the internet to join the group.',
  alreadyMember: 'You are already in this group',
  groupLimit: 'Limit of 10 groups reached',
  error: 'Could not join the group. Please try again.',
  back: 'Back',
}

export const install: Strings['install'] = {
  prompt: 'Install Nosso Carrinho to open it as an app, even without internet.',
  action: 'Install',
  iosSafari: {
    before: 'To install on iPhone/iPad, tap',
    share: 'Share',
    then: 'and then',
    add: 'Add to Home Screen',
  },
  iosOther: 'To install on iPhone/iPad, open this address in Safari and use Share.',
  macSafari: {
    before: 'To install on Mac, click',
    share: 'Share',
    then: 'and then',
    add: 'Add to Dock',
  },
  androidFirefox: {
    before: 'To install, tap the menu',
    menu: '⋮',
    then: 'and then',
    add: 'Install',
  },
  close: 'Close install notice',
}
