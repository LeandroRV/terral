// Nota de 0 a 10 para uma hora em um pico. Funções puras, sem DOM nem rede.

export const PESOS = { tamanho: 0.35, vento: 0.3, periodo: 0.2, direcao: 0.15, mare: 0.1 };

const PONTOS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];

const limitar = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
/** Vai de 0 (em a) a 1 (em b), em linha reta. Aceita a > b. */
const rampa = (v, a, b) => limitar((v - a) / (b - a));
const ehNumero = (v) => typeof v === 'number' && Number.isFinite(v);

export const rumo = (graus) => PONTOS[Math.round((((graus % 360) + 360) % 360) / 22.5) % 16];

export function diferenca(a, b) {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

/** Quanto da ondulação entra na praia, pela direção. */
export const encaixe = (direcao, ideal) => 0.15 + 0.85 * rampa(diferenca(direcao, ideal), 120, 35);

export const alturaNaPraia = (hora, pico) =>
  hora.altura * pico.exposicao * encaixe(hora.direcao, pico.swell);

export function tipoDeVento(direcao, terral) {
  const d = diferenca(direcao, terral);
  if (d <= 60) return 'terral';
  return d <= 110 ? 'lateral' : 'maral';
}

/** Período que representa a hora: o do swell, quando ele domina o mar. */
export function periodoUtil(hora) {
  const dominante = ehNumero(hora.swellAltura) && ehNumero(hora.swellPeriodo) && hora.swellAltura >= 0.6 * hora.altura;
  return dominante ? Math.max(hora.periodo, hora.swellPeriodo) : hora.periodo;
}

function notaDoVento(vento, tipo) {
  if (tipo === 'terral') return 1 - 0.6 * rampa(vento, 25, 50);
  if (tipo === 'lateral') return 0.95 - 0.8 * rampa(vento, 8, 32);
  return 0.9 - 0.9 * rampa(vento, 6, 24);
}

function notaDoTamanho(altura, { min, max }) {
  // No mínimo do perfil dá para surfar, mas o melhor vem um pouco acima.
  const ideal = min + 0.4 * (max - min);
  if (altura < min) return 0.6 * rampa(altura, min * 0.4, min);
  if (altura < ideal) return 0.6 + 0.4 * rampa(altura, min, ideal);
  if (altura > max) return 1 - rampa(altura, max, max * 1.6);
  return 1;
}

/**
 * @returns {null | {valor, altura, periodo, vento, partes, limite, motivos}} null quando falta dado
 */
export function avaliar(hora, pico, perfil) {
  const obrigatorios = [hora.altura, hora.direcao, hora.periodo, hora.vento, hora.ventoDirecao];
  if (!obrigatorios.every(ehNumero)) return null;

  const altura = alturaNaPraia(hora, pico);
  const periodo = periodoUtil(hora);
  const tipo = tipoDeVento(hora.ventoDirecao, pico.terral);

  const partes = {
    tamanho: notaDoTamanho(altura, perfil),
    vento: notaDoVento(hora.vento, tipo),
    periodo: rampa(periodo, 4, 10),
    direcao: encaixe(hora.direcao, pico.swell),
  };
  // mareRelativa: 0 na mínima do dia, 1 na máxima
  if (pico.mare && ehNumero(hora.mareRelativa)) {
    partes.mare = pico.mare === 'baixa' ? 1 - hora.mareRelativa : hora.mareRelativa;
  }

  let soma = 0;
  let pesos = 0;
  for (const [chave, valor] of Object.entries(partes)) {
    soma += valor * PESOS[chave];
    pesos += PESOS[chave];
  }
  // Mar fora do tamanho, vento ruim ou período curto limitam a nota, mesmo com o resto bom.
  const media = (10 * soma) / pesos;
  const [quem, teto] = [
    ['tamanho', 1 + 9 * partes.tamanho], ['vento', 3 + 7 * partes.vento], ['periodo', 4.5 + 5.5 * partes.periodo],
  ].reduce((m, t) => (t[1] < m[1] ? t : m));
  const valor = Math.round(limitar(Math.min(media, teto), 0, 10) * 10) / 10;

  // limite: a parte que segurou a nota abaixo da média das outras, ou null
  return { valor, altura, periodo, vento: tipo, partes, limite: teto < media ? quem : null, motivos: explicar(hora, pico, perfil, altura, periodo, tipo, partes) };
}

function explicar(hora, pico, perfil, altura, periodo, tipo, partes) {
  const motivos = [];
  if (altura < perfil.min * 0.9) motivos.push('mar pequeno para você');
  else if (altura > perfil.max * 1.1) motivos.push('mar grande para você');
  else motivos.push('mar no seu tamanho');

  const entra = partes.direcao >= 0.8 ? 'entra bem' : partes.direcao >= 0.45 ? 'entra em parte' : 'quase não entra';
  motivos.push(`ondulação de ${rumo(hora.direcao)} ${entra}`);

  const forca = hora.vento < 10 ? 'fraco' : hora.vento < 22 ? 'moderado' : 'forte';
  motivos.push(hora.vento < 5 ? 'quase sem vento' : `vento ${tipo} ${forca}`);

  if (periodo < 6) motivos.push('período curto');
  else if (periodo >= 9) motivos.push('período longo');

  if (partes.mare !== undefined && partes.mare >= 0.7) motivos.push(`maré ${pico.mare}, boa para o pico`);
  return motivos;
}

const ROTULOS = ['Não vale', 'Fraco', 'Dá para surfar', 'Bom', 'Muito bom'];
/** De 0 (não vale) a 4 (muito bom). O rótulo e a cor do selo saem daqui. */
export const faixaDaNota = (valor) => [3, 5, 7, 8.5].filter((corte) => valor >= corte).length;
export const rotulo = (valor) => (valor === null || valor === undefined ? 'Sem previsão' : ROTULOS[faixaDaNota(valor)]);
