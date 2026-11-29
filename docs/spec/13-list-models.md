# 13 — Modelos de lista sugerida (Essencial, Completo, Churrasco)

> Substitui o modelo único "família brasileira" de S-111. Dados (categorias e itens) em `14-list-models-data.md`.
> Decisão da lista-mestre com marca `essencial`: ADR-0033. Tela de sugestão: `12-onboarding.md`.
> Histórias: S-131 (dados), S-132 (categorias sugeridas), S-133 (escolha do modelo na tela).

## Objetivo
Quem cria um grupo (ou entra em grupo vazio) escolhe um ponto de partida na tela `/sugestao`:
- **Essencial** — cesta básica (51 itens). Escolhido por padrão ao abrir a tela.
- **Completo** — compra do mês de uma família (175 itens); contém todo o Essencial.
- **Churrasco** — lista de ocasião (34 itens, ~10 pessoas); serve também de exemplo de que a lista não precisa ser de mercado do mês.

## Modelo de dados (domínio, sem Firestore)
- Uma **lista-mestre** com 17 categorias; cada item tem `essencial: true` ou não tem a marca.
  - Essencial = só itens marcados (categorias que ficam sem itens somem).
  - Completo = todos os itens da lista-mestre.
- **Churrasco** é uma lista separada, no mesmo formato de modelo; quando o item coincide com um da lista-mestre, usa o mesmo nome (mesmo `nameKey`).
- Categoria pode ter `startUnchecked: true`: seus itens aparecem **desmarcados** ao abrir o modelo. Vale para **Bebê** e **Pet**, no Essencial e no Completo.
- Os três modelos expõem a mesma forma (`ListModel`: id, nome, categorias com itens), então `addSuggestedItems` e a tela não precisam saber de onde o modelo veio.
- Nenhum nome repetido dentro de um modelo (comparação por `nameKey`); nome de categoria ≤40 e de item ≤80 caracteres (limites das regras).

## Ordem das categorias (rota de compra)
Ordem da lista-mestre: Grãos e massas, Temperos e molhos, Enlatados e conservas, Café da manhã e biscoitos, Doces, Bebidas, Limpeza, Papel, Higiene pessoal, Bebê, Pet, Utilidades, Padaria, Hortifrúti, Açougue e peixaria, Frios e laticínios, Congelados.

Racional:
- Não achamos um padrão único de layout nos supermercados brasileiros. O que se repete: perecíveis (padaria, açougue, frios) costumam ficar nas paredes do fundo; o hortifrúti varia (entrada ou fundo).
- Por isso a regra é prática, não de fonte: **secos, pesados e não perecíveis primeiro** (vão no fundo do carrinho), **perecíveis, frágeis e gelados por último** (ficam por cima e esquentam menos).
- A ordem é só o ponto de partida: o usuário já pode reordenar, renomear, criar e excluir categorias (spec 60).
- Churrasco segue a mesma lógica: Carvão e descartáveis, Bebidas, Pães e acompanhamentos, Vinagrete e salada, Carnes.

## Comportamento ao adicionar
- Só entram itens marcados. Categorias sem nenhum item marcado **não são criadas** (ex.: Bebê desmarcada não vira categoria vazia).
- Categoria do modelo com o mesmo `nameKey` de uma já existente no grupo é **reaproveitada**; as que faltam são criadas na ordem do modelo, depois das existentes (comportamento atual de `addSuggestedItems`/`addCategories`).
- Itens entram na lista de hoje com quantidade 1 e unidade `un`, pelo fluxo de "adicionar vários" (S-093).
- Tudo continua editável depois: categorias e itens se adicionam, renomeiam e removem como qualquer outro.

## Categorias sugeridas na tela Categorias
- As sugestões de um toque (S-092, ADR-0024) passam a ser as **17 categorias da lista-mestre**, na ordem acima, sem as que o grupo já tem (por `nameKey`).
- `DEFAULT_CATEGORIES` (6 nomes: Mercearia, Hortifrúti, Carnes, Laticínios, Limpeza, Higiene pessoal) deixa de ser fonte de sugestões e fica só como **legado**: ids fixos com cadeado de grupos antigos (ADR-0014) e semente local de teste (`scripts/seed/`). Não se cria mais nada novo a partir dela.
- Grupos legados que têm "Mercearia"/"Carnes"/"Laticínios" continuam com elas; Hortifrúti, Limpeza e Higiene pessoal coincidem por nome e são reaproveitadas.

## Tela de sugestão (resumo; detalhe em spec 12 e S-133)
- No topo, escolha do modelo (três opções, uma ativa; Essencial ativo ao abrir), com nome e contagem de itens.
- Trocar de modelo **recomeça a seleção** com os padrões do novo modelo (tudo marcado, exceto Bebê e Pet).
- Bebê e Pet sempre aparecem nos modelos que as têm, com contador "0 de N" até o usuário marcar.
- Botões **Começar vazia** e **Adicionar N itens** como hoje; a tela segue sendo vista uma vez por usuário e grupo.

## Critérios de aceite
1. Essencial tem exatamente os 51 itens marcados da spec 14, em 13 categorias, na ordem da tabela.
2. Completo tem os 175 itens, em 17 categorias, e contém todos os itens do Essencial na mesma categoria.
3. Churrasco tem os 34 itens em 5 categorias; nomes em comum com a lista-mestre têm o mesmo `nameKey`.
4. Nenhum modelo tem nome de item ou categoria repetido; limites de 40/80 caracteres respeitados.
5. Ao abrir um modelo, itens de Bebê e Pet começam desmarcados e os demais marcados; o contador do botão reflete isso.
6. Adicionar com Bebê e Pet desmarcadas não cria essas categorias.
7. A tela Categorias de um grupo novo sugere as 17 categorias da lista-mestre na ordem da rota.

## Fora do escopo
- **Ordem por mercado** ("ordem do meu mercado"): cada mercado com sua ordem de categorias. Ideia registrada no backlog (S-134), só para discussão futura.
- Abrir os modelos depois do primeiro acesso (ex.: pela tela do Grupo) e combinar modelos.
- Quantidades por item (ex.: 2 kg de arroz); tudo entra com 1 `un`.
- Modelos para outros perfis (república, casal).
