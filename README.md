# CLT vs PJ para Devs

**No fim do ano, sobra mais dinheiro sendo CLT ou PJ?**

Calculadora que coloca os dois lado a lado, já com impostos, FGTS, 13º, férias e benefícios, usando as tabelas de 2026.

**[Abrir a calculadora](https://lilianmilan.github.io/calculadora-clt-vs-pj/)**

## O que ela mostra

- Total anual e equivalente por mês no CLT e no PJ
- Cada desconto da conta, incluindo o INSS do CLT faixa por faixa
- Quem ganha mais, e por quanto
- Quanto o PJ precisa faturar para empatar com o CLT

O PJ pode ser calculado como Simples Nacional (ME) ou MEI. Tudo é recalculado enquanto você digita, e os valores não saem do seu navegador.

## Como a conta é feita

| | Descontos | Total anual |
|---|---|---|
| **CLT** | INSS progressivo e IRRF | (líquido + FGTS de 8%) × 13,333 + benefícios × 12 |
| **PJ, Simples Nacional** | 6% do faturamento, INSS de 11% (até o teto) e IRRF sobre o pró-labore, contador | líquido × 12 |
| **PJ, MEI** | DAS fixo de R$ 86,05 (prestação de serviços) e contador, se houver | líquido × 12 |

O multiplicador 13,333 representa os 12 salários, o 13º e o adicional de 1/3 de férias. No Simples Nacional, a conta usa o Anexo III com Fator R, com pró-labore de 28% do faturamento.

## Limitações

- **A alíquota do Simples é fixa em 6%.** Ela só vale até R$ 180 mil de faturamento por ano (R$ 15 mil por mês). Acima disso, o imposto real é maior e a calculadora favorece o PJ.
- **Programação não é uma atividade permitida no MEI.** A opção existe para quem exerce uma atividade da lista oficial. Acima de R$ 81 mil por ano, a calculadora não mostra o resultado do MEI.
- **Ficam de fora** a multa do FGTS, o seguro-desemprego, as férias não pagas no PJ e a sua situação específica.

É uma estimativa simplificada, não uma consultoria contábil.

## Como rodar

Baixe o repositório e abra o `index.html` no navegador. O projeto é HTML, CSS e JavaScript puro, sem dependências.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Textos, campos e estrutura da página |
| `style.css` | Visual |
| `calculos.js` | Tabelas de 2026 e regras de CLT, Simples Nacional e MEI |
| `mascara.js` | Formatação dos campos de dinheiro durante a digitação |
| `tela.js` | Leitura dos campos e exibição dos resultados |

### Atualizar para outro ano

1. Em `calculos.js`, troque as tabelas de INSS e IR, o `DAS_MEI` e o `LIMITE_ANUAL_MEI`, que ficam no começo do arquivo.
2. Na função `irrf`, do mesmo arquivo, revise os valores da isenção e da redução do IR.
3. Em `index.html`, atualize o teto do INSS e o limite do MEI citados nos textos.

## Licença

[MIT](LICENSE): você pode usar, copiar e modificar o código, desde que mantenha o aviso de autoria.
