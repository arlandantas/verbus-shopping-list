# Estado atual

**Fase:** V0 publicada em https://nossocarrinho.web.app (Firebase Hosting + regras) e em uso diário pelo autor, que validou login e todas as funcionalidades atuais (2026-11-28). Todos os épicos (E-UX, E-UX2, E-SEC, E-M6, E-LISTS, E-ONB) estão `done`.
**Verificação (2026-11-01):** lint, typecheck, 430 unit, rules 453, data 62, E2E 107/107, `pnpm check:bundle` verde. Não reexecutada depois das histórias S-102..S-119 (a última rodada de `pnpm ci:local` foi verde no deploy de 2026-11-02).

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031).

## Próximo passo
Rodada V0.2 (2026-11-28/29) concluída em commits locais, **não publicada**. Ondas 1-3: modelos de lista, sair do grupo, dono remove membro, preços por grupo, finalizar compra, base `removed` do histórico, lista em `/lista` e landing logada. Onda 4: barra de progresso S-096; etiquetas Urgente/Essencial/Desejo S-097 (S-146..S-148, ADR-0038); i18n pt-BR/en/es S-099 (S-149..S-154, ADR-0039; seletor 'Idioma' na tela Grupo; datas seguem o idioma, moeda/números em pt-BR). `pnpm ci:local` verde (E2E 137/137); validado no browser local (375 px, en/es).
**Aguardando o autor:** deploy (hosting + `firestore.rules`, só sob comando dele; regras novas: S-136, S-130, S-139, S-106, S-146, S-149); S-143 (remover linha no Histórico, bloqueada); revisar textos pt-BR novos e os dicionários en/es (comentário 'Revisão do autor pendente'); padrão do switch de preços no novo grupo (ADR-0034: ligado); qualquer membro liga/desliga preços e as regras não bloqueiam preço com a função desligada; sair do grupo exige conexão; idioma não suportado cai em pt-BR.
Standby: S-129, S-113, S-114, E-MCP, S-134. Próximo candidato: S-143 (após decisão do autor).
Regras do autor: publicar só sob comando dele; validar no browser local antes do teste dele; E2E só no fim de cada onda.

## Decisões do autor
- Ícone atual (carrinho branco sobre verde, `scripts/gen-icons.mjs`) é suficiente para a v1.
- Login Google em produção funciona (a CSP não bloqueou).
- Pendente do autor: teste em iPhone real (aviso de instalação, S-080); rever App Check e proteção contra enumeração de e-mail.

## Dívidas conhecidas
- `Overlay` sem `onClosed`: `signOut` (FamilyScreen) e `GroupSwitcher` usam fallback de 500 ms.
- `LandingScreen` aceita `photoURL`, mas nada o entrega (AuthUser sem foto): código sem uso (S-145).
- `pt-BR.ts` está em 300 linhas: strings novas em módulos próprios (`src/strings/*.ts`).
- Etiqueta: TagPicker sem navegação por setas; legend com style inline; `strings.market.counter` duplica `progress.text`; E2E de idioma não prova a gravação em `users.locale` (cache mascara).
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
