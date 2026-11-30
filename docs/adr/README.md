# ADRs

Uma decisão por arquivo (`docs/templates/adr.md`). Nunca editar o conteúdo de uma decisão aceita: crie uma nova que a substitua.

| ID | Título | Status |
|---|---|---|
| [0001](0001-agent-workflow-and-docs-layout.md) | Fluxo de agentes e organização dos docs | aceito |
| [0002](0002-default-stack.md) | Stack padrão | aceito |
| [0003](0003-firestore-model-and-rules.md) | Modelo Firestore (usuários, famílias, convites) e regras | aceito |
| [0004](0004-offline-and-sync.md) | Estratégia offline e sincronização | aceito |
| [0005](0005-source-layout.md) | Organização de `src/` e `tests/` | aceito |
| [0006](0006-emulator-and-ci.md) | Emuladores, scripts de teste e CI | aceito |
| [0007](0007-invite-carries-family-name.md) | Convite carrega o nome da família (emenda a 0003) | aceito |
| [0008](0008-items-model-and-rules.md) | Modelo e regras de `items` (emenda spec 70 / 0003) | aceito |
| [0009](0009-catalog-autocomplete-and-cycles.md) | Catálogo para autocompletar, ciclos e categorias no M2 | aceito |
| [0010](0010-pantry-recurring-in-catalog.md) | Despensa: recorrência no catálogo (emenda a 0009) | aceito |
| [0011](0011-member-profiles-and-market-mode.md) | Perfis de membro ("quem marcou") e modo mercado | aceito |
| [0012](0012-checkout-purchases-and-lines.md) | Finalizar compra: `purchases` + `purchaseLines` (emenda spec 70 / 0009) | aceito |
| [0013](0013-cycles-and-recurring-return.md) | Ciclo mensal e volta dos recorrentes (fecha ponto da 0010) | aceito |
| [0014](0014-categories-defaults-and-grouping.md) | Categorias: padrões, CRUD e agrupamento (emenda spec 70 / 0009) | aceito |
| [0017](0017-mvp-first-security-later.md) | MVP primeiro, endurecimento de segurança depois | aceito; pausa suspensa pela 0023 |
| [0016](0016-accepted-risks-m5-rules.md) | Riscos aceitos nas regras do M5 | aceito |
| [0015](0015-price-only-when-bought.md) | Preço só em item comprado; mercado opcional (emenda a 0008) | aceito; preço/desmarcar substituídos por 0022 |
| [0018](0018-material3-design-system.md) | Design system: Material 3 básico, componentes próprios | aceito |
| [0019](0019-bottom-tabs-and-single-list.md) | Abas inferiores e lista única (Home + Modo mercado fundidos) | aceito |
| [0020](0020-edit-item-sheet-and-rename.md) | Sheet "Editar item", renomear e valor na compra (emenda 0009/0010/0015) | aceito |
| [0021](0021-edit-past-purchase-lines.md) | Editar linhas de compras passadas (emenda 0012) | aceito |
| [0022](0022-price-independent-of-cart.md) | Valor independente do carrinho (emenda 0015 e 0020) | aceito |
| [0023](0023-security-hardening-resumed.md) | Endurecimento de segurança retomado (emenda a 0017) | aceito |
| [0024](0024-multi-group-membership.md) | Vários grupos por usuário; categorias como sugestões (emenda 0003, 0014; substitui S-014) | aceito |
| [0025](0025-confirm-accepted-risks-0016.md) | Riscos da 0016 confirmados sob a 0023 | aceito |
| [0026](0026-csp-meta-tag.md) | CSP por meta tag no GitHub Pages (origens liberadas, riscos aceitos) | aceito |
| [0027](0027-paste-item-list.md) | Colar lista de itens no campo de adicionar (pré-visualização, separadores, limites) | aceito |
| [0028](0028-optional-recurring-per-group.md) | Despensa e compras recorrentes opcionais por grupo (emenda 0010, 0013) | aceito |
| [0029](0029-welcome-seen-local.md) | Onde guardar "já viu as boas-vindas" (local por aparelho, S-110) | aceito |
| [0030](0030-manual-pantry-and-group-rename.md) | Despensa só manual, "Marcar todos como faltando" e renomear grupo (emenda 0013, 0028) | aceito |
| [0031](0031-firebase-hosting-and-local-ci.md) | Produção no Firebase Hosting e CI só local (amenda 0006, 0026) | aceito |
| [0032](0032-leave-group.md) | Sair de um grupo; último membro arquiva (emenda 0024) | aceito |
| [0033](0033-list-models-master-list.md) | Modelos de lista: lista-mestre com marca `essencial` (emenda 0024) | aceito |
| [0034](0034-optional-prices-per-group.md) | Preços e mercado opcionais por grupo (emenda 0015, 0022, 0012) | aceito |
| [0035](0035-deleted-item-hidden-from-history.md) | Item apagado some do histórico: `removed` em `purchaseLines` (emenda 0012, 0021) | aceito |
| [0036](0036-list-route-and-signed-in-landing.md) | Lista em `/lista`; `/` é a landing (logada no navegador, Lista no app instalado) | aceito |
| [0037](0037-cart-progress-bar.md) | Barra de progresso do carrinho na Lista (conta itens, fixa, oculta vazia) | aceito |
| [0038](0038-item-tag.md) | Etiqueta opcional por item: Urgente, Essencial, Desejo (emenda 0008) | aceito |
| [0039](0039-i18n-ui-locale-in-profile.md) | i18n da interface (pt-BR, en, es) com idioma no perfil (emenda 0003/0024) | aceito |
| [0040](0040-history-off.md) | Histórico de compras desligável por grupo: marcar conclui, aba oculta (emenda 0012, 0034) | aceito |
