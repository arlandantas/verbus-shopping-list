# 0035 — Item apagado some do histórico: `removed` em `purchaseLines` (emenda 0012, 0021)

**Status:** aceito · **Data:** 2026-11-29 · **Autor:** usuário (decisão) + construtor (detalhes)

## Contexto
S-106: ao apagar um item da lista, ele não deve aparecer nos históricos. O histórico lê `purchaseLines`, cópias imutáveis feitas no fechamento (id da linha = id do item arquivado, que já não existe em `items`).

## Decisão (autor)
- Linhas não são apagadas: ganham `removed: true`. Regras: membro; update com `affectedKeys().hasOnly(['removed'])` e `removed == true` (só liga, nunca desliga; sem misturar com edição). `create` segue sem `removed` (chaves exatas); `delete` segue negado.
- Totais **mantêm o valor original**: linha `removed` some das listas, mas total do mês, da compra e por categoria não mudam.

## Detalhes escolhidos (revisados)
- **Apagar item só oculta a linha de mesmo id** (`deleteItem(familyId, id, lineIds?)`: um `writeBatch` sem `await`, delete do item + `{removed: true}` nas linhas dadas). O checkout cria a linha e apaga o item no mesmo batch, então um item ainda em `items` quase nunca tem linha; compras anteriores de mesmo nome nunca são tocadas. A UI atual passa lista vazia.
- O pedido "apagado fora do histórico" precisa de ação por linha no Histórico; aguarda decisão do autor. Regras e leitura (`removed` some das listas) já a suportam.
- Histórico por compra: compra com todas as linhas `removed` continua como cartão (data, mercado, total) com nota; `itemCount` do cartão conta só visíveis.
- S-067: linha oculta não é editável pela UI; `updatePurchaseLine` recalcula `totalCents` com todas as irmãs.

## Alternativas consideradas
- Apagar as linhas: quebra imutabilidade e muda totais.
- Excluir `removed` dos totais: contradiz a decisão do autor.
- Ligar por `nameKey`: ocultaria compras genuínas anteriores (leite comprado, novo leite apagado); descartado na revisão.

## Consequências
- Sozinho, apagar item da lista não muda o histórico; o efeito real virá da ação por linha.
