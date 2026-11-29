/** Leaving a group (S-138, ADR-0032). */
export const leave = {
  row: 'Sair do grupo',
  title: 'Sair do grupo?',
  confirm: 'Sair',
  cancel: 'Cancelar',
  others:
    'Você deixa de ver este grupo, a lista e o histórico. Para voltar, precisa de um novo convite.',
  ownerHandover: (name: string) =>
    `Você é o dono: a posse passa para ${name}, o membro mais antigo.`,
  lastMember: 'Você é o único membro. Ao sair, o grupo será arquivado e ninguém mais poderá vê-lo.',
  offline: 'Você está offline. Conecte-se à internet para sair do grupo.',
  error: 'Não foi possível sair do grupo. Tente novamente.',
  /** Owner removes a member (S-130). */
  remove: {
    action: (name: string) => `Remover ${name}`,
    title: (name: string) => `Remover ${name}?`,
    confirm: 'Remover',
    note: 'A pessoa deixa de ver este grupo, a lista e o histórico novo. O nome dela continua nas compras antigas.',
    rotateHint: 'Depois, considere girar o convite para que o link antigo não funcione.',
    error: 'Não foi possível remover o membro. Tente novamente.',
  },
}
