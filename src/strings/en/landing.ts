import type { Strings } from '..'

const intro = [
  'A shopping list shared by your group.',
  'Everyone sees and edits together, in real time.',
  'Works offline too.',
].join(' ')

export const landing: Strings['landing'] = {
  brand: 'Nosso Carrinho',
  signIn: 'Sign in',
  greeting: (name) => `Hi, ${name}`,
  greetingAnon: 'Hi!',
  openList: 'Open my list',
  heroTitle: 'The shopping list the whole house can see',
  heroSubtitle: intro,
  createAccount: 'Create my free account',
  haveInvite: 'I got an invite',
  inviteTitle: 'Got an invite?',
  inviteHint: 'Paste the link or type the 8-character code you received.',
  inviteLabel: 'Invite link or code',
  inviteInvalid: 'Invalid invite. Check the link or the code.',
  inviteContinue: 'Continue',
  heroNote: 'No card, no ads. Works even offline.',
  mockTitle: 'Monthly shop',
  mockItems: ['Rice 5 kg', 'Whole milk', 'Coffee', 'Laundry detergent'],
  mockWho: 'Checked by Ana',
  featuresTitle: 'Everything your group list needs',
  features: [
    {
      icon: 'group',
      title: 'One list, many phones',
      text: 'Invite the people you live with by link. Everyone sees and edits the same list.',
    },
    {
      icon: 'shopping_cart',
      title: 'Market mode',
      text: 'Check items into the cart with one tap, one-handed, and see who picked up each item.',
    },
    {
      icon: 'kitchen',
      title: 'Pantry for must-haves',
      text: 'Keep what you always buy. When it runs out, mark it as missing, one by one or all at once.',
    },
    {
      icon: 'checklist',
      title: 'Paste your list',
      text: 'Copy from WhatsApp or Notes and add several items at once, with quantity and category already filled in.',
    },
    {
      icon: 'category',
      title: 'Multiple groups and categories',
      text: 'Home, trip, barbecue: each group has its own list, its own categories and a suggested set of items to start with.',
    },
    {
      icon: 'history',
      title: 'History and prices',
      text: 'See what was bought, at which store and how much each purchase cost.',
    },
  ],
  stepsTitle: 'How it works',
  steps: [
    { title: 'Create your account', text: 'With email and password or with Google, in seconds.' },
    { title: 'Invite your group', text: 'Create a group and share the invite link.' },
    { title: 'Shop without forgetting anything', text: 'Everyone follows the list, even offline.' },
  ],
  offlineTitle: 'Install on your phone, use it like an app',
  offlineText:
    'Works in the browser and can be added to your home screen. Items sync on their own when the connection returns.',
  finalTitle: 'Ready to organize the household shopping?',
  footer: 'Made for people who share the groceries.',
  developedBy: 'Developed by',
  developerName: 'Arlan Dantas',
  developerUrl: 'https://arlandantas.github.io',
}
