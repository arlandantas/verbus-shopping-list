# Backlog
Uma linha por história. Status: `todo` · `doing` · `done` · `blocked`.
Detalhe da história: `stories/S-NNN.md`. Linhas `E-Mx` são épicos: o Arquiteto os detalha em histórias antes de iniciar o marco.
Ordem = ordem de execução. Tudo até S-068 roda só com emuladores (sem input do usuário); S-013 (Firebase real) concluída.
E-SEC/E-M6 (ADR-0023): regras S-075..S-079 → PWA S-080..S-083 → web S-084..S-086; tudo sem input do usuário.
E-LISTS (ADR-0024): S-087..S-092 rodam no fim, depois de S-086 (não logo após S-079): S-087 reescreve `users`/`families` em `firestore.rules` e as suítes de S-076..S-079, S-088 mexe no seed que S-086 também toca, e o portão de lançamento da ADR-0023 não deve atrasar. Tudo sem input do usuário.
V0.2 onda 4 (ADR-0037..0039): S-096 → S-146 → S-147 → S-148 → S-149 → S-150 → S-151 → S-152 → S-153 → S-154. S-146 e S-149 tocam `firestore.rules`: revisão adversarial (ADR-0023). S-150 depois de S-096/S-148 para os textos novos já entrarem na troca.
E-UX: fundação (S-051..S-055) → dados de edição (S-056) → sheet (S-057) → lista/mercado (S-058..S-060) → demais telas (S-061..S-065) → histórico por compra (S-066) → editar histórico (S-067, S-068).
| ID | Marco | Título | Status | Deps |
|---|---|---|---|---|
| S-001 | M0 | Esqueleto Vite + React + TS + Vitest | done | — |
| S-002 | M0 | ESLint, Prettier e Tailwind | done | S-001 |
| S-003 | M0 | Emuladores Firebase, init do SDK e harness de regras | done | S-001 |
| S-004 | M0 | Harness E2E com Playwright e emuladores | done | S-003 |
| S-005 | M0 | PWA: manifest, service worker e indicador offline | done | S-004 |
| S-006 | M0 | CI no GitHub Actions (input: remoto GitHub, não bloqueante) | done | S-002, S-005 |
| S-007 | M1 | Regras: `users` e `families` (criar e ler) | done | S-003 |
| S-008 | M1 | Regras: convites e entrar na família | done | S-007 |
| S-009 | M1 | Camada de dados: perfil, família e convite | done | S-008 |
| S-010 | M1 | Login (Google e e-mail/senha) e sessão | done | S-004, S-009 |
| S-011 | M1 | Criar família e compartilhar convite | done | S-010 |
| S-012 | M1 | Entrar na família por código ou link | done | S-011 |
| S-014 | M1 | Regras: uma família por usuário (substituída pela ADR-0024 em S-087) | done | S-008 |
| S-015 | M2 | Regras: `items` | done | S-014 |
| S-016 | M2 | Regras: `catalog` (fonte do autocompletar) | done | S-015 |
| S-017 | M2 | Domínio: texto livre, `nameKey` e unidades | done | S-001 |
| S-018 | M2 | Camada de dados: itens e catálogo | done | S-016, S-017 |
| S-019 | M2 | Tela Lista atual e adicionar item | done | S-018, S-012 |
| S-020 | M2 | Autocompletar a partir do catálogo | done | S-019 |
| S-021 | M2 | Detalhe do item | done | S-019 |
| S-013 | M1 | Projeto Firebase real e deploy manual (input: projeto + login) | done | S-012 |
| S-022 | M3 | Regras: `recurring` opcional no catálogo | done | S-021 |
| S-023 | M3 | Camada de dados: recorrentes e estado da Despensa | done | S-022 |
| S-024 | M3 | Tela Despensa / Recorrentes | done | S-023 |
| S-025 | M3 | Despensa: tornar recorrente e remover dos recorrentes | done | S-024 |
| S-026 | M4 | Regras: `members` (perfil de membro) | done | S-021 |
| S-027 | M4 | Camada de dados: perfis de membro e nomes | done | S-026 |
| S-028 | M4 | Tela Modo mercado | done | S-021 |
| S-029 | M4 | Quem marcou (mercado e lista) | done | S-027, S-028 |
| S-030 | M4 | Modo mercado: tempo real, offline e conflito | done | S-029 |
| S-031 | M5 | Regras: `categories` (padrões fixos e do usuário) | done | S-026 |
| S-032 | M5 | Regras: preço só em item comprado | done | S-031 |
| S-033 | M5 | Regras: `purchases` e `purchaseLines` | done | S-032 |
| S-034 | M5 | Regras: marcador `cycles` | done | S-033 |
| S-035 | M5 | Domínio: ciclo (mês) e preço em reais | done | S-017 |
| S-036 | M5 | Domínio: categorias padrão, agrupamento e soma por categoria | done | S-017 |
| S-037 | M5 | Camada de dados: categorias (semente e CRUD) | done | S-031, S-036 |
| S-038 | M5 | Camada de dados: preço do item e desmarcar limpa o preço | done | S-032 |
| S-039 | M5 | Camada de dados: `checkout` (finalizar compra) | done | S-033, S-035, S-037 |
| S-040 | M5 | Camada de dados: leitura do histórico e mercados usados | done | S-039 |
| S-041 | M5 | Camada de dados: abrir o ciclo e devolver recorrentes | done | S-034, S-035 |
| S-042 | M5 | Tela Categorias (criar, renomear, excluir) | done | S-037 |
| S-050 | M5 | Contas de teste locais e login rápido (emulador) | done | S-012 |
| S-043 | M5 | Categoria no detalhe do item e no autocompletar | done | S-037 |
| S-044 | M5 | Agrupar por categoria na Lista e no Modo mercado | done | S-037 |
| S-045 | M5 | Preço no detalhe do item comprado | done | S-038, S-043, S-035 |
| S-046 | M5 | Tela Finalizar compra | done | S-040, S-044, S-045 |
| S-047 | M5 | Tela Histórico (meses e mês somente leitura) | done | S-040, S-036 |
| S-048 | M5 | Histórico: readicionar item à lista atual | done | S-047 |
| S-049 | M5 | Virada do mês: aviso e E2E dos recorrentes | done | S-041, S-046 |
| E-UX | UX | Épico: redesign Material 3 (feedback da 1ª rodada; ADR-0018..0022). Prioridade atual | done | — |
| S-051 | UX | Tokens Material 3, tema claro/escuro e ícones | done | — |
| S-052 | UX | Componentes base: Button, IconButton, TopAppBar, NavigationBar | done | S-051 |
| S-053 | UX | Shell com abas inferiores e barras superiores | done | S-052 |
| S-054 | UX | Componentes de formulário: TextField, MoneyField, Select, Checkbox, Switch | done | S-051 |
| S-055 | UX | Componentes sobrepostos: BottomSheet, Dialog e Snackbar | done | S-052 |
| S-056 | UX | Dados e regras: renomear item e valor independente do carrinho (ADR-0022) | done | — |
| S-057 | UX | Sheet "Editar item" substitui a tela de detalhe | done | S-054, S-055, S-056 |
| S-058 | UX | Lista única: linha com checkbox e editar, fusão do Modo mercado, snackbar Desfazer | done | S-053, S-055, S-057 |
| S-059 | UX | Categorias colapsáveis e "Ocultar itens no carrinho" | done | S-058 |
| S-060 | UX | Adicionar item na parte inferior da tela | done | S-058 |
| S-061 | UX | Despensa: redesign, texto explicativo e "Entenda melhor" | done | S-053, S-055 |
| S-062 | UX | Categorias: personalizadas primeiro, padrão com cadeado | done | S-053, S-054, S-055 |
| S-063 | UX | Finalizar compra: redesign M3 | done | S-054, S-058 |
| S-064 | UX | Família, convite e login: redesign M3 | done | S-053, S-054 |
| S-065 | UX | Histórico: redesign M3 (meses e mês) | done | S-053, S-055 |
| S-066 | UX | Histórico: agrupar por compra finalizada | done | S-065 |
| S-067 | UX | Regras e dados: editar linhas de compras passadas (ADR-0021) | done | S-066 |
| S-068 | UX | Histórico: editar item comprado | done | S-067 |
| E-UX2 | UX | Épico: ajustes da 2ª rodada (revisão em navegador, 2026-11-01). Prioridade atual | done | E-UX |
| S-069 | UX | Overlay: sheet e diálogos fecham sozinhos em dev (StrictMode) | done | — |
| S-070 | UX | Legibilidade e contraste no modo escuro | done | S-069 |
| S-071 | UX | Campo de valor com máscara de centavos | done | — |
| S-072 | UX | Shell: abas centralizadas, barra de adicionar flutuante, avisos empilhados | done | S-070 |
| S-073 | UX | Confirmar sair da conta | done | S-069 |
| S-074 | UX | Despensa: "Outros itens já usados" como seção colapsável | done | S-070 |
| E-SEC | SEC | Épico: endurecimento de segurança (retomado pela ADR-0023; spec 85). Regras primeiro, web por último | done | — |
| S-075 | SEC | Regras: isolamento entre famílias e enumeração (suíte adversarial) | done | — |
| S-076 | SEC | Regras: convites e entrar na família (suíte adversarial) | done | S-075 |
| S-077 | SEC | Trocar o código de convite (rotação) | done | S-076 |
| S-078 | SEC | Regras: escalada de papel e de campos, limites de tamanho | done | S-075 |
| S-079 | SEC | Regras: preços, compras, linhas e ciclos (suíte adversarial) | done | S-078 |
| E-M6 | M6 | Épico: aviso de instalação iOS, polimento PWA (spec 80) | done | S-005 |
| S-080 | M6 | Aviso "Adicionar à Tela de Início" no iOS | done | — |
| S-081 | M6 | Manifest e metas Apple coerentes com o tema e o base path | done | S-080 |
| S-082 | M6 | Fallback offline sob base path e rotas profundas | done | S-081 |
| S-083 | M6 | Atualização do app com aviso, sem recarregar sozinho | done | S-082 |
| S-084 | SEC | CSP por meta tag compatível com Firebase (hospedagem estática) | done | S-083 |
| S-085 | SEC | CI: varredura de segredos e auditoria de dependências | done | — |
| S-086 | SEC | Build de produção sem contas de teste nem painel de login rápido | done | S-085 |
| E-LISTS | LISTS | Épico: vários grupos por usuário ("Grupo" na UI), seletor de grupo ativo, categorias como sugestões (ADR-0024) | done | S-086 |
| S-087 | LISTS | Regras: vários grupos por usuário (livro-razão `groupIds`, limite 10) | done | S-079 |
| S-088 | LISTS | Camada de dados: criar e entrar com vários grupos, listar meus grupos | done | S-087 |
| S-089 | LISTS | Grupo ativo: provider resolve e lembra o grupo por aparelho | done | S-088 |
| S-090 | LISTS | UI: seletor de grupo na Lista e "Família" vira "Grupo" | done | S-089 |
| S-091 | LISTS | Criar outro grupo e entrar por convite já estando em um | done | S-090 |
| S-092 | LISTS | Categorias: sem semente, sugestões com um toque | done | S-091 |
| S-093 | E-ADD | Colar lista de itens no campo de adicionar (sheet de pré-visualização, ADR-0027) | done | S-060, S-055 |
| S-094 | E-UX | Despensa agrupada por categoria (recorrentes e "Outros itens"); roda após S-093 | done | S-092 |
| S-095 | E-UX | Landing page para visitantes: CTA criar conta e CTA de convite (só tokens de cor) | done | S-012 |
| S-098 | E-UX | Paleta verde do designer nos tokens M3 (semente #2E6A4F, claro e escuro) | done | S-095 |
| S-096 | E-UX | Barra de progresso "N de M no carrinho" no topo da Lista, fixa ao rolar, oculta com lista vazia (ADR-0037); onda 4, 1ª | done | S-095, S-145 |
| S-097 | E-UX | Guarda-chuva: etiqueta fixa Urgente/Essencial/Desejo por item (ADR-0038); feita por S-146..S-148, marcar `done` com a S-148 | done | S-148 |
| S-099 | E-UX | Guarda-chuva: i18n pt-BR/en/es, idioma no perfil (ADR-0039); feita por S-149..S-154, marcar `done` com a última | done | S-153, S-154 |
| E-MCP | — | Épico futuro: servidor MCP para agentes de IA/chatbot lerem e editarem a lista; exige ADR (autenticação, hospedagem fora do "sem servidor") | todo | E-UX |
| S-100 | E-UX | Nome "Nosso Carrinho" no app, aba, manifest e landing; ícone PWA de carrinho simples (placeholder verde) | done | S-098 |
| S-101 | M6 | Aviso de instalação em todas as plataformas (Chromium com botão, iOS, Mac Safari, Firefox Android) | done | S-080 |
| S-102 | E-UX | Ajustes 3ª rodada: barra do Android escura, tela de carregamento com ícone e spinner, margem do "já adicionados", toggle ativo | done | S-101 |
| S-103 | E-UX | Layout mobile: último item e botão do Grupo atrás das barras, margens laterais, Quantidade/Unidade lado a lado, rótulo Observação, ícone mais forte | done | S-102 |
| S-104 | E-UX | Feedback de produção: scroll travado após modal, ordem alfabética, margens das linhas, barra do Android escura (manifest), apagados fora do histórico | done | S-103 |
| S-105 | E-UX | Recorrência opcional por grupo (toggle na criação + explicação); exige ADR e regras | done | S-104 |
| S-106 | E-UX | Item apagado não aparece no histórico (marcar/apagar linhas do ciclo; mexe nas regras, ADR) | done | S-104 |
| E-ONB | ONB | Épico: primeiro acesso (nome "Não pode faltar", tela do Grupo, apresentação, boas-vindas, itens essenciais) | done | S-105 |
| S-107 | ONB | "Recorrente" vira "Não pode faltar" nos textos pt-BR (aba segue "Despensa") | done | S-105 |
| S-108 | ONB | Tela do Grupo: Ir para a lista, membros colapsáveis, Categorias e toggle com a mesma linha visual | done | S-107 |
| S-109 | ONB | Apresentação curta na landing e em entrar/criar grupo (sem falar em Não pode faltar) | done | S-107 |
| S-112 | ONB | Estado vazio da lista com botão "Adicionar primeiro item" | done | S-107 |
| S-110 | ONB | Boas-vindas pós-grupo (3 passos, Pular; passo 3 oferece ativar Não pode faltar); exige ADR | done | S-108, S-109 |
| S-111 | ONB | Sugestão de itens essenciais (modelo em dados) na lista de hoje; apaga lista-exemplo.txt | done | S-110 |
| S-113 | ONB | To-do: analytics de primeiro uso; pós-MVP, exige ADR | todo | S-110 |
| S-114 | ONB | To-do: boas-vindas versionadas (novos veem tudo, antigos veem só a novidade); pós-MVP, exige ADR | todo | S-110 |
| S-115 | UX | Texto do switch da Despensa ("Usar a Despensa") mais claro | done | S-107 |
| S-116 | UX | Boas-vindas em modal flutuante sobre a navegação | done | S-110 |
| S-117 | UX | Despensa manual (sem retorno automático) + botão "Marcar todos como faltando"; ADR-0030 | done | S-105 |
| S-118 | UX | Criador renomeia o grupo (regras + convite); ADR-0030 | done | S-108 |
| S-119 | UX | Landing: novas funcionalidades (colar lista, vários grupos, Despensa) e rodapé "Desenvolvido por Arlan Dantas" | done | S-118 |
| S-136 | UX | Regras: sair do grupo, arquivar e encolher `groupIds` (suíte adversarial; ADR-0032) | done | S-118 |
| S-137 | UX | Dados: `leaveGroup` (lote, posse, arquivar, convite), retry de corrida e `reconcileGroupLedger` | done | S-136 |
| S-138 | UX | UI: "Sair do grupo" com confirmação, próximo grupo ou criar/entrar, reconciliação ao abrir | done | S-137 |
| S-120 | UX | Guarda-chuva: sair de um grupo (dono passa ao mais antigo); último membro arquiva (ADR-0032); feita por S-136..S-138, marcar `done` com a S-138 | done | S-138 |
| S-121 | UX | Landing: CTA final "Recebi um convite" leva ao formulário; remover toast "Pronto para usar sem internet" | done | S-119 |
| S-144 | UX | Lista em `/lista`: rota, aba e navegações internas; `/` logado redireciona (provisório) (ADR-0036) | done | S-121 |
| S-145 | UX | `/` logado: standalone → Lista, navegador → landing logada; manifest `start_url` `/lista` (ADR-0036) | done | S-144 |
| S-122 | UX | Guarda-chuva: landing logada no navegador, Lista como home no app instalado (ADR-0036); feita por S-144, S-145, marcar `done` com a S-145 | done | S-145 |
| S-139 | UX | Regras: chave `pricesEnabled` no grupo (criar + alternar; suíte adversarial; ADR-0034) | done | S-118 |
| S-140 | UX | Dados e switches: `pricesEnabled` no conversor, criar grupo e tela do Grupo | done | S-139 |
| S-141 | UX | Desligado: sem valor no item, na lista e na edição do histórico (histórico segue mostrando) | done | S-140 |
| S-142 | UX | Desligado: Finalizar compra sem Mercado nem valores; grava sem preço | done | S-140 |
| S-127 | UX | Guarda-chuva: preços/mercado ativáveis por grupo (ADR-0034); feita por S-139..S-142, marcar `done` com a última | done | S-141, S-142 |
| S-123 | UX | Add-item: campo expandido com sugestões dentro (proposta do designer) | done | S-104 |
| S-124 | UX | Lista: hierarquia visual categoria (pai) x item (filho) | done | S-104 |
| S-125 | UX | Lista: chip "ocultar no carrinho" discreto + linha de ocultos filha da categoria | done | S-124 |
| S-126 | UX | Finalizar compra: checkbox "Informar preços", mercado com 3 últimos + filtro | done | S-142 |
| S-128 | UX | Seletor de grupos na barra superior (opção A: chip com avatar, decidida) | done | S-118 |
| S-129 | UX | (standby) Notificações push com resumo/atraso (digest); pós-MVP, exige ADR (Cloud Functions, Blaze) | todo | S-122 |
| S-130 | UX | Dono remove membro do grupo (regras, confirmação) | done | S-120, S-136 |
| S-131 | LISTMODELS | Lista-mestre com marca `essencial`: modelos Essencial, Completo e Churrasco (dados; spec 13/14, ADR-0033) | done | S-111 |
| S-132 | LISTMODELS | Categorias sugeridas vêm da lista-mestre; `DEFAULT_CATEGORIES` vira legado | done | S-131 |
| S-133 | LISTMODELS | Tela de sugestão: escolher Essencial/Completo/Churrasco; Bebê e Pet desmarcadas | done | S-131 |
| S-134 | LISTMODELS | (ideia, não construir) Ordem de categorias por mercado ("ordem do meu mercado"); só discussão futura com o autor, sem arquivo de história | blocked | S-133 |
| S-135 | UX | Sugestão: botões Adicionar/Começar vazia escondidos atrás da barra de abas (achado na validação da onda 1) | done | S-133 |
| S-143 | UX | Histórico: remover uma linha de compra já finalizada (ação por linha; usa `removed` da S-106, totais mantêm valor; muda a spec 50 "Não há apagar linha") | blocked | S-106 |
| S-146 | E-UX | Regras: `tag` opcional em `items` (enum ou null; legado sem chave; suíte adversarial; ADR-0038) | done | S-139 |
| S-147 | E-UX | Etiqueta: `ITEM_TAGS`, conversor (ausente → null) e `setItemTag` parcial/offline | done | S-146 |
| S-148 | E-UX | Etiqueta: chip na linha e escolha única no sheet "Editar item" | done | S-147 |
| S-149 | E-UX | Regras: `locale` opcional no perfil `users` (enum ou null; só o dono; suíte adversarial; ADR-0039) | done | S-136 |
| S-150 | E-UX | i18n: `@/strings` com binding vivo, `setLocale`/`resolveLocale`, remontagem; troca mecânica dos imports | done | S-096, S-148 |
| S-151 | E-UX | i18n: dicionário en completo + teste de paridade de chaves | done | S-150 |
| S-152 | E-UX | i18n: dicionário es completo | done | S-151 |
| S-153 | E-UX | i18n: `users.locale`, cache local e seletor "Idioma" na tela Grupo | done | S-149, S-152 |
| S-154 | E-UX | i18n: datas e meses no idioma ativo (moeda/números seguem pt-BR) | done | S-150 |
| S-155 | UX | Faxina: `parseQuantity` para `src/domain`, `photoURL` morto, `pt-BR.ts` ≤300, arquivo da S-119 | done | — |
| S-156 | UX | Portas dos emuladores centralizadas (testes e scripts) | done | S-155 |
| S-157 | UX | `Overlay.onClosed` no lugar dos timers de 500 ms; sessão órfã do emulador não trava em "Carregando…" | done | S-155 |
| S-158 | UX | TagPicker por setas, legend sem estilo inline, remover `strings.market.counter` duplicada | done | S-155 |
| S-159 | UX | Testes: `leaveGroup` concorrente e retry real, E2E lê `users.locale` no emulador, guarda de paleta completa | done | S-156 |
| S-160 | UX | Lista: engrenagem com bottom sheet de preferências por aparelho (marcados, barra de progresso, tela ligada, etiquetas, quantidades) | done | S-163 |
| S-161 | UX | Barra de progresso com trilho visível (fundo na parte vazia) | done | S-096 |
| S-162 | UX | Linhas de item das categorias com fundo de card e regra de raios | done | — |
| S-163 | UX | Barra de resumo no topo com botão "Finalizar" (desabilitado sem marcados), fundida com a barra de progresso; decisão B do autor | done | S-161 |
| S-164 | UX | Aviso (dialog) no primeiro check explicando Finalizar, uma vez por aparelho | done | S-163 |
| S-165 | UX | Checkbox: ícone de check torto | done | — |
| S-166 | UX | Switch: folga do polegar igual nos quatro lados | done | — |
| S-169 | UX | Regras: chave `historyEnabled` no grupo (criar + alternar) e concluir/desfazer nas regras atuais (suíte adversarial; ADR-0040) | done | S-164 |
| S-170 | UX | Dados: `historyEnabled` no conversor, `setHistoryEnabled`, `concludeItem`/`restoreItem` (catálogo mínimo), `pricesOn` | done | S-169 |
| S-171 | UX | UI: switch do histórico no Grupo (bloqueia com marcados), preços desabilitados, aba e rotas de histórico/checkout ocultas | done | S-170 |
| S-172 | UX | Lista com histórico desligado: marcar conclui, snackbar Desfazer, sem barra de resumo nem aviso do 1º check; E2E | done | S-171 |
| S-167 | UX | Guarda-chuva: histórico de compras desligável por grupo (ADR-0040); feita por S-169..S-172, marcar `done` com a S-172 | done | S-172 |
| S-168 | UX | Preferências da lista: agrupar por categoria, ordenar, vibração ao marcar | done | S-160 |
| S-173a | UX | Textos de uma frase para Despensa, histórico e preços (pt-BR/en/es) e chaves "Funções do grupo" | done | S-170 |
| S-173b | UX | Criar grupo: três switches em "Funções do grupo" (histórico desligado desabilita preços), Grupo com o mesmo bloco, `createFamily` grava só chaves desligadas | done | S-173a |
| S-173 | UX | Guarda-chuva: onboarding dos toggles ao criar grupo (desenho e decisões do autor); feita por S-173a..b, marcar `done` com a S-173b | done | S-173b |
| S-174 | UX | Lista vazia: estado ilustrado centralizado (SVG translúcido, "Lista vazia", link "Adicionar item", variante "Tudo no carrinho"); componente `EmptyState` reutilizável | done | S-163 |
| S-175 | UX | Categoria: botão "Ocultar itens no carrinho" acima dos marcados depois de mostrar (revelação reversível; reset pela preferência) | done | S-168 |
| S-176 | UX | Landing: atualizar o conteúdo (funções opcionais por grupo, preferências da lista, passos com Criar grupo), só textos pt-BR/en/es | done | S-173b |
| S-177 | UX | Landing: seletor de idioma compacto na barra superior só para visitante (Automático + idiomas; grava cache por aparelho, sem recarregar) | done | S-176 |
