# Roadmap (M0–M5 detalhados em histórias; demais marcos são épicos em backlog/index.md)

| Marco | Escopo | Specs | Status |
|---|---|---|---|
| M0 | Esqueleto: Vite + TS + PWA, Firebase emulators, lint/test, CI local | 80 | done |
| M1 | Login e família (criar/entrar, convite), regras de segurança | 10, 70 | done (S-013: Firebase real em produção, ADR-0031) |
| M2 | Lista atual, adicionar item, texto livre, autocompletar, detalhe | 20 | done |
| M3 | Despensa / recorrentes | 30 | done |
| M4 | Modo mercado: tempo real, offline, desfazer | 40 | done |
| M5 | Finalizar compra, ciclos, histórico, categorias, preço/mercado (S-031…S-049) | 50, 60, 70 | done |
| UX | Redesign Material 3: abas, lista única com modo mercado, sheet de edição, histórico por compra e editável (S-051…S-068; ADR-0018..0021) | 05, 20, 30, 40, 50, 60 | done |
| M6 | Aviso de instalação iOS, polimento PWA | 10, 80 | done |
| ONB | Primeiro acesso: landing, boas-vindas, tela do Grupo, itens essenciais (E-ONB, S-107…S-112; spec 12; ADR-0029) | 12 | done |
| V0 | Publicado em Firebase Hosting (nossocarrinho.web.app) e em uso diário pelo autor; extras S-093…S-105, S-115…S-119 (colar lista, paleta verde, recorrência por grupo, despensa manual, renomear grupo) | 20, 30, 12 | done |
| V0.1 | NFC-e (começando pelo RN) — só após aprovação do usuário | 90 | não iniciado |
| Futuro | Vários grupos por usuário (E-LISTS, feito: S-087..S-092); MCP para agentes de IA (E-MCP) | 00 | E-LISTS done; E-MCP pendente; S-120 (sair/apagar grupo) é a próxima história |
| V0.2 | Onda 1 (2026-11-28): modelos de lista S-131..S-133, lista ocultos S-125, seletor de grupos S-128 | 12, 13, 14, 20 | concluída (não publicada) |
| V0.2 | Onda 2 (regras, revisão adversarial): S-120 sair/arquivar grupo, S-130 dono remove membro, S-127 preços por grupo, S-126 finalizar compra, S-106 apagado fora do histórico (totais mantêm valor) | 10, 50, 60, 70 | concluída (S-106 só a base; S-143 bloqueada), não publicada |
| V0.2 | Onda 3: S-122 landing logada em `/`, lista em `/lista` (start_url `/lista`) | 12 | concluída (não publicada) |
| V0.2 | Onda 4 (ADR-0037..0039): S-096 progresso (conta itens); S-097 etiquetas = S-146 regras → S-147 dados → S-148 UI; S-099 i18n = S-149 regras → S-150 mecanismo → S-151 en → S-152 es → S-153 perfil/seletor → S-154 datas. S-146/S-149 com revisão adversarial | 05, 10, 20, 70 | concluída em commits locais (2026-11-29), não publicada |
| Standby | S-129 push, S-113 analytics, S-114 boas-vindas versionadas, E-MCP, S-134 ordem por mercado | — | sem data |
