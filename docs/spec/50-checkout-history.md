# 50 — Fechamento da compra e histórico

> Modelo: compras e linhas (ADR-0012); edição de linhas passadas (ADR-0021); ciclo = mês civil local, retorno automático dos recorrentes removido (ADR-0030, emenda 0013). Histórias S-039…S-049, E-UX S-063, S-065…S-068.

## Fechamento
1. Usuário toca em "Finalizar" (botão rótulo "Finalizar compra", na barra de resumo no topo da Lista; desabilitado sem itens no carrinho, S-163).
2. Itens comprados são arquivados no histórico do mês. Itens não comprados permanecem pendentes.
3. Itens da Despensa não voltam sozinhos: o usuário os marca como "falta" (ADR-0030).
4. Pergunta opcional, só com a função de preços ligada (ADR-0034): em qual mercado foi feita (lista dos já usados); registra a data (ver `60-`).

## Histórico
- Listas anteriores por mês, com opção de readicionar um item à lista atual.
- Soma do gasto do mês por categoria, com base nos preços informados.
- **Agrupar** (botão segmentado no mês): "Por categoria" (padrão atual) ou "Por compra". Por compra: um cartão por compra finalizada, do mais recente ao mais antigo, com data (ex.: "sáb, 14 de nov"), mercado (ou "Mercado não informado"), total da compra e os itens com quantidade e valor pago naquele dia. A escolha é lembrada no aparelho.
- **Editar item comprado** (ADR-0021, depois do redesign): na visão por compra, editar abre um sheet com quantidade, unidade e valor (R$); o nome fica somente leitura. Total da compra e somas por categoria se atualizam. Não há apagar linha.

## Tela
- Histórico (aba): meses; mês com as duas visões.

## Histórico desligável por grupo (ADR-0040, S-169..S-172)
- Chave `historyEnabled` no grupo (ausente = ligado). Switch "Registrar histórico de compras" só na tela do Grupo; qualquer membro alterna. Criar grupo não pergunta.
- Desligar com itens no carrinho é bloqueado: "Finalize a compra atual antes de desligar o histórico".
- Desligado: sem Finalizar (barra de resumo some, `/finalizar` volta à Lista), sem aba Histórico (`/historico*` volta à Lista), sem aviso do primeiro check (S-164). Marcar um item o conclui (ver `40-`): nada vai para `purchases`/`purchaseLines`/`cycles`; só a entrada do catálogo é atualizada, para a Despensa (ver `30-`).
- Dados antigos ficam no Firestore; religar mostra o histórico e Finalizar de novo.

## Dados
- `purchases`, `purchaseLines` e `cycles` em `70-data-model.md` (ADR-0012/0013/0021).
