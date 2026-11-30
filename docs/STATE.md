# Estado atual

**Fase:** V0.2 publicada e validada em produção pelo autor (https://nossocarrinho.web.app; hosting + regras). Todos os épicos (E-UX, E-UX2, E-SEC, E-M6, E-LISTS, E-ONB) estão `done`.
**Verificação (2026-11-29, após S-164):** `pnpm ci:local`: audit ok; unit 723; rules 597 e data 87 (rules passou isolado, ver dívidas); `check:bundle` ok; E2E 145/145. gitleaks não instalado (pulado).

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031).

## Próximo passo
Dois lotes em commits locais, **não publicados** (nenhuma mudança em `firestore.rules`):
- Dívidas técnicas S-155..S-159 (tokens `error-container`/`surface-container-highest` que faltavam; testes de `leaveGroup`, `users.locale`, cor).
- Feedback do autor: S-160 engrenagem de preferências por aparelho (marcados, barra, tela ligada, etiquetas, quantidades) · S-161 trilho da barra · S-162 fundo das linhas · S-163 barra de resumo com "Finalizar" (desabilitado sem marcados; sem link no topo) · S-164 aviso no primeiro check (uma vez por aparelho) · S-165 checkbox · S-166 switch.
Fila: S-168 (agrupar, ordenar, vibração) · S-167 (histórico desligável por grupo: exige ADR e regras adversariais; decisões do autor na história, incluindo aba Histórico oculta).
**Aguardando o autor:** publicar este lote (hosting) · S-143 (bloqueada).
Standby: S-129, S-113, S-114, E-MCP, S-134.
Regras do autor: publicar só sob comando dele; validar no browser local antes do teste dele; E2E só no fim de cada onda.

## Decisões do autor
- Ícone atual (carrinho branco sobre verde, `scripts/gen-icons.mjs`) é suficiente para a v1.
- Login Google em produção funciona (a CSP não bloqueou).
- Textos pt-BR e en validados (ajustes sob demanda); es sem revisão registrada.
- Preferências de exibição da Lista ficam por aparelho; histórico desligável fica por grupo (S-167).

## Pendências do autor (fora do código)
- Teste em iPhone real (aviso de instalação, S-080): todo.
- Console Firebase/GCP: App Check, proteção contra enumeração de e-mail, domínios autorizados, alertas de cota/faturamento (ADR-0023, S-013): pendentes.

## Dívidas conhecidas
- Testes lentos sob carga: `tests/tooling.test.ts` (S-002 AC3, timeout 5 s) e a suíte `rules` (hook de 10 s) falharam ao rodar junto de outros processos; passam isolados. Subir os timeouts.
- Conferência visual (Despensa agrupada, 'Colar lista', aviso iOS, telas largas) só por E2E. Em 2026-11-29 só a Lista foi vista no browser (375 px, tema escuro).
- Wake Lock: caminho com suporte coberto só por mock; sem teste em aparelho real.
- Sem teste para `localStorage` indisponível no aviso do primeiro check (S-164).
- Teste de concorrência de `leaveGroup` recria um app Firebase secundário por rodada sem limpar.
- Riscos aceitos de regras (ADR-0016/0025).
- Grupos novos nascem sem categorias; grupos legados mantêm as 6 padrão com cadeado.
- Portas 4400/4500/9150 do hub de emuladores ainda literais em `scripts/dev-local.mjs`.

## Ambiente
Node 22, pnpm 11 (use `CI=true`), JDK 21. Remoto `origin` em arlandantas/verbus-shopping-list.
