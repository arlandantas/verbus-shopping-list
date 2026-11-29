import type { Strings } from '..'

export const login: Strings['login'] = {
  email: 'Correo electrónico',
  password: 'Contraseña',
  signIn: 'Iniciar sesión',
  signUp: 'Crear cuenta',
  google: 'Iniciar sesión con Google',
  signOut: 'Cerrar sesión',
  signOutTitle: '¿Cerrar sesión?',
  signOutNote: 'Tendrás que iniciar sesión de nuevo para ver las listas del grupo.',
  signOutCancel: 'Cancelar',
}

export const authErrors: Strings['authErrors'] = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'Correo o contraseña incorrectos.',
  'auth/invalid-email': 'Correo electrónico no válido.',
  'auth/missing-password': 'Escribe tu contraseña.',
  'auth/email-already-in-use': 'Este correo ya está registrado.',
  'auth/weak-password': 'La contraseña es muy débil. Usa al menos 6 caracteres.',
  'auth/too-many-requests': 'Demasiados intentos. Inténtalo de nuevo en un momento.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
  'auth/popup-closed-by-user': 'Inicio de sesión con Google cancelado.',
  'auth/cancelled-popup-request': 'Inicio de sesión con Google cancelado.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de inicio de sesión.',
  unknown: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
}
