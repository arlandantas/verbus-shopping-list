# 0034 — Preços e mercado opcionais por grupo (emenda 0015, 0022, 0012)

**Status:** aceito · **Data:** 2026-11-28 · **Autor:** usuário (decisões), arquiteto (registro)

## Contexto
Nem todo grupo quer anotar preços e mercado (S-127). Como a Despensa (ADR-0028), a função vira chave por grupo. O autor decidiu: grupos existentes ficam ligados, o formulário de criar grupo pergunta, preços já gravados seguem visíveis no histórico.

## Decisão
- **Campo:** `families/{id}.pricesEnabled` (boolean opcional). **Ausente = ligado**: grupos existentes não perdem nada, sem migração nem backfill. O conversor expõe sempre um boolean (`!== false`), igual a `recurringEnabled`.
- **Criar grupo:** switch "Registrar preços e mercado" com explicação curta, ao lado do da Despensa; padrão **ligado** (mesmo padrão da Despensa; desligar é um toque). `createFamily` grava o valor explícito.
- **Emenda (2026-11-30, S-173, decisão do autor):** o grupo novo nasce com **tudo ligado** (Despensa, histórico, preços, no bloco "Funções do grupo"). `createFamily` grava **só as chaves desligadas** (`recurringEnabled`/`historyEnabled`/`pricesEnabled: false`); ausente = ligado, como `historyEnabled` (ADR-0040). Com o histórico desligado, `pricesEnabled` grava a escolha guardada. Substitui "grava o valor explícito"; regras sem mudança.
- **Tela do Grupo:** mesmo switch, qualquer membro alterna, otimista (`updateDoc` sem await), como ADR-0028.
- **Desligado, sem entradas novas:** some o campo de valor no sheet "Editar item" e o valor na linha da lista; em Finalizar compra somem o campo Mercado e os valores (e o checkbox da S-126); o checkout grava `market: null`, `priceCents: null` nas linhas e `totalCents: null`, mesmo que algum item ainda tenha valor anotado de antes. No histórico, o sheet de editar linha mostra só quantidade e unidade.
- **Dados antigos:** nada é apagado. `items.priceCents` anotados ficam no documento (reaparecem ao religar). O histórico continua mostrando valores, totais e mercado já gravados (onde existirem), com a função ligada ou não.
- **Regras:** `validFamilyCreate` aceita a chave opcional `pricesEnabled`, que deve ser boolean. Novo `validPricesToggle`: membro, só `pricesEnabled` muda, boolean (não se mistura com `validRecurringToggle`). **Gravação de preço não é negada com a função desligada** (gate só na UI).

## Alternativas consideradas
- Negar `priceCents`/`market` nas regras quando desligado: exige `get()` da família em cada escrita de item e linha (custo e cota); escritas offline enfileiradas antes do desligar seriam rejeitadas e revertidas em silêncio (ADR-0004); não protege nada, pois só membros leem preços. É preferência de UX, não fronteira de segurança.
- Ausente = desligado: esconderia preços de grupos atuais, contra a decisão do autor.
- Copiar no checkout o valor já anotado com a função desligada: o histórico ganharia valores que o usuário não vê ao finalizar; descartado.
- Função genérica `validFeatureToggle` para as duas chaves: menos código, mas muda regra já testada; descartado.

## Consequências
- Grupos legados funcionam sem backfill; dois aparelhos convergem pelo último escrito.
- Um cliente antigo (sem a chave na UI) continua gravando preços; aceitável, o dado só fica oculto.
- Comparação de preços (V1, spec 60/90) só vale para grupos com a função ligada.
