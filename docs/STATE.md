# Estado atual

**Fase:** produção (https://nossocarrinho.web.app) tem o hosting publicado em 2026-11-29 com S-155..S-166 e as regras da V0.2. Em uso diário pelo autor. Todos os épicos estão `done`.
**Verificação (2026-11-30):** `pnpm ci:local` verde numa execução: audit ok; unit 760; rules 613; data 91; `check:bundle` ok; E2E 152/152. gitleaks não instalado (pulado).

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031). Shell e emuladores: `docs/rules/shell.md`.

## Próximo passo
**Não publicado** (commits locais desde o último deploy): S-167..S-172 histórico desligável por grupo (ADR-0040; `firestore.rules` mudou: `historyEnabled`, S-169 com revisão adversarial aprovada), S-168 agrupar/ordenar/vibrar, S-174 lista vazia ilustrada, S-175 mostrar/ocultar marcados por categoria. Publicar exige hosting **e** regras, só sob comando do autor.
**Aguardando o autor:** (1) deploy; (2) cinco decisões da S-173 (padrões do grupo novo, visual do formulário, textos, dobra a 375×667, boas-vindas) em `docs/backlog/stories/S-173*.md`, ainda não commitadas; (3) S-143 (bloqueada).
Depois: S-173a (textos) e S-173b (formulário e `createFamily`). Standby: S-129, S-113, S-114, E-MCP, S-134.
Regras do autor: publicar só sob comando dele; validar no browser local antes do teste dele; E2E só no fim de cada onda.

## Decisões do autor
- Ícone atual (carrinho branco sobre verde, `scripts/gen-icons.mjs`) é suficiente para a v1. Login Google em produção funciona.
- Textos pt-BR e en validados; es sem revisão registrada.
- Preferências de exibição da Lista por aparelho; histórico desligável por grupo (aba Histórico oculta, preços desabilitados).
- Criar grupo vai perguntar sobre o histórico (S-173).

## Pendências do autor (fora do código)
- Teste em iPhone real (aviso de instalação, S-080): todo.
- Console Firebase/GCP: App Check, proteção contra enumeração de e-mail, domínios autorizados, alertas de cota/faturamento (ADR-0023, S-013): pendentes.

## Dívidas conhecidas
- Testes lentos sob carga: `tests/tooling.test.ts` (timeout 5 s) e a suíte `rules` (hook de 10 s) falham junto de outros processos; passam isolados.
- E2E: o switch de preços fica abaixo da altura de 800 px e atrás da barra de abas; specs alternam por teclado. Emulador sujo derruba a suíte em massa ("e-mail já cadastrado"): conferir processos antes de rodar.
- Conferência visual (Despensa agrupada, 'Colar lista', aviso iOS, telas largas) só por E2E.
- Wake Lock só testado por mock; aviso do primeiro check sem teste de `localStorage` indisponível.
- `restoreItem` faz `set` direto: Desfazer sobre um item de mesmo id recriado o sobrescreve (improvável).
- Riscos aceitos de regras (ADR-0016/0025). Portas do hub 4400/4500/9150 literais em `scripts/dev-local.mjs`.

## Ambiente
Node 22, pnpm 11 (use `CI=true`), JDK 21. Remoto `origin` em arlandantas/verbus-shopping-list (116+ commits locais sem push).
