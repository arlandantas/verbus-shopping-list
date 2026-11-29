# Estado atual

**Fase:** V0 publicada em https://nossocarrinho.web.app (Firebase Hosting + regras) e em uso diário pelo autor, que validou login e todas as funcionalidades atuais (2026-11-28). Todos os épicos (E-UX, E-UX2, E-SEC, E-M6, E-LISTS, E-ONB) estão `done`.
**Verificação (2026-11-01):** lint, typecheck, 430 unit, rules 453, data 62, E2E 107/107, `pnpm check:bundle` verde. Não reexecutada depois das histórias S-102..S-119 (a última rodada de `pnpm ci:local` foi verde no deploy de 2026-11-02).

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031).

## Próximo passo
Rodada V0.2 em andamento (roadmap em `docs/roadmap.md`). **Onda 1 concluída e validada** (commits locais, não publicados): S-131..S-133 (modelos Essencial/Completo/Churrasco), S-125 (chip ocultar no carrinho), S-128 (chip de grupos), S-135 (rodapé da sugestão). `pnpm ci:local` após a onda: tudo verde exceto 1 E2E (S-124 vs S-125), já corrigido e rodado isolado; suíte completa a reexecutar no fim da onda 2. Validação visual local: sugestão, chip, categorias (17 chips) ok; chip do seletor de grupos só por teste.
**Onda 2 (regras, revisão adversarial):** S-120 (ADR 0032) → S-130 → S-127 → S-126 → S-106 (totais mantêm valor original). **Onda 3:** S-122 (landing em `/`, lista em `/lista`). **Onda 4 (ADR antes):** S-096, S-097, S-099 (decisões nas histórias). Standby: S-129, S-113, S-114, E-MCP, S-134.
Regras de trabalho do autor: publicar (hosting e regras) só sob comando dele; validar no browser local antes do teste dele; E2E só no fim de cada onda.

## Decisões do autor
- Ícone atual (carrinho branco sobre verde, `scripts/gen-icons.mjs`) é suficiente para a v1.
- Login Google em produção funciona (a CSP não bloqueou).
- Pendente do autor: teste em iPhone real (aviso de instalação, S-080); rever App Check e proteção contra enumeração de e-mail.

## Dívidas conhecidas
- `Overlay` sem `onClosed`: `signOut` (FamilyScreen) e `GroupSwitcher` usam fallback de 500 ms.
- Sair/remover de grupo não existe: ledger `groupIds` é append-only (ADR-0024); ver S-120.
- Guarda de paleta cobre só algumas famílias de cor; conferência visual (Despensa agrupada, 'Colar lista', aviso iOS, telas largas) só por E2E.
- Sessão antiga restaurada após reset dos emuladores deixa o app em "Carregando…" até limpar o storage do site.
- `parseQuantity` mora em `components/ItemForm.tsx`: mover para `src/domain`.
- Portas fixas em ~15 arquivos de teste: centralizar em env.
- Riscos aceitos de regras (ADR-0016/0025).
- Grupos novos nascem sem categorias; grupos legados mantêm as 6 padrão com cadeado.
- S-119 não tem arquivo em `backlog/stories/` (só a linha no índice).

## Ambiente
Node 22, pnpm 11 (use `CI=true`), JDK 21. Remoto `origin` em arlandantas/verbus-shopping-list.
