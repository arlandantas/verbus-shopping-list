# Estado atual

**Fase:** produção (https://nossocarrinho.web.app) publicada em 2026-11-30 (regras e hosting) com tudo até S-177 (seletor de idioma na landing): histórico desligável por grupo, preferências da lista, lista vazia, ocultar marcados, Criar grupo com "Funções do grupo" e landing nova. Em uso diário pelo autor. Todos os épicos estão `done`.
**Verificação (2026-11-30):** `pnpm ci:local` verde: audit ok; rules 613; data 91; `check:bundle` ok; E2E 153/153. gitleaks não instalado (pulado). Landing e Criar grupo conferidos no navegador a 375×667.

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031). Shell e emuladores: `docs/rules/shell.md`.

## Próximo passo
**Nada pendente de publicação.** Aguardando o autor: S-143 (bloqueada). Standby: S-129, S-113, S-114, E-MCP, S-134.
Regras do autor: publicar só sob comando dele; validar no browser local antes do teste dele; E2E só no fim de cada onda.

## Decisões do autor
- Ícone atual (carrinho branco sobre verde, `scripts/gen-icons.mjs`) é suficiente para a v1. Login Google em produção funciona.
- Textos pt-BR e en validados; es sem revisão registrada.
- Preferências de exibição da Lista por aparelho; histórico desligável por grupo (aba Histórico oculta, preços desabilitados).
- Criar grupo mostra as três funções (Despensa, histórico, preços), tudo ligado por padrão (S-173).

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
