// Lê os campos, chama os cálculos (calculos.js) e mostra o resultado.

const el = id => document.getElementById(id);
const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Aceita "10500", "10.500", "10.500,50" e "10500.50"
function lerValor(texto) {
  let t = texto.replace(/[^\d.,]/g, '');
  const pontoDecimal = !t.includes(',') && /^\d+\.\d{1,2}$/.test(t);
  if (!pontoDecimal) t = t.replace(/\./g, '').replace(',', '.');
  return Math.min(parseFloat(t) || 0, 1e9);
}

// Linhas da conta: [texto, valor, tipo], com tipo 'desconto', 'soma' ou vazio
function mostrarConta(id, linhas) {
  el(id).innerHTML = linhas.map(([texto, valor, tipo = '']) =>
    `<div class="${tipo}"><dt>${texto}</dt><dd>${tipo === 'desconto' ? '− ' : ''}${reais(valor)}</dd></div>`).join('');
}

function linhasPJ(conta, faturamento, contador) {
  return [
    ['Faturamento', faturamento],
    ['Simples Nacional (6%)', conta.imposto, 'desconto'],
    [`INSS (11% do pró-labore de ${reais(conta.proLabore)}${conta.proLabore > TETO_INSS ? ', até o teto' : ''})`, conta.inss, 'desconto'],
    ['Imposto de renda do pró-labore', conta.ir, 'desconto'],
    ['Contador', contador, 'desconto'],
    ['Equivalente por mês', conta.liquido, 'soma']
  ];
}

function linhasMEI(conta, faturamento, contador) {
  return [
    ['Faturamento', faturamento],
    ['DAS (valor fixo, já com INSS)', DAS_MEI, 'desconto'],
    ['Contador (opcional no MEI)', contador, 'desconto'],
    ['Equivalente por mês', conta.liquido, 'soma']
  ];
}

const ehMEI = () => document.querySelector('[name=tipo]:checked').value === 'mei';

function recalcular() {
  const mei = ehMEI();
  const calcular = mei ? calcularMEI : calcularPJ;
  const bruto = lerValor(el('bruto').value);
  const beneficios = lerValor(el('beneficios').value);
  const faturamento = lerValor(el('faturamento').value);
  const contador = lerValor(el('contador').value);
  const contaCLT = calcularCLT(bruto, beneficios);
  const contaPJ = calcular(faturamento, contador);
  const clt = contaCLT.anual;
  const pj = contaPJ.anual;

  el('clt-anual').textContent = reais(clt);
  el('clt-mensal').textContent = reais(clt / 12);
  el('pj-anual').textContent = reais(pj);
  el('pj-mensal').textContent = reais(pj / 12);

  mostrarConta('clt-conta', [
    ['Salário bruto', bruto],
    ['INSS', contaCLT.inss, 'desconto'],
    ['Imposto de renda', contaCLT.ir, 'desconto'],
    ['Salário líquido no mês', contaCLT.liquido, 'soma'],
    ['FGTS (8%, fica guardado)', contaCLT.fgts],
    ['13º e 1/3 de férias, média por mês', (contaCLT.liquido + contaCLT.fgts) * 1.333 / 12],
    ['Benefícios', beneficios],
    ['Equivalente por mês', clt / 12, 'soma']
  ]);
  mostrarConta('pj-conta', (mei ? linhasMEI : linhasPJ)(contaPJ, faturamento, contador));
  el('inss-faixas').innerHTML = contaCLT.faixas.map(f =>
    `<tr class="${f.desconto ? '' : 'inativa'}"><td>${f.piso ? 'De ' + reais(f.piso + 0.01) + ' a ' : 'Até '}${reais(f.limite)}</td>
     <td>${(f.aliquota * 100).toLocaleString('pt-BR')}%</td><td>${reais(f.desconto)}</td></tr>`).join('');
  el('inss-total').textContent = reais(contaCLT.inss);

  el('pj-titulo').textContent = mei ? 'PJ (MEI)' : 'PJ (Simples Nacional)';
  el('aviso-mei').hidden = !mei;

  // Acima do limite do MEI a comparação não vale: o card do PJ fica sem valores e ninguém vence
  const passouDoLimite = mei && faturamento * 12 > LIMITE_ANUAL_MEI;
  if (passouDoLimite) el('pj-anual').textContent = '—';
  el('pj-limite').hidden = !passouDoLimite;
  el('pj-equivalente').hidden = passouDoLimite;
  el('pj-conta').hidden = passouDoLimite;
  el('card-pj').classList.toggle('inativo', passouDoLimite);

  const diferenca = Math.round((pj - clt) / 12 * 100) / 100;
  el('card-pj').classList.toggle('vence', !passouDoLimite && diferenca > 0);
  el('card-clt').classList.toggle('vence', !passouDoLimite && diferenca < 0);
  el('resultado').classList.toggle('vence', !passouDoLimite && diferenca !== 0);
  el('resultado').classList.toggle('alerta', passouDoLimite);
  el('resultado').textContent = passouDoLimite
    ? 'Esse faturamento passa do limite do MEI'
    : diferenca === 0
    ? 'CLT e PJ empatam'
    : `${diferenca > 0 ? 'PJ' : 'CLT'} ganha ${reais(Math.abs(diferenca))} a mais por mês`;

  const empate = faturamentoDeEmpate(clt, contador, calcular);
  el('empate').textContent = reais(empate);
  el('empate-limite').textContent = mei && empate * 12 > LIMITE_ANUAL_MEI
    ? ', mais do que o MEI permite' : '';
}

// Cada tipo de empresa guarda o seu valor de contador (no MEI começa em zero)
const contadorPorTipo = { me: el('contador').value, mei: '0' };
document.querySelectorAll('[name=tipo]').forEach(opcao => {
  opcao.addEventListener('change', () => {
    contadorPorTipo[ehMEI() ? 'me' : 'mei'] = el('contador').value;
    el('contador').value = contadorPorTipo[opcao.value];
    recalcular();
  });
});

document.querySelectorAll('.entrada input').forEach(campo => {
  campo.addEventListener('input', recalcular);
  campo.addEventListener('blur', () => {
    campo.value = lerValor(campo.value).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
    recalcular();
  });
});
recalcular();
