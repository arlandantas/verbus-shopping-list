# 0032 — Sair de um grupo; último membro arquiva (emenda 0024)

**Status:** aceito · **Data:** 2026-11-28 · **Autor:** usuário (decisões), arquiteto (regras)

## Contexto
S-120: o membro quer sair de um grupo. A ADR-0024 deixou `groupIds` append-only e `families.delete` negado; sem Cloud Functions não há exclusão em cascata das subcoleções. S-130 (dono remove membro) reusa o encolhimento do livro-razão.

## Decisão
- **Sair (`validLeave`, novo ramo de `families.update`):** chamador é membro; grupo não arquivado; `affectedKeys ⊆ {members, ownerId, archived}`; `after.members == before.members.removeAll([uid])` (só a si mesmo). Dono que sai com outros membros: `after.ownerId == after.members[0]` (o mais antigo; `members` é ordem de entrada). Não dono: `ownerId` igual.
- **Último membro arquiva:** `after.members.size() == 0` só vale com `archived == true`, e exige `!existsAfter(invites/{before.inviteCode})` (convite apagado no mesmo lote; `invites.delete` já aceita membro via `get`). Com membros restantes, `archived` não muda. Nada é apagado: subcoleções ficam órfãs e ilegíveis (`members == []`). Só aviso na UI, sem digitar o nome.
- **Arquivado é terminal:** `validJoin` passa a exigir `archived != true`; criar grupo continua sem aceitar `archived`.
- **Livro-razão (emenda 0024):** `validLedgerChange` aceita também remover **exatamente um** id `x` (ordem preservada, `groupIds` gravado) quando `uid` não está em `getAfter(families/x).members`. `familyId` legado pode ir de `x` a `null` na mesma condição (senão `validUser` travaria o perfil). Libera vaga das 10.
- **Lote do cliente:** `members` via `arrayRemove`; `users` perde o id no mesmo lote. A regra da família não confere o perfil (só prejudica quem sai); a **reconciliação** cobre falhas e S-130: ao abrir o app, cada id de `groupIds` ausente da consulta `array-contains` é removido (um por escrita).
- **Corrida:** dois saem juntos; o segundo vê `members == []` sem `archived` (ou `ownerId` desatualizado) e é negado; o cliente relê do servidor e tenta de novo (máx. 2), virando o último.
- **Conexão:** sair exige estar online (como criar grupo, ADR-0004); offline o botão fica desabilitado com aviso.
- Perfil `members/{uid}` do ex-membro fica (histórico mostra o nome). Quem sai volta por convite (entrar de novo é um *append* normal).

## Alternativas consideradas
- Apagar o grupo em lotes no cliente: muitas escritas, falha parcial deixa lixo legível; o autor escolheu arquivar.
- Impedir o dono de sair até haver sucessor: trava grupos; S-118 só precisa de um dono.
- Regra da família exigir o encolhimento do perfil no lote: mais um `getAfter`, sem ganho de segurança.

## Consequências
- Testes de 0024 que provam "nunca encolhe" mudam para "só encolhe sem ser membro".
- Dados de grupos arquivados ficam no Firestore (custo de armazenamento mínimo); limpeza futura exigiria Functions.
- `archived` entra no modelo de `families` (spec 70).
