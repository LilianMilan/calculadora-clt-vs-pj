// Regras de CLT e PJ. Não mexe na página, só faz conta.

// ---------- Tabelas 2026 ----------
const TETO_INSS = 8475.55;
const FAIXAS_INSS = [[1621.00, 0.075], [2902.84, 0.09], [4354.27, 0.12], [TETO_INSS, 0.14]];
const FAIXAS_IR = [ // [limite, alíquota, dedução]
  [2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16],
  [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]
];

const DAS_MEI = 86.05; // serviços: 5% do salário mínimo (R$ 1.621) de INSS + R$ 5 de ISS
const LIMITE_ANUAL_MEI = 81000;

// ---------- Cálculos ----------
// Quanto é descontado em cada faixa do INSS
function inssPorFaixa(bruto) {
  let piso = 0;
  return FAIXAS_INSS.map(([limite, aliquota]) => {
    const desconto = Math.max(0, Math.min(bruto, limite) - piso) * aliquota;
    const faixa = { piso, limite, aliquota, desconto };
    piso = limite;
    return faixa;
  });
}

function irrf(bruto, inss) {
  if (bruto <= 5000) return 0;
  const base = bruto - inss;
  const [, aliquota, deducao] = FAIXAS_IR.find(([limite]) => base <= limite);
  let ir = base * aliquota - deducao;
  if (bruto <= 7350) ir -= Math.max(0, 978.62 - 0.133145 * bruto);
  return Math.max(0, ir);
}

function calcularCLT(bruto, beneficios) {
  const faixas = inssPorFaixa(bruto);
  const inss = faixas.reduce((soma, f) => soma + f.desconto, 0);
  const ir = irrf(bruto, inss);
  const liquido = bruto - inss - ir;
  const fgts = bruto * 0.08;
  const anual = (liquido + fgts) * 13.333 + beneficios * 12;
  return { faixas, inss, ir, liquido, fgts, anual };
}

function calcularPJ(faturamento, contador) {
  const imposto = faturamento * 0.06;
  const proLabore = faturamento * 0.28;
  const inss = Math.min(proLabore, TETO_INSS) * 0.11; // a contribuição respeita o teto do INSS
  const ir = irrf(proLabore, inss);
  const liquido = faturamento - imposto - inss - ir - contador;
  return { imposto, proLabore, inss, ir, liquido, anual: liquido * 12 };
}

function calcularMEI(faturamento, contador) {
  const liquido = faturamento - DAS_MEI - contador;
  return { liquido, anual: liquido * 12 };
}

// Busca binária: faturamento em que o total anual do PJ iguala o do CLT
// (calcular é calcularPJ ou calcularMEI)
function faturamentoDeEmpate(alvo, contador, calcular) {
  let min = 0, max = 1000;
  while (calcular(max, contador).anual < alvo) max *= 2;
  for (let i = 0; i < 100; i++) {
    const meio = (min + max) / 2;
    if (calcular(meio, contador).anual < alvo) min = meio; else max = meio;
  }
  return max;
}
