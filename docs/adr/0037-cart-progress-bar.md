# 0037 — Barra de progresso do carrinho na Lista

**Status:** aceito · **Data:** 2026-11-29 · **Autor:** arquiteto (decisões de escopo do autor em S-096)

## Contexto
O autor quer ver, no mercado, quanto da lista já está no carrinho (S-096). Decidiu: conta itens (não valores, independe de preços ligados, ADR-0034), fica no topo da Lista e some com a lista vazia.

## Decisão
- **Medida:** `inCart` = itens com `status == 'bought'`; `total` = todos os itens da lista do grupo ativo (inclusive os ocultos no carrinho, S-125). Quantidade e unidade não pesam: 1 item = 1. Função pura `cartProgress(items)` em `src/domain/` → `{ inCart, total }`.
- **Onde:** primeira coisa do conteúdo da Lista, logo abaixo da barra superior, **fixa ao rolar** (`position: sticky`), para seguir visível no modo mercado. Altura baixa (texto + barra de 4–8 px), largura total com as margens laterais da S-103.
- **Visível:** só com `total > 0`. Com `inCart == total` mostra o texto de completo ("Tudo no carrinho") e a barra cheia.
- **Texto (pt-BR, em `src/strings/progress.ts`):** "{inCart} de {total} no carrinho".
- **Acessibilidade:** `role="progressbar"`, `aria-valuemin=0`, `aria-valuemax={total}`, `aria-valuenow={inCart}`, `aria-label` "Itens no carrinho", `aria-valuetext` igual ao texto visível. Sem animação além de uma transição curta de largura (respeita `prefers-reduced-motion`).
- **Cores:** só tokens M3 (`primary` sobre `surface-container-highest`); passa na guarda de paleta.
- Sem mudança de dados nem de regras; tempo real e offline vêm da assinatura de itens já existente.

## Alternativas consideradas
- Progresso por valor (R$): depende de preços ligados e de todos terem valor; rejeitado pelo autor.
- Somar quantidades: mistura kg com unidades; não faz sentido.
- Barra rolando junto com a lista: some justamente quando a lista é longa (no mercado).
- Mostrar com lista vazia ("0 de 0"): ruído; o estado vazio já tem sua tela (spec 12).

## Consequências
- Uma história só (S-096), sem regras; teste unitário de `cartProgress` e de componente para ARIA/oculto.
- Se a barra fixa colidir com o seletor de grupos (S-128) ou com o scroll, rever só a fixação (reversível).
- O texto entra na tradução en/es (ADR-0039).
