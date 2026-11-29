# 0036 — Lista em `/lista`; `/` é a landing (logada no navegador, Lista no app instalado)

**Status:** aceito · **Data:** 2026-11-29 · **Autor:** arquiteto (decisão de rota: usuário, S-122)

## Contexto
Hoje a Lista mora em `/` e a landing só aparece para quem não entrou. O autor quer a landing em `/` também para quem está logado no navegador, e a Lista como home do app instalado. Os PWAs já instalados abrem em `start_url: /`, e o iOS não relê o manifest depois de instalado.

## Decisão
1. **Rota:** a Lista passa a `/lista` (constante única `LIST_PATH` em `src/app/paths.ts`). A aba **Lista** aponta para ela (`also`: `/finalizar`, `/item`).
2. **Navegações internas** que iam para `/` passam a `LIST_PATH`: após login (`AfterLogin` sem `returnTo`), "Ir para a lista" do Grupo, convite aceito, fim da Sugestão (e Sugestão pulada), Finalizar (voltar, concluir, vazio), Despensa desligada, `/mercado`, `/item/:id` e o curinga `*` com grupo pronto. Sem grupo, `/lista` cai em `/grupo` como hoje.
3. **`/` logado:** `isStandalone(window)` (já em `src/pwa/installHint.ts`: `navigator.standalone` ou `display-mode: standalone`) → `<Navigate to={LIST_PATH} replace>`. No navegador → `LandingScreen` em modo logado: nome (e foto, se houver) no topo no lugar de "Entrar", saudação "Olá, {primeiro nome}", CTA único **Abrir minha lista** (→ `/lista`) no herói e no fim; sem "Criar conta" nem "Recebi um convite"; sem abas. Visitante: landing como hoje.
4. **Visitante em `/lista`:** cai em `/entrar` (curinga do estado deslogado), como as outras rotas protegidas; após o login o fallback já é `/lista`.
5. **Manifest:** `start_url: ${base}lista`; `id` e `scope` continuam `base` (mudar o `id` criaria outro app no Android). `navigateFallback` do SW e as reescritas do Hosting/`404.html` já servem `/lista`.
6. **Instalados antigos:** a regra 3 é a rede de segurança permanente: abrir em `/` no modo standalone leva à Lista, então o iOS (manifest congelado) e o Android antes de atualizar o WebAPK seguem caindo na Lista. Não remover.
7. **SW antigo** (`registerType: 'prompt'`): até o usuário aceitar a atualização, o bundle antigo atende `/lista` pelo curinga e redireciona para `/` (Lista antiga). Sem quebra; nada a migrar.
8. **Base path:** rotas são relativas ao `basename` do router (`BASE_URL`); manifest usa `${base}lista`. Com `VITE_BASE=/sub/`: `start_url` `/sub/lista`.

## Alternativas consideradas
- Landing logada em rota própria (`/inicio`) e Lista em `/`: rejeitada pelo autor.
- Detectar standalone só pelo `start_url` (`/lista?source=pwa`): falha nos instalados antigos e no iOS.
- Redirecionar `/` → `/lista` também no navegador para logados: contraria o pedido.

## Consequências
- Favoritos/links para `/` no navegador mostram a landing logada: um toque a mais até a Lista (aceito).
- Testes E2E que esperam a Lista em `/` mudam para `/lista` (troca mecânica). Playwright não emula `display-mode`: o modo standalone é simulado com `addInitScript` (`navigator.standalone = true` ou `matchMedia` falso).
- Specs 05 e 12 citam `/lista`; ADR-0019 segue válida (só muda o caminho da aba).
