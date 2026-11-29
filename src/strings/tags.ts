import type { ItemTag } from '@/domain/tags'

/** Item tag labels (S-148, ADR-0038). */
export const tags = {
  title: 'Etiqueta',
  none: 'Sem etiqueta',
  label: { urgent: 'Urgente', essential: 'Essencial', wish: 'Desejo' } satisfies Record<
    ItemTag,
    string
  >,
}
