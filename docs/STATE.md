# Estado atual

**Fase:** V0 publicada em https://nossocarrinho.web.app (Firebase Hosting + regras) e em uso diário pelo autor, que validou login e todas as funcionalidades atuais (2026-11-28). Todos os épicos (E-UX, E-UX2, E-SEC, E-M6, E-LISTS, E-ONB) estão `done`.
**Verificação (2026-11-01):** lint, typecheck, 430 unit, rules 453, data 62, E2E 107/107, `pnpm check:bundle` verde. Não reexecutada depois das histórias S-102..S-119 (a última rodada de `pnpm ci:local` foi verde no deploy de 2026-11-02).

## Como testar
`pnpm dev:local` (reinicie se já estiver rodando) + roteiro em `docs/manual-test.md`. Contas Ana, Beto, Carla no login (só emulador).

## Publicação
Deploy manual: `pnpm deploy` (hosting) e `pnpm exec firebase deploy --project prod --only firestore:rules`. Sem workflows no GitHub: `pnpm ci:local` é o CI (ADR-0031).

## Próximo passo
Nada em andamento. O autor vai trazer feedbacks e melhorias; a ordem do que vem a seguir será definida com ele a partir deles.
Feedback de 2026-11-28 virou S-121..S-130; S-121, S-123 e S-124 concluídas (commits locais, ainda não publicadas; `pnpm ci:local` pendente antes do deploy); S-120 já decidida (arquivar ao sair o último; S-130 dono remove membro); push (S-129) em standby (landing, hierarquia da lista, campo de item, finalizar compra, preços por grupo, seletor de grupos); próximas: S-125, depois S-127 → S-126, S-128, S-122.
Modelos de lista sugerida (spec 13/14, ADR-0033): S-131 dados (Essencial/Completo da lista-mestre + Churrasco) → S-132 categorias sugeridas da lista-mestre e S-133 seletor de modelo na `/sugestao`. S-134 (ordem por mercado) é só ideia, `blocked` até discussão com o autor. ADR 0032 fica reservada a S-120.
Fila já existente no backlog (`todo`):
- S-120 sair/apagar grupo (exige ADR e regras) · S-106 item apagado fora do histórico (regras; decidir marcar x apagar linhas).
- Pós-MVP, cada uma exige ADR: S-096 progresso, S-097 etiquetas, S-099 i18n pt/en/es, S-113 analytics, S-114 boas-vindas versionadas, E-MCP.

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
