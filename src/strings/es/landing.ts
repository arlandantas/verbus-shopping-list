import type { Strings } from '..'

const intro = [
  'Una lista de compras compartida por tu grupo.',
  'Todos ven y editan juntos, en tiempo real.',
  'También funciona sin conexión.',
].join(' ')

export const landing: Strings['landing'] = {
  brand: 'Nosso Carrinho',
  signIn: 'Iniciar sesión',
  greeting: (name) => `Hola, ${name}`,
  greetingAnon: '¡Hola!',
  openList: 'Abrir mi lista',
  heroTitle: 'La lista de compras que toda la casa puede ver',
  heroSubtitle: intro,
  createAccount: 'Crear mi cuenta gratis',
  haveInvite: 'Recibí una invitación',
  inviteTitle: '¿Recibiste una invitación?',
  inviteHint: 'Pega el enlace o escribe el código de 8 caracteres que recibiste.',
  inviteLabel: 'Enlace o código de invitación',
  inviteInvalid: 'Invitación no válida. Revisa el enlace o el código.',
  inviteContinue: 'Continuar',
  heroNote: 'Sin tarjeta, sin anuncios. Funciona incluso sin conexión.',
  mockTitle: 'Compra del mes',
  mockItems: ['Arroz 5 kg', 'Leche entera', 'Café', 'Detergente para ropa'],
  mockWho: 'Marcado por Ana',
  featuresTitle: 'Todo lo que la lista de tu grupo necesita',
  features: [
    {
      icon: 'group',
      title: 'Una lista, varios celulares',
      text: 'Invita por enlace a las personas con las que vives. Todos ven y editan la misma lista.',
    },
    {
      icon: 'shopping_cart',
      title: 'Modo tienda',
      text: 'Marca ítems en el carrito con un toque, con una sola mano, y ve quién tomó cada ítem.',
    },
    {
      icon: 'kitchen',
      title: 'Despensa para lo imprescindible',
      text: 'Guarda lo que siempre compras. Cuando se acabe, márcalo como faltante, uno por uno o todos a la vez.',
    },
    {
      icon: 'checklist',
      title: 'Pega tu lista',
      text: 'Copia desde WhatsApp o Notas y agrega varios ítems de una vez, con cantidad y categoría ya completadas.',
    },
    {
      icon: 'category',
      title: 'Varios grupos y categorías',
      text: 'Casa, viaje, asado: cada grupo tiene su propia lista, sus propias categorías y un conjunto de ítems sugeridos para empezar.',
    },
    {
      icon: 'history',
      title: 'Historial y precios',
      text: 'Mira qué se compró, en qué tienda y cuánto costó cada compra.',
    },
  ],
  stepsTitle: 'Cómo funciona',
  steps: [
    { title: 'Crea tu cuenta', text: 'Con correo y contraseña o con Google, en segundos.' },
    { title: 'Invita a tu grupo', text: 'Crea un grupo y comparte el enlace de invitación.' },
    { title: 'Compra sin olvidar nada', text: 'Todos siguen la lista, incluso sin conexión.' },
  ],
  offlineTitle: 'Instálala en tu celular y úsala como una app',
  offlineText:
    'Funciona en el navegador y se puede agregar a la pantalla de inicio. Los ítems se sincronizan solos cuando vuelve la conexión.',
  finalTitle: '¿Listo para organizar las compras de la casa?',
  footer: 'Hecho para quienes comparten las compras.',
  developedBy: 'Desarrollado por',
  developerName: 'Arlan Dantas',
  developerUrl: 'https://arlandantas.github.io',
}
