// Cheias e secas do dia, a partir da maré hora a hora. Funções puras.

const VARIACAO_MINIMA = 0.05; // metros; menos que isso é ondulação do modelo, não maré
const ehNumero = (v) => typeof v === 'number';

/**
 * @param mares [number|null] uma por hora, a partir de 0h
 * @returns [{tipo: 'cheia'|'seca', hora, valor}] com hora arredondada a cada meia hora
 */
export function extremos(mares) {
  const validos = mares.filter(ehNumero);
  if (Math.max(...validos) - Math.min(...validos) < VARIACAO_MINIMA) return [];
  const achados = [];
  for (let h = 1; h < mares.length - 1; h += 1) {
    const [a, b, c] = [mares[h - 1], mares[h], mares[h + 1]];
    if (![a, b, c].every(ehNumero)) continue;
    const tipo = b >= a && b > c ? 'cheia' : b <= a && b < c ? 'seca' : null;
    if (!tipo) continue;
    // O pico da parábola que passa pelos três pontos.
    const desvio = (a - c) / (2 * (a - 2 * b + c));
    achados.push({ tipo, hora: Math.round((h + desvio) * 2) / 2, valor: b });
  }
  // Tira os pares de subida e descida pequenas demais.
  for (let i = 1; i < achados.length;) {
    if (Math.abs(achados[i].valor - achados[i - 1].valor) < VARIACAO_MINIMA) {
      achados.splice(i - 1, 2);
      i = Math.max(1, i - 1);
    } else i += 1;
  }
  return achados;
}

/** 'subindo', 'descendo' ou null, na hora pedida. */
export function sentido(mares, hora) {
  const [de, ate] = hora < mares.length - 1 ? [hora, hora + 1] : [hora - 1, hora];
  if (!ehNumero(mares[de]) || !ehNumero(mares[ate]) || mares[de] === mares[ate]) return null;
  return mares[ate] > mares[de] ? 'subindo' : 'descendo';
}
