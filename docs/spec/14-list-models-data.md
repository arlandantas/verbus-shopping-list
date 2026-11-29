# 14 — Modelos de lista: dados

> Regras, ordem e critérios em `13-list-models.md`; decisão da lista-mestre na ADR-0033.
> `*` = `essencial: true` (entra no Essencial e no Completo). Sem `*` = só Completo.
> Ordem das categorias e dos itens = ordem desta tabela. Contagem: Essencial 51, Completo 175, Churrasco 34.

## Lista-mestre (Essencial e Completo), 17 categorias

| # | Categoria | Itens |
|---|---|---|
| 1 | Grãos e massas | Arroz\*, Feijão\*, Macarrão\*, Farinha de trigo\*, Farinha de mandioca\*, Flocão de milho (cuscuz)\*, Tapioca (goma), Fubá, Aveia, Lentilha, Grão-de-bico, Macarrão instantâneo, Fermento |
| 2 | Temperos e molhos | Óleo\*, Sal\*, Açúcar\*, Molho de tomate\*, Colorau\*, Caldo em cubo\*, Azeite, Vinagre, Pimenta-do-reino, Orégano, Cominho, Páprica, Açafrão, Extrato de tomate, Ketchup, Maionese, Mostarda, Molho shoyu, Batata palha |
| 3 | Enlatados e conservas | Milho verde, Ervilha, Sardinha, Atum, Azeitona, Palmito, Seleta de legumes |
| 4 | Café da manhã e biscoitos | Café\*, Biscoito cream cracker\*, Achocolatado, Leite em pó, Cereal matinal, Granola, Biscoito recheado, Biscoito maisena, Geleia, Pasta de amendoim |
| 5 | Doces | Leite condensado, Creme de leite, Chocolate, Gelatina, Goiabada, Milho de pipoca |
| 6 | Bebidas | Água mineral\*, Suco, Refrigerante, Cerveja, Vinho, Chá, Água de coco |
| 7 | Limpeza | Detergente\*, Sabão em pó\*, Água sanitária\*, Desinfetante\*, Esponja\*, Saco de lixo\*, Amaciante, Multiuso, Limpa-vidros, Álcool, Palha de aço, Pano multiuso, Sabão em barra, Sabão líquido, Pedra sanitária |
| 8 | Papel | Papel higiênico\*, Papel toalha, Guardanapo, Papel alumínio, Filme PVC |
| 9 | Higiene pessoal | Sabonete\*, Creme dental\*, Shampoo\*, Desodorante\*, Absorvente\*, Condicionador, Creme de pentear, Hidratante, Escova de dente, Fio dental, Enxaguante bucal, Cotonete, Aparelho de barbear, Protetor solar, Sabonete líquido |
| 10 | Bebê (desmarcada) | Fralda\*, Lenço umedecido\*, Fórmula infantil\*, Pomada de assadura, Shampoo infantil |
| 11 | Pet (desmarcada) | Ração\*, Areia de gato, Petisco, Sachê |
| 12 | Utilidades | Lâmpada, Pilha, Fósforo, Vela, Repelente elétrico, Inseticida |
| 13 | Padaria | Pão francês\*, Pão de forma, Bolo, Torrada, Pão de queijo |
| 14 | Hortifrúti | Tomate\*, Cebola\*, Batata\*, Cenoura\*, Alho\*, Abóbora\*, Mandioca\*, Banana\*, Limão\*, Maçã\*, Laranja\*, Alface, Couve, Brócolis, Pimentão, Chuchu, Beterraba, Repolho, Pepino, Abobrinha, Batata-doce, Cheiro-verde, Mamão, Melancia, Uva, Abacaxi, Maracujá, Manga, Morango |
| 15 | Açougue e peixaria | Carne bovina (bife/cozido)\*, Frango\*, Carne moída\*, Linguiça\*, Carne de sol, Peixe, Camarão, Bacon, Coxa de frango |
| 16 | Frios e laticínios | Leite\*, Ovos\*, Queijo (muçarela)\*, Margarina\*, Iogurte, Requeijão, Presunto, Salsicha, Calabresa, Manteiga, Queijo ralado, Mortadela, Massa de pastel |
| 17 | Congelados | Hambúrguer, Nuggets, Lasanha, Pizza, Polpa de fruta, Sorvete, Legumes congelados |

Notas:
- Margarina mora **só** em Frios e laticínios (não em Café da manhã).
- Sem itens `*`: Enlatados e conservas, Doces, Utilidades, Congelados. O Essencial não as mostra nem as cria.
- Contagem por categoria (Essencial/Completo): 6/13, 6/19, 0/7, 2/10, 0/6, 1/7, 6/15, 1/5, 5/15, 3/5, 1/4, 0/6, 1/5, 11/29, 4/9, 4/13, 0/7.

## Churrasco (independente, ~10 pessoas), 5 categorias

| # | Categoria | Itens |
|---|---|---|
| 1 | Carvão e descartáveis | Carvão, Acendedor, Sal grosso, Espeto, Prato descartável, Copo descartável, Talher descartável, Guardanapo, Papel alumínio, Saco de lixo |
| 2 | Bebidas | Cerveja, Refrigerante, Água mineral, Suco, Gelo |
| 3 | Pães e acompanhamentos | Pão de alho, Pão francês, Farofa, Maionese, Arroz |
| 4 | Vinagrete e salada | Tomate, Cebola, Pimentão, Cheiro-verde, Vinagre, Alface |
| 5 | Carnes | Picanha, Maminha, Fraldinha, Costela, Linguiça toscana, Coxa de frango, Coração de frango, Queijo coalho |

Nenhuma categoria do Churrasco começa desmarcada. Nomes iguais aos da lista-mestre são escritos igual (mesmo `nameKey`), para o autocompletar e o catálogo reconhecerem o item.

## Mudanças em relação ao modelo "família brasileira" (S-111)
- **Removidos:** Massa de wrap, Farinha láctea, Frutas da estação, Carne para feijão, Sabonete íntimo, Esmalte, Máscara de hidratação, Lustra-móveis.
- **Renomeados:** Goma de tapioca → Tapioca (goma); Cuscuz → Flocão de milho (cuscuz); Macaxeira → Mandioca; Pedra de banheiro → Pedra sanitária; Pano descartável de limpeza → Pano multiuso; Lâmina de depilação → Aparelho de barbear; Repelente de tomada → Repelente elétrico; Queijos → Queijo (muçarela); Carne → Carne bovina (bife/cozido); Cereais → Cereal matinal; Cream cracker → Biscoito cream cracker.
- **Movidos:** Massa de pastel → Frios e laticínios. Páprica e Açafrão ficam só no Completo.
- Regionais usam o nome mais comum no país, com o regional entre parênteses quando ajuda (ex.: "Flocão de milho (cuscuz)").
