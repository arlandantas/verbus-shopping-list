# 0033 — Modelos de lista: lista-mestre com marca `essencial` (emenda 0024)

**Status:** aceito · **Data:** 2026-11-28 · **Autor:** usuário + arquiteto

## Contexto
S-111 trouxe um único modelo ("família brasileira", 7 categorias). O autor quer três: Essencial (cesta básica), Completo (superconjunto do Essencial) e Churrasco (ocasião). Manter Essencial e Completo como listas separadas duplicaria ~50 itens e deixaria os dois divergirem. A tela Categorias sugere outros 6 nomes (`DEFAULT_CATEGORIES`), que não batem com os do modelo.

## Decisão
- **Uma lista-mestre** (17 categorias na ordem da rota de compra, spec 13) com `essencial: true` por item. Essencial = itens marcados; Completo = todos. Ambos são derivados por função, nunca copiados.
- **Churrasco** é uma lista própria no mesmo formato `ListModel`, reaproveitando os nomes da lista-mestre quando o item coincide.
- Categoria pode ter `startUnchecked: true` (Bebê, Pet): visível, itens desmarcados ao abrir.
- Tudo segue em `src/domain/listModels/` como dado puro; Firestore, regras e `addSuggestedItems` não mudam.
- **Emenda 0024:** as sugestões de categoria (S-092) passam a vir das 17 categorias da lista-mestre. `DEFAULT_CATEGORIES` vira legado (cadeado de grupos antigos, ADR-0014, e semente local), não é mais fonte de sugestão.

## Alternativas consideradas
- Dois arquivos (Essencial e Completo) completos: simples de ler, mas duplica e diverge.
- Completo = Essencial + lista "extra": duas fontes para a mesma categoria; a ordem dos itens fica espalhada.
- Níveis numéricos (1 = essencial, 2 = completo, 3 = ...): flexível demais para um caso com dois níveis.
- Manter `DEFAULT_CATEGORIES` como sugestão: o usuário veria "Mercearia" no Categorias e "Grãos e massas" na sugestão de itens.

## Consequências
- Um teste garante Essencial ⊂ Completo, contagens e ausência de duplicados por `nameKey`.
- Novo nível (ex.: "Econômico") exigiria nova ADR; novo modelo de ocasião é só um arquivo novo.
- Testes de S-092 (unit e E2E de Categorias/Despensa que tocam "Mercearia") mudam para os novos nomes.
- Grupos legados mantêm suas categorias; nomes coincidentes são reaproveitados por `nameKey`.
