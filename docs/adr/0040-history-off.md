# 0040 — Histórico de compras desligável por grupo (emenda 0012, 0034)

**Status:** aceito · **Data:** 2026-11-29 · **Autor:** usuário (decisões), arquiteto (registro)

## Contexto
Há grupos que só querem uma lista de afazeres de mercado, sem Finalizar nem histórico (S-167). Como Despensa (ADR-0028) e preços (ADR-0034), vira chave por grupo. O autor decidiu: marcar conclui na hora, Desfazer por snackbar, aba Histórico oculta, preços desabilitados, "Finalizar" some.

## Decisão
- **Campo:** `families/{id}.historyEnabled` (boolean opcional). **Ausente = ligado**, sem migração; conversor expõe sempre boolean (`!== false`). O formulário de criar grupo pergunta (decisão do autor, 2026-11-29; ver S-173); `createFamily` grava `historyEnabled` só quando for `false` (ligado = ausente). Só a tela do Grupo alterna (qualquer membro, otimista, sem await).
- **Concluir (histórico desligado):** tocar no checkbox de qualquer linha (pendente ou `bought` remanescente) chama `concludeItem`: um lote sem await com `delete` do item + `set` merge da entrada `catalog/{nameKey}` (`name`, `nameKey`, `quantity`, `unit`, `categoryId`, `lastUsedAt`; **sem** `recurring`, que fica como está). Esse é o mínimo da Despensa: o estado falta/tenho é derivado de catálogo + lista (ADR-0010), então o item volta a "Tenho em casa" (se recorrente) ou a "Outros itens já usados". Nada em `purchases`, `purchaseLines`, `cycles`; sem preço, mercado, `markedBy`.
- **Desfazer:** snackbar "Concluído" + "Desfazer" (estilo atual). `restoreItem` recria o item **com o mesmo id**, `status: 'pending'`, `priceCents`/`markedBy`/`markedAt` nulos, `createdBy` = quem desfaz, `createdAt` novo, demais campos (nome, quantidade, unidade, observação, categoria, recorrente, `tag`) da cópia em memória. Valor anotado antes se perde (já está oculto, ver abaixo). Catálogo não é revertido (só `lastUsedAt`).
- **Desligar com itens no carrinho:** bloqueado na UI: se a lista local tem algum `bought`, o switch não grava e mostra "Finalize a compra atual antes de desligar o histórico". Religar não tem restrição. Corrida (outro aparelho marca offline) deixa `bought` remanescentes: aparecem marcados e o próximo toque os conclui; nenhum aparelho conclui sozinho.
- **Preços:** efetivo = `pricesEnabled && historyEnabled`. Com histórico desligado, o switch de preços aparece desligado e desabilitado com texto explicativo; `pricesEnabled` gravado não muda (religar o histórico restaura a escolha anterior). Valor some da linha e do "Editar item" como em ADR-0034.
- **Telas:** aba Histórico some; `/historico` e `/historico/:cycle` redirecionam a `/lista`; `/finalizar` também. A barra de resumo (S-163) some inteira (contador seria sempre 0), e o aviso do primeiro check (S-164) não aparece. Dados antigos ficam; religar mostra tudo de novo.
- **Regras:** `validFamilyCreate` aceita a chave opcional `historyEnabled` (bool). Novo `validHistoryToggle`: membro, só `historyEnabled` muda, bool. Sem mudança em `items`/`catalog`: excluir item e merge do catálogo já são permitidos. Checkout **não é negado** com histórico desligado (gate só na UI, mesmo motivo da 0034).

## Alternativas consideradas
- Marcar como `bought` e excluir ao fechar o snackbar: se o app fecha antes, fica preso no carrinho sem Finalizar. Descartado.
- Concluir via checkout sem preço (linhas em `purchaseLines`): grava histórico que o grupo pediu para não ter. Descartado.
- Negar desligar com itens marcados nas regras: exige consulta à coleção, impossível em regras. UI basta.
- Concluir sozinho os `bought` remanescentes ao abrir: aparelho com snapshot velho apagaria marcações feitas após religar. Descartado.

## Consequências
- Grupos legados seguem iguais sem backfill; último escrito vence entre aparelhos.
- Cliente antigo num grupo desligado ainda vê Finalizar e grava histórico; aceitável (dado oculto).
- Desfazer muda a ordem do item (novo `createdAt`) e o "criado por".
