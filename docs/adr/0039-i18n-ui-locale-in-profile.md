# 0039 — i18n da interface (pt-BR, en, es) com idioma no perfil (emenda 0003/0024)

**Status:** aceito · **Data:** 2026-11-29 · **Autor:** arquiteto (decisões de escopo do autor em S-099)

## Contexto
O autor quer a interface em pt-BR, en e es (S-099), idioma salvo no perfil e padrão do navegador; itens, categorias e modelos de lista ficam em pt-BR. Hoje ~84 arquivos importam o objeto estático `strings` de `src/strings/pt-BR.ts` (300 linhas, com módulos em `src/strings/*.ts`).

## Decisão
- **Mecanismo próprio, sem biblioteca:** o objeto pt-BR continua a fonte e define o tipo `Strings` (incl. funções de template). `en` e `es` são objetos `const en: Strings`; o `tsc` estrito acusa chave faltando ou assinatura diferente. Sem plural/ICU: templates em funções, como hoje.
- **Arquivos:** `src/strings/pt-BR.ts` e módulos atuais ficam como estão (pt-BR). Novos: `src/strings/en/index.ts` e `src/strings/es/index.ts`, cada um espelhando os módulos (`en/landing.ts`, `en/leave.ts`…), todos ≤300 linhas. `src/strings/index.ts` exporta `export let strings: Strings` (binding vivo do ESM) e `setLocale(l)`; os imports passam de `strings/pt-BR` para `@/strings` (troca mecânica). Strings novas: módulo próprio + en + es no mesmo commit.
- **Troca em tempo de execução:** `setLocale` troca o objeto, atualiza `<html lang>` e um `localeVersion` no estado do app que é `key` da árvore abaixo dos provedores de auth/dados: remonta a UI sem recarregar a página nem refazer login; assinaturas do Firestore são reabertas do cache (offline ok).
- **Resolução:** `resolveLocale(perfil, cache, navigator.languages)`: `users.locale` se houver; senão o cache local (`localStorage`, por aparelho); senão o 1º idioma do navegador que case por prefixo (`pt*`→pt-BR, `en*`→en, `es*`→es); senão pt-BR. Antes do login (landing, login, convite) vale cache/navegador. O cache evita piscar em pt-BR enquanto o perfil carrega.
- **Perfil:** `users.locale` opcional, `'pt-BR' | 'en' | 'es'`; ausente = seguir o navegador. Escolher "Automático" grava `null`. Regras (`validUser`): `locale` em `hasOnly`, não em `hasAll`; se presente, `null` ou no enum; só o dono escreve (como o resto do perfil); create pode omitir. Update só de `locale` mantém `groupIds`/`familyId`/`email` (validações atuais). **Revisão adversarial obrigatória.** `ensureUserProfile` não grava `locale`.
- **Seletor:** tela Grupo, seção "Sua conta" no fim (o "Sair" segue na barra superior): "Idioma" com Automático, Português (Brasil), English, Español — rótulos de idioma sempre no próprio idioma. Visitante (S-177): seletor compacto na landing que grava só o cache local; Automático limpa o cache.
- **Fora da tradução:** nomes de itens, categorias, lista-mestre/modelos, unidades (`un`, `kg`…), parser de texto livre, manifest e meta tags. Moeda e números seguem **BRL/pt-BR** em todos os idiomas ("R$ 12,90"; o dinheiro é brasileiro). Datas e nomes de mês usam o idioma ativo (`Intl`). Ordenação alfabética segue `localeCompare('pt-BR')` (dados em pt-BR).
- **Quem traduz:** o agente gera en/es; o autor revisa antes da publicação.

## Alternativas consideradas
- `i18next`/`react-intl`: +30–60 kB, provider e hook em todo componente; o tipo próprio já garante completude.
- Hook `useStrings()` em todo componente: 84 arquivos com mudança de lógica; o binding vivo + remontagem dá o mesmo efeito com troca só de import.
- `location.reload()` ao trocar: simples, mas mostra o carregamento e perde estado da tela.
- Idioma só local (sem perfil): o autor decidiu perfil (segue o usuário entre aparelhos).

## Consequências
- Teste unitário compara as árvores pt-BR/en/es (mesmas chaves, sem string vazia, funções com mesma aridade).
- Histórias: S-149 regras → S-150 mecanismo + troca de imports → S-151 en → S-152 es → S-153 perfil e seletor → S-154 datas (guarda-chuva S-099).
- `docs/rules/frontend.md`: strings novas exigem en e es.
