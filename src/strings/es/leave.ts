import type { Strings } from '..'

export const leave: Strings['family']['leave'] = {
  row: 'Salir del grupo',
  title: '¿Salir del grupo?',
  confirm: 'Salir',
  cancel: 'Cancelar',
  others:
    'Dejarás de ver este grupo, su lista y su historial. Para volver, necesitarás una nueva invitación.',
  ownerHandover: (name) =>
    `Eres el propietario: la propiedad pasa a ${name}, el miembro más antiguo.`,
  lastMember: 'Eres el único miembro. Al salir, el grupo se archivará y nadie podrá verlo.',
  offline: 'Estás sin conexión. Conéctate a internet para salir del grupo.',
  error: 'No se pudo salir del grupo. Inténtalo de nuevo.',
  remove: {
    action: (name) => `Quitar a ${name}`,
    title: (name) => `¿Quitar a ${name}?`,
    confirm: 'Quitar',
    note: 'Dejará de ver este grupo, la lista y el nuevo historial. Su nombre se mantiene en las compras anteriores.',
    rotateHint:
      'Después, considera cambiar la invitación para que el enlace anterior deje de funcionar.',
    error: 'No se pudo quitar al miembro. Inténtalo de nuevo.',
  },
}
