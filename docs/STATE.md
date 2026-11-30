# Estado atual

**Fase:** V0.2 publicada e validada em produção pelo autor (https://nossocarrinho.web.app; hosting + regras). Todos os épicos (E-UX, E-UX2, E-SEC, E-M6, E-LISTS, E-ONB) estão `done`.
**Verificação (2026-11-29, após S-159):** `pnpm ci:local` verde: audit, 706 unit, rules 597, data 87, `check:bundle`, E2E 137/137. gitleaks não instalado (pulado).

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031).

## Próximo passo
Rodada de dívidas técnicas (S-155..S-159) concluída em commits locais, **não publicada** (sem mudança de regras). Achados da S-159: tokens `error-container`/`on-error-container` (chip Urgente) e `surface-container-highest` (trilho da barra de progresso) não existiam em `tokens.css`; definidos nos dois temas.
Feedback do autor registrado como histórias `todo` (nenhuma iniciada): S-160 engrenagem de preferências por aparelho · S-161 trilho da barra (polish) · S-162 fundo das linhas de categoria · S-163 posição do Finalizar compra (aguarda escolha) · S-164 explicar Finalizar/histórico desligável (ADR, discutir ao pegar) · S-165 checkbox torto · S-166 switch.
**Aguardando o autor:** S-143 (remover linha no Histórico, bloqueada); escolha da posição em S-163.
Standby: S-129, S-113, S-114, E-MCP, S-134.
Regras do autor: publicar só sob comando dele; validar no browser local antes do teste dele; E2E só no fim de cada onda.

## Decisões do autor
- Ícone atual (carrinho branco sobre verde, `scripts/gen-icons.mjs`) é suficiente para a v1.
- Login Google em produção funciona (a CSP não bloqueou).
- Textos pt-BR e en validados (ajustes sob demanda); es sem revisão registrada.
- Preferências de exibição da Lista ficam por aparelho (S-160).

## Pendências do autor (fora do código)
- Teste em iPhone real (aviso de instalação, S-080): todo.
- Console Firebase/GCP: App Check, proteção contra enumeração de e-mail, domínios autorizados, alertas de cota/faturamento (ADR-0023, S-013): pendentes.

## Dívidas conhecidas
- Guarda de paleta cobre os tokens de cor usados; conferência visual (Despensa agrupada, 'Colar lista', aviso iOS, telas largas) só por E2E. Em 2026-11-29 só a Lista foi conferida no browser (375 px, tema escuro).
- Retry de `leaveGroup`: coberto em sequência e com concorrência no emulador (S-159); falha parcial no meio do lote só por injeção de teste.
- Teste de concorrência de `leaveGroup` recria um app Firebase secundário por rodada sem limpar.
- Riscos aceitos de regras (ADR-0016/0025).
- Grupos novos nascem sem categorias; grupos legados mantêm as 6 padrão com cadeado.
- Portas 4400/4500/9150 do hub de emuladores ainda literais em `scripts/dev-local.mjs`.

## Ambiente
Node 22, pnpm 11 (use `CI=true`), JDK 21. Remoto `origin` em arlandantas/verbus-shopping-list.
