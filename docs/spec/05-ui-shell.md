# 05 — Interface: design system e navegação

> Material 3 básico com tokens e componentes próprios (ADR-0018); abas inferiores e lista única (ADR-0019). Épico E-UX (S-051…S-068).

## Visual
1. Material 3: papéis de cor, tipografia, formas e elevação por tokens; tema claro e escuro conforme o sistema.
2. Ícones padrão no lugar de texto onde o significado é universal: voltar (`arrow_back`), fechar (`close`), editar (`edit`), apagar (`delete`), sair (`logout`), adicionar (`add`), compartilhar (`share`), informação (`info`), cadeado (`lock`), recolher/expandir (`expand_less`/`expand_more`). Todo ícone sem texto tem rótulo acessível em pt-BR.
3. Hierarquia: título da tela na barra superior; seções (categorias) com cabeçalho destacado; conteúdo secundário (quem marcou, observação) em texto menor e cor de variante.
4. Campos de valor sempre com prefixo "R$" e formatação pt-BR ("12,90"), teclado numérico.
5. Alvos de toque ≥48 px; contraste AA nos dois temas.

## Navegação
1. Abas inferiores fixas com ícone e rótulo, visíveis em todas as telas depois de entrar em um grupo:
   - **Lista** (`/lista`; `/` é a landing, ADR-0036): seletor do grupo ativo no título (ADR-0024), lista do mês, adicionar, marcar no carrinho, finalizar compra.
   - **Despensa** (`/despensa`): recorrentes.
   - **Histórico** (`/historico`, `/historico/:mes`).
   - **Grupo** (`/grupo`; `/familia` redireciona): convite, criar/entrar em outro grupo, acesso a Categorias, sair.
2. Subtelas (Categorias, mês do histórico, Finalizar compra) têm barra superior com voltar e mantêm a aba-mãe ativa.
3. Login, criar/entrar em grupo e abrir convite: sem abas.
4. Links antigos `/mercado` e `/item/:id` levam à Lista (`/lista`).

## Componentes reaproveitáveis
- Bottom sheet modal (edição de item na Lista e de linha no Histórico).
- Diálogo (confirmações, "Entenda melhor" da Despensa).
- Snackbar (confirmações breves com "Desfazer", ex.: item adicionado ao carrinho).
- Botão segmentado (agrupamento do Histórico), chave (ocultar itens no carrinho).
- Chip de etiqueta (linha do item e sheet "Editar item", ADR-0038); barra de progresso do carrinho (ADR-0037).

## Idioma (ADR-0039)
1. Interface em pt-BR, en ou es. Textos em `src/strings/` (pt-BR é a fonte e o tipo; `en/`, `es/` espelham os módulos); componentes importam de `@/strings`.
2. Ordem: idioma do perfil > último escolhido neste aparelho > idioma do navegador (`pt*`, `en*`, `es*`) > pt-BR. Antes do login: aparelho > navegador.
3. Seletor "Idioma" na tela Grupo (seção "Sua conta", no fim): Automático, Português (Brasil), English, Español; troca na hora, sem recarregar nem sair.
4. Não se traduzem: itens, categorias, modelos de lista, unidades, manifest. Moeda e números seguem pt-BR ("R$ 12,90") em qualquer idioma; datas e meses seguem o idioma ativo.
5. Rótulos acessíveis seguem o idioma ativo (o item 2 de "Visual" vale para cada idioma).
