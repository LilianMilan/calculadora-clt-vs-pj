// Campos de dinheiro: formata como 6.500,00 enquanto a pessoa digita e não aceita letras.

const soDigitos = texto => texto.replace(/\D/g, '');
const formatarValor = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Aceita "10500", "10.500", "10.500,50" e "10500.50"
function lerValor(texto) {
  let t = texto.replace(/[^\d.,]/g, '');
  const pontoDecimal = !t.includes(',') && /^\d+\.\d{1,2}$/.test(t);
  if (!pontoDecimal) t = t.replace(/\./g, '').replace(',', '.');
  return Math.min(parseFloat(t) || 0, 999999999.99);
}

// Recebe o texto e a posição do cursor, devolve os dois já formatados
function aplicarMascara(texto, cursor) {
  const virgula = texto.includes(',') ? texto.indexOf(',') : texto.length;
  const centavos = soDigitos(texto.slice(virgula)).slice(0, 2);
  let inteiro = soDigitos(texto.slice(0, virgula));

  const vazio = !inteiro && !Number(centavos) && texto !== ',';
  if (vazio) return { texto: '', cursor: 0 };

  inteiro = (inteiro.replace(/^0+(?=\d)/, '') || '0').slice(0, 9);
  const milhares = inteiro.replace(/\B(?=(\d{3})+$)/g, '.');
  const formatado = milhares + ',' + centavos.padEnd(2, '0');

  if (cursor > virgula) {
    const digitados = soDigitos(texto.slice(virgula, cursor)).length;
    return { texto: formatado, cursor: milhares.length + 1 + Math.min(digitados, 2) };
  }
  // Mantém à direita do cursor a mesma quantidade de dígitos que havia antes
  const aDireita = soDigitos(texto.slice(cursor, virgula)).length;
  const pontosADireita = Math.min(Math.floor(aDireita / 3), milhares.split('.').length - 1);
  return { texto: formatado, cursor: Math.max(0, milhares.length - aDireita - pontosADireita) };
}

function ativarMascara(campo, aoMudar) {
  let anterior = campo.value;

  const mostrar = ({ texto, cursor }) => {
    campo.value = texto;
    campo.setSelectionRange(cursor, cursor);
    aoMudar();
  };

  // Bloqueia letras e símbolos antes de aparecerem
  campo.addEventListener('beforeinput', e => {
    anterior = campo.value;
    if (e.data && !/[\d.,]/.test(e.data)) e.preventDefault();
  });

  // Colar troca o valor inteiro do campo
  campo.addEventListener('paste', e => {
    e.preventDefault();
    const colado = e.clipboardData.getData('text');
    if (!/\d/.test(colado)) return;
    const texto = formatarValor(lerValor(colado));
    mostrar({ texto, cursor: texto.length });
  });

  campo.addEventListener('input', e => {
    let texto = campo.value;
    const cursor = campo.selectionStart;
    const tipo = e.inputType || '';

    // Apagou só um ponto ou a vírgula: devolve o separador e passa por ele
    if (tipo.startsWith('delete') && texto && soDigitos(texto) === soDigitos(anterior)) {
      return mostrar({ texto: anterior, cursor: cursor + (tipo === 'deleteContentForward' ? 1 : 0) });
    }
    // O ponto do teclado numérico vale como vírgula
    if (e.data === '.') texto = texto.slice(0, cursor - 1) + ',' + texto.slice(cursor);
    mostrar(aplicarMascara(texto, cursor));
  });

  // Ao entrar, seleciona tudo: é só digitar o valor novo por cima
  campo.addEventListener('focus', () => setTimeout(() => {
    if (document.activeElement === campo) campo.select();
  }));

  campo.addEventListener('blur', () => {
    campo.value = formatarValor(lerValor(campo.value));
    aoMudar();
  });
}
