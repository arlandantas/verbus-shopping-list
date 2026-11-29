# 0038 — Etiqueta opcional por item: Urgente, Essencial, Desejo (emenda 0008)

**Status:** aceito · **Data:** 2026-11-29 · **Autor:** arquiteto (decisões de escopo do autor em S-097)

## Contexto
O autor quer marcar itens como Urgente, Essencial ou Desejo (S-097): conjunto fixo, no máximo uma por item, opcional, chip na linha e edição no sheet "Editar item". Itens já gravados não têm o campo e as regras de `items` usam chaves exatas (ADR-0008).

## Decisão
- **Campo:** `items.tag`, chave **opcional**; valor `'urgent' | 'essential' | 'wish'` ou `null`. Ausente ≡ `null` (sem etiqueta). Ids em inglês; rótulos pt-BR na UI ("Urgente", "Essencial", "Desejo") em `src/strings/tags.ts`.
- **Constante:** `ITEM_TAGS` em `src/domain/tags.ts`, igual à lista das regras (teste de regras cobre cada valor, como `UNITS`).
- **Regras (`validItemShape`):** `tag` entra em `hasOnly`, **não** em `hasAll`; se presente, `tag == null || tag in [...]`. Vale em create e update; qualquer membro altera. Item legado sem `tag` continua criável/editável. Qualquer outro valor (string livre, lista, número, maiúsculas) é negado. **Revisão adversarial obrigatória** (ADR-0023).
- **Dados:** o conversor lê ausente como `null`; `setItemTag(familyId, id, tag)` grava só `tag` (`updateDoc` parcial, offline, otimista). Criar item não grava `tag` (adicionar, colar lista, sugestões e Despensa seguem iguais). Limpar grava `null`.
- **Não se propaga:** catálogo/autocompletar, Despensa, `purchaseLines` e histórico não levam a etiqueta (é do momento, não do produto). Finalizar compra arquiva o item sem ela.
- **UI:** chip pequeno na linha do item, depois do nome (só com etiqueta; cor por etiqueta só com tokens M3; texto sempre visível, não só cor). No sheet "Editar item", grupo de chips de escolha única: "Sem etiqueta" + as três; salva com o resto do sheet.
- **Sem filtro nem ordenação** por etiqueta por ora (padrão das decisões); a ordem da lista não muda.
- "Essencial" aqui não tem relação com a marca `essencial` da lista-mestre (ADR-0033).

## Alternativas consideradas
- Chave obrigatória com migração dos itens antigos: exige script em produção e quebra clientes antigos em cache; rejeitado.
- Várias etiquetas (lista): o autor decidiu uma só.
- Etiquetas livres por grupo: mais regras e CRUD; o autor fixou o conjunto.
- Remover o campo com `deleteField()` para limpar: duas formas de "vazio"; `null` é explícito.

## Consequências
- Publicar as regras antes do hosting; cliente antigo (sem o campo) segue funcionando, pois só faz updates parciais.
- Histórias: S-146 regras → S-147 domínio/dados → S-148 UI (guarda-chuva S-097).
- Filtro/ordenação, se vierem, pedem nova ADR (índice e ordem da lista).
