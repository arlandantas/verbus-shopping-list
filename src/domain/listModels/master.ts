import type { ListModel } from './types'

/** Master list (spec 14): "*" after a name marks an Essencial item. Order = shopping route. */
interface MasterCategory {
  name: string
  startUnchecked?: true
  items: { name: string; essencial?: true }[]
}

const RAW: [name: string, startUnchecked: boolean, items: string[]][] = [
  [
    'Grãos e massas',
    false,
    [
      'Arroz*',
      'Feijão*',
      'Macarrão*',
      'Farinha de trigo*',
      'Farinha de mandioca*',
      'Flocão de milho (cuscuz)*',
      'Tapioca (goma)',
      'Fubá',
      'Aveia',
      'Lentilha',
      'Grão-de-bico',
      'Macarrão instantâneo',
      'Fermento',
    ],
  ],
  [
    'Temperos e molhos',
    false,
    [
      'Óleo*',
      'Sal*',
      'Açúcar*',
      'Molho de tomate*',
      'Colorau*',
      'Caldo em cubo*',
      'Azeite',
      'Vinagre',
      'Pimenta-do-reino',
      'Orégano',
      'Cominho',
      'Páprica',
      'Açafrão',
      'Extrato de tomate',
      'Ketchup',
      'Maionese',
      'Mostarda',
      'Molho shoyu',
      'Batata palha',
    ],
  ],
  [
    'Enlatados e conservas',
    false,
    ['Milho verde', 'Ervilha', 'Sardinha', 'Atum', 'Azeitona', 'Palmito', 'Seleta de legumes'],
  ],
  [
    'Café da manhã e biscoitos',
    false,
    [
      'Café*',
      'Biscoito cream cracker*',
      'Achocolatado',
      'Leite em pó',
      'Cereal matinal',
      'Granola',
      'Biscoito recheado',
      'Biscoito maisena',
      'Geleia',
      'Pasta de amendoim',
    ],
  ],
  [
    'Doces',
    false,
    ['Leite condensado', 'Creme de leite', 'Chocolate', 'Gelatina', 'Goiabada', 'Milho de pipoca'],
  ],
  [
    'Bebidas',
    false,
    ['Água mineral*', 'Suco', 'Refrigerante', 'Cerveja', 'Vinho', 'Chá', 'Água de coco'],
  ],
  [
    'Limpeza',
    false,
    [
      'Detergente*',
      'Sabão em pó*',
      'Água sanitária*',
      'Desinfetante*',
      'Esponja*',
      'Saco de lixo*',
      'Amaciante',
      'Multiuso',
      'Limpa-vidros',
      'Álcool',
      'Palha de aço',
      'Pano multiuso',
      'Sabão em barra',
      'Sabão líquido',
      'Pedra sanitária',
    ],
  ],
  [
    'Papel',
    false,
    ['Papel higiênico*', 'Papel toalha', 'Guardanapo', 'Papel alumínio', 'Filme PVC'],
  ],
  [
    'Higiene pessoal',
    false,
    [
      'Sabonete*',
      'Creme dental*',
      'Shampoo*',
      'Desodorante*',
      'Absorvente*',
      'Condicionador',
      'Creme de pentear',
      'Hidratante',
      'Escova de dente',
      'Fio dental',
      'Enxaguante bucal',
      'Cotonete',
      'Aparelho de barbear',
      'Protetor solar',
      'Sabonete líquido',
    ],
  ],
  [
    'Bebê',
    true,
    ['Fralda*', 'Lenço umedecido*', 'Fórmula infantil*', 'Pomada de assadura', 'Shampoo infantil'],
  ],
  ['Pet', true, ['Ração*', 'Areia de gato', 'Petisco', 'Sachê']],
  [
    'Utilidades',
    false,
    ['Lâmpada', 'Pilha', 'Fósforo', 'Vela', 'Repelente elétrico', 'Inseticida'],
  ],
  ['Padaria', false, ['Pão francês*', 'Pão de forma', 'Bolo', 'Torrada', 'Pão de queijo']],
  [
    'Hortifrúti',
    false,
    [
      'Tomate*',
      'Cebola*',
      'Batata*',
      'Cenoura*',
      'Alho*',
      'Abóbora*',
      'Mandioca*',
      'Banana*',
      'Limão*',
      'Maçã*',
      'Laranja*',
      'Alface',
      'Couve',
      'Brócolis',
      'Pimentão',
      'Chuchu',
      'Beterraba',
      'Repolho',
      'Pepino',
      'Abobrinha',
      'Batata-doce',
      'Cheiro-verde',
      'Mamão',
      'Melancia',
      'Uva',
      'Abacaxi',
      'Maracujá',
      'Manga',
      'Morango',
    ],
  ],
  [
    'Açougue e peixaria',
    false,
    [
      'Carne bovina (bife/cozido)*',
      'Frango*',
      'Carne moída*',
      'Linguiça*',
      'Carne de sol',
      'Peixe',
      'Camarão',
      'Bacon',
      'Coxa de frango',
    ],
  ],
  [
    'Frios e laticínios',
    false,
    [
      'Leite*',
      'Ovos*',
      'Queijo (muçarela)*',
      'Margarina*',
      'Iogurte',
      'Requeijão',
      'Presunto',
      'Salsicha',
      'Calabresa',
      'Manteiga',
      'Queijo ralado',
      'Mortadela',
      'Massa de pastel',
    ],
  ],
  [
    'Congelados',
    false,
    [
      'Hambúrguer',
      'Nuggets',
      'Lasanha',
      'Pizza',
      'Polpa de fruta',
      'Sorvete',
      'Legumes congelados',
    ],
  ],
]

export const MASTER: readonly MasterCategory[] = RAW.map(([name, unchecked, items]) => ({
  name,
  ...(unchecked ? { startUnchecked: true as const } : {}),
  items: items.map((i) =>
    i.endsWith('*') ? { name: i.slice(0, -1), essencial: true as const } : { name: i },
  ),
}))

export const MASTER_CATEGORY_NAMES: readonly string[] = MASTER.map((c) => c.name)

/** Derives a ListModel from the master list; `onlyEssencial` drops unmarked items and empty categories. */
export function deriveModel(
  id: string,
  name: string,
  master: readonly MasterCategory[],
  onlyEssencial: boolean,
): ListModel {
  return {
    id,
    name,
    categories: master
      .map((c) => ({
        name: c.name,
        ...(c.startUnchecked ? { startUnchecked: true } : {}),
        items: c.items.filter((i) => !onlyEssencial || i.essencial).map((i) => i.name),
      }))
      .filter((c) => c.items.length > 0),
  }
}

export const essencial = deriveModel('essencial', 'Essencial', MASTER, true)
export const completo = deriveModel('completo', 'Completo', MASTER, false)
