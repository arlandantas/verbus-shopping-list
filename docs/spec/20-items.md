# 20 — Lista atual e itens

> Lista única (Home + Modo mercado, ADR-0019); edição em bottom sheet com renomear (ADR-0020); valor independente do carrinho (ADR-0022). Visual e navegação: `05-ui-shell.md`.

## Adicionar itens (durante o mês)
1. A aba Lista mostra os itens do mês atual, com o campo de adicionar fixo na parte inferior (acima das abas), ao alcance do polegar. As sugestões abrem para cima.
2. Usuário digita o nome (ex.: feijão) e confirma. O item entra na lista imediatamente.
3. Texto livre inteligente: ao digitar "3 kg feijão", o app separa quantidade, unidade e nome.
4. Autocompletar com itens de listas anteriores, trazendo a última unidade, quantidade (e categoria, ver `60-`) usadas.

## Colar uma lista (ADR-0027)
1. Colar no campo de adicionar um texto com várias linhas (ou uma linha com `;`/vírgulas, ex.: "arroz, feijão, leite") abre o sheet "Colar lista" em vez de preencher o campo.
2. O app limpa marcadores (`-`, `•`, `1.`, `[ ]`...), linhas vazias e repetidos, e lê cada linha como o texto livre (quantidade e unidade) e pelo catálogo (categoria, recorrente).
3. Cada linha tem checkbox; o que já está pendente na lista vem desmarcado com "Já está na lista". Máximo 100 itens por colagem.
4. "Adicionar (N)" grava tudo de uma vez no grupo ativo, inclusive offline; "Cancelar" não grava nada.

## Progresso do carrinho (ADR-0037)
- No topo da Lista, fixa ao rolar: "N de M no carrinho" + barra; conta itens (1 por item, ocultos no carrinho inclusos), independe de preços.
- Some com a lista vazia; com tudo marcado: "Tudo no carrinho". `role="progressbar"` com valores e texto acessíveis.

## Linha do item
- Checkbox à esquerda; tocar na linha marca/desmarca "no carrinho" (ver `40-market-mode.md`).
- Nome, chip da etiqueta (se houver, ADR-0038), quantidade + unidade, observação, valor (se houver, em qualquer status) e "quem marcou" (itens no carrinho ficam riscados; o chip não).
- Botão editar à direita abre o sheet "Editar item".

## Etiqueta (ADR-0038)
- Conjunto fixo: Urgente, Essencial, Desejo; no máximo uma por item, opcional. Itens antigos ficam sem etiqueta.
- Só exibe: não filtra nem ordena a lista. Não vai para Despensa, autocompletar nem Histórico; adicionar/colar cria sem etiqueta.

## Editar item (bottom sheet)
1. Título "Editar item". Campos: nome (editável), quantidade, unidade, categoria, etiqueta (escolha única: Sem etiqueta, Urgente, Essencial, Desejo), observação, recorrente mensal (só com a recorrência ligada no grupo, ADR-0028), "Já coloquei no carrinho", valor (R$).
2. Ações: Apagar (pede confirmação), Cancelar e Salvar. Fechar sem salvar não grava nada.
3. Renomear vale só para este item; a Despensa e o autocompletar passam a usar o nome novo. Compras passadas mantêm o nome antigo.
4. Valor e carrinho são independentes (ADR-0022): informar o valor não marca o item (dá para anotar o preço só para conferir); "Já coloquei no carrinho" muda só o status e não apaga o valor.

## Telas
- Lista (aba): itens, adicionar, marcar, editar, finalizar compra.
- Sheet "Editar item" (sem rota própria).

## Notas
- Só o nome é obrigatório; quantidade padrão 1.
- A lista agrupa itens por categoria (ver `60-categories-price.md`), a menos que o aparelho desligue "Agrupar por categoria" (lista plana, sem cabeçalhos). Ordem dentro de cada grupo: A–Z (padrão), ordem de adição ou por etiqueta (Urgente, Essencial, Desejo, sem etiqueta); marcados sempre ao fim. Preferências por aparelho (S-168).
