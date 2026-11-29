import type { Strings } from '..'

export const login: Strings['login'] = {
  email: 'Email',
  password: 'Password',
  signIn: 'Sign in',
  signUp: 'Create account',
  google: 'Sign in with Google',
  signOut: 'Sign out',
  signOutTitle: 'Sign out?',
  signOutNote: 'You will need to sign in again to see the group lists.',
  signOutCancel: 'Cancel',
}

export const authErrors: Strings['authErrors'] = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/invalid-email': 'Invalid email.',
  'auth/missing-password': 'Enter your password.',
  'auth/email-already-in-use': 'This email is already registered.',
  'auth/weak-password': 'The password is too weak. Use at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please try again in a moment.',
  'auth/network-request-failed': 'No connection. Check your internet.',
  'auth/popup-closed-by-user': 'Google sign-in cancelled.',
  'auth/cancelled-popup-request': 'Google sign-in cancelled.',
  'auth/popup-blocked': 'The browser blocked the sign-in window.',
  unknown: 'Could not sign in. Please try again.',
}
