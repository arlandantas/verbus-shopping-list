# Estado atual

**Fase:** V0 publicada em https://nossocarrinho.web.app (Firebase Hosting + regras) e em uso diário pelo autor, que validou login e todas as funcionalidades atuais (2026-11-28). Todos os épicos (E-UX, E-UX2, E-SEC, E-M6, E-LISTS, E-ONB) estão `done`.
**Verificação (2026-11-01):** lint, typecheck, 430 unit, rules 453, data 62, E2E 107/107, `pnpm check:bundle` verde. Não reexecutada depois das histórias S-102..S-119 (a última rodada de `pnpm ci:local` foi verde no deploy de 2026-11-02).

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031).

## Próximo passo
Rodada V0.2 (2026-11-28/29) concluída em commits locais, **não publicada**. Ondas 1-3 prontas e validadas no browser local (375 px): modelos de lista S-131..S-133, S-125, S-128, S-135; sair do grupo S-120 (S-136..S-138, ADR-0032), dono remove membro S-130; preços por grupo S-127 (S-139..S-142, ADR-0034), finalizar compra S-126; base do histórico `removed` S-106 (ADR-0035); lista em `/lista` e landing logada S-122 (S-144, S-145, ADR-0036). `pnpm ci:local` verde (último ajuste: screen-margins usa `/lista`, rodado isolado).
**Aguardando o autor:** deploy (hosting + `firestore.rules`, só sob comando dele); S-143 (remover linha no Histórico, bloqueada); revisar textos pt-BR novos; padrão do switch de preços no novo grupo (ADR-0034: ligado); qualquer membro liga/desliga preços e as regras não bloqueiam preço com a função desligada (UI esconde); sair do grupo exige conexão.
**Onda 4 (ADR antes):** S-096, S-097, S-099 (decisões nas histórias). Standby: S-129, S-113, S-114, E-MCP, S-134.
Regras do autor: publicar só sob comando dele; validar no browser local antes do teste dele; E2E só no fim de cada onda.

## Decisões do autor
- Ícone atual (carrinho branco sobre verde, `scripts/gen-icons.mjs`) é suficiente para a v1.
- Login Google em produção funciona (a CSP não bloqueou).
- Pendente do autor: teste em iPhone real (aviso de instalação, S-080); rever App Check e proteção contra enumeração de e-mail.

## Dívidas conhecidas
- `Overlay` sem `onClosed`: `signOut` (FamilyScreen) e `GroupSwitcher` usam fallback de 500 ms.
- `LandingScreen` aceita `photoURL`, mas nada o entrega (AuthUser sem foto): código sem uso (S-145).
- `pt-BR.ts` está em 300 linhas: strings novas em módulos próprios (`src/strings/*.ts`).
- Retry de `leaveGroup` e corrida real entre dois que saem só testados em sequência/mock.
- Guarda de paleta cobre só algumas famílias de cor; conferência visual (Despensa agrupada, 'Colar lista', aviso iOS, telas largas) só por E2E.
- Sessão antiga restaurada após reset dos emuladores deixa o app em "Carregando…" até limpar o storage do site.
- `parseQuantity` mora em `components/ItemForm.tsx`: mover para `src/domain`.
- Portas fixas em ~15 arquivos de teste: centralizar em env.
- Riscos aceitos de regras (ADR-0016/0025).
- Grupos novos nascem sem categorias; grupos legados mantêm as 6 padrão com cadeado.
- S-119 não tem arquivo em `backlog/stories/` (só a linha no índice).

## Ambiente
Node 22, pnpm 11 (use `CI=true`), JDK 21. Remoto `origin` em arlandantas/verbus-shopping-list.
