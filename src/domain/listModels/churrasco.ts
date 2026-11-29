import type { ListModel } from './types'

/** Independent occasion model (spec 14); names shared with the master list are spelled identically. */
export const churrasco: ListModel = {
  id: 'churrasco',
  name: 'Churrasco',
  categories: [
    {
      name: 'Carvão e descartáveis',
      items: [
        'Carvão',
        'Acendedor',
        'Sal grosso',
        'Espeto',
        'Prato descartável',
        'Copo descartável',
        'Talher descartável',
        'Guardanapo',
        'Papel alumínio',
        'Saco de lixo',
      ],
    },
    { name: 'Bebidas', items: ['Cerveja', 'Refrigerante', 'Água mineral', 'Suco', 'Gelo'] },
    {
      name: 'Pães e acompanhamentos',
      items: ['Pão de alho', 'Pão francês', 'Farofa', 'Maionese', 'Arroz'],
    },
    {
      name: 'Vinagrete e salada',
      items: ['Tomate', 'Cebola', 'Pimentão', 'Cheiro-verde', 'Vinagre', 'Alface'],
    },
    {
      name: 'Carnes',
      items: [
        'Picanha',
        'Maminha',
        'Fraldinha',
        'Costela',
        'Linguiça toscana',
        'Coxa de frango',
        'Coração de frango',
        'Queijo coalho',
      ],
    },
  ],
}
