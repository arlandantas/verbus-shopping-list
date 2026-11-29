# 0035 — Item apagado some do histórico: `removed` em `purchaseLines` (emenda 0012, 0021)

**Status:** aceito · **Data:** 2026-11-29 · **Autor:** usuário (decisão) + construtor (detalhes)

## Contexto
S-106: ao apagar um item da lista, ele não deve aparecer nos históricos. O histórico lê `purchaseLines`, cópias imutáveis feitas no fechamento (id da linha = id do item arquivado, que já não existe em `items`). Itens novos têm outro id; o elo com as linhas é `nameKey`.

## Decisão (autor)
- Linhas não são apagadas: ganham `removed: true`. Regras: membro; update com `affectedKeys().hasOnly(['removed'])` e `removed == true` (só liga, nunca desliga; sem misturar com edição). `create` segue sem `removed` (chaves exatas); `delete` segue negado.
- Totais **mantêm o valor original**: linha `removed` some das listas, mas total do mês, da compra e por categoria não mudam.

## Detalhes escolhidos
- Só apagar item **no carrinho** (`bought`) marca linhas: as do ciclo atual (mês do aparelho) com o mesmo `nameKey`. Pendente apagado nunca entrou no histórico e não toca nele.
- `deleteItem(familyId, item, lines)`: um `writeBatch` (sem `await`) com o `delete` do item + um update `{removed: true}` por linha em cache. Linhas vêm do `watchCycleLines` montado só no sheet "Editar item".
- Histórico por compra: compra com todas as linhas `removed` continua como cartão (data, mercado, total) sem itens, com nota; assim os cartões somam o total do mês. `itemCount` do cartão conta só visíveis.
- S-067: linha oculta não é editável pela UI; `updatePurchaseLine` recalcula `totalCents` com todas as irmãs, `removed` incluídas.
- Mês passado: só o ciclo atual é marcado; compras de meses anteriores permanecem.

## Alternativas consideradas
- Apagar as linhas: quebra imutabilidade e muda totais.
- Excluir `removed` dos totais: contradiz a decisão do autor.
- Chave por id: nunca casa (item arquivado é apagado no checkout).

## Consequências
- Sem cache das linhas (sheet recém-aberto), o item é apagado sem marcar; aceito.
- Dois itens de mesmo `nameKey` no ciclo: apagar um oculta as linhas dos dois nomes iguais.
