import type { Strings } from '..'

export const suggest: Strings['suggest'] = {
  title: 'Empieza con lo esencial',
  intro: 'Desmarca lo que no necesites. Los ítems se agregan a la lista de hoy.',
  loadError: 'No se pudieron cargar las sugerencias.',
  empty: 'Empezar vacía',
  add: (n) => (n === 1 ? 'Agregar 1 ítem' : `Agregar ${n} ítems`),
  count: (marked, total) => `${marked}/${total}`,
  markAll: (category) => `Seleccionar todo en ${category}`,
  modelsLabel: 'Plantilla de lista',
  modelOption: (name, n) => `${name} (${n})`,
  models: {
    essencial: 'Canasta básica',
    completo: 'Compra del mes',
    churrasco: 'Para ~10 personas',
  },
}
