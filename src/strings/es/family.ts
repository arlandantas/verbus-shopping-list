import type { Strings } from '..'
import { leave } from './leave'
import { account } from './locale'
import { historyToggle } from './historyToggle'
import { prices } from './prices'

export const family: Strings['family'] = {
  title: 'Grupo',
  nameLabel: 'Nombre del grupo',
  create: 'Crear grupo',
  creating: 'Creando…',
  createError: 'No se pudo crear el grupo. Inténtalo de nuevo.',
  offlineWarning: 'Estás sin conexión. Conéctate a internet para crear el grupo.',
  members: (n) => (n === 1 ? '1 miembro' : `${n} miembros`),
  memberFallback: 'Miembro',
  membersSection: 'Miembros',
  goToList: 'Ir a la lista',
  leave,
  account,
  rename: { row: 'Renombrar grupo', title: 'Renombrar grupo', save: 'Guardar', cancel: 'Cancelar' },
  prices,
  historyToggle,
  features: {
    title: 'Funciones del grupo',
    createNote: 'Puedes cambiar todo después en la pantalla del Grupo.',
    groupNote: 'Desactivar no borra nada: al volver a activarlo, todo regresa.',
  },
  recurring: {
    label: 'Usar la Despensa',
    explain:
      'Guarda lo que siempre compran, como arroz y café, y márcalo como "Falta" cuando se acabe para que vuelva a la lista.',
  },
  join: {
    title: '¿Ya tienes un código?',
    codeLabel: 'Código de invitación',
    submit: 'Unirme con código',
    submitting: 'Uniéndome…',
    notFound: 'Invitación no encontrada',
    offlineWarning: 'Estás sin conexión. Conéctate a internet para unirte al grupo.',
    error: 'No se pudo unir al grupo. Inténtalo de nuevo.',
  },
  invite: {
    title: 'Invitar',
    code: 'Código',
    link: 'Enlace',
    share: 'Compartir invitación',
    copyCode: 'Copiar código',
    shareText: (name) => `Únete al grupo ${name} en Nosso Carrinho`,
    copied: '¡Enlace copiado!',
    codeCopied: '¡Código copiado!',
    copyFailed: 'No se pudo copiar. Cópialo manualmente.',
    rotate: 'Generar nuevo código',
    rotateTitle: '¿Generar nuevo código?',
    rotateNote:
      'El código y el enlace actuales dejan de funcionar. Quien ya se unió sigue en el grupo.',
    rotateConfirm: 'Cambiar código',
    rotateCancel: 'Cancelar',
    rotateError: 'No se pudo generar el código. Inténtalo de nuevo.',
    rotateOffline: 'Estás sin conexión. Conéctate a internet para generar un nuevo código.',
  },
}

export const groups: Strings['groups'] = {
  switchLabel: 'Cambiar de grupo',
  sheetTitle: 'Tus grupos',
  active: 'Grupo activo',
  createNew: 'Crear nuevo grupo',
  joinWithCode: 'Unirme con código',
  joinAnother: 'Unirme a otro grupo',
}

export const invite: Strings['invite'] = {
  title: (name) => `¿Unirte a ${name}?`,
  confirm: 'Unirme al grupo',
  confirming: 'Uniéndome…',
  notFound: 'Invitación no encontrada',
  offlineWarning: 'Estás sin conexión. Conéctate a internet para unirte al grupo.',
  alreadyMember: 'Ya estás en este grupo',
  groupLimit: 'Límite de 10 grupos alcanzado',
  error: 'No se pudo unir al grupo. Inténtalo de nuevo.',
  back: 'Volver',
}

export const install: Strings['install'] = {
  prompt: 'Instala Nosso Carrinho para abrirlo como una app, incluso sin internet.',
  action: 'Instalar',
  iosSafari: {
    before: 'Para instalar en iPhone/iPad, toca',
    share: 'Compartir',
    then: 'y luego',
    add: 'Agregar a pantalla de inicio',
  },
  iosOther: 'Para instalar en iPhone/iPad, abre esta dirección en Safari y usa Compartir.',
  macSafari: {
    before: 'Para instalar en Mac, haz clic en',
    share: 'Compartir',
    then: 'y luego',
    add: 'Agregar al Dock',
  },
  androidFirefox: {
    before: 'Para instalar, toca el menú',
    menu: '⋮',
    then: 'y luego',
    add: 'Instalar',
  },
  close: 'Cerrar aviso de instalación',
}
