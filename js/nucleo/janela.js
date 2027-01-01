// Melhor janela do dia. Funções puras.

const QUEDA_MAXIMA = 0.8; // quanto a nota pode cair dentro da mesma janela
const DURACAO_MAXIMA = 4; // horas

const minutos = (iso) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));

/** Há luz durante toda a hora, com meia hora de tolerância nas pontas. */
export const temLuz = (hora, nascer, por) =>
  hora * 60 >= minutos(nascer) - 30 && (hora + 1) * 60 <= minutos(por) + 30;

/** Horas com luz, dentro do horário livre e que ainda não passaram. */
const horasUteis = (horas, { nascer, por, inicio = 0, fim = 24, livres = [{ inicio, fim }], agora = null }) => horas.filter(
  ({ hora }) => livres.some((l) => hora >= l.inicio && hora < l.fim) && temLuz(hora, nascer, por) && (agora === null || hora >= agora));

/** Há horas para surfar, mas nenhuma tem previsão. É diferente de não haver mais horas. */
export function faltaPrevisao(horas, limites) {
  const uteis = horasUteis(horas, limites);
  return uteis.length > 0 && uteis.every(({ nota }) => nota === null);
}

/**
 * @param horas   [{hora: 0-23, nota: number|null}] de um único dia
 * @param limites {nascer, por, livres: [{inicio, fim}], agora}; `fim` é exclusivo e `agora` só existe hoje
 * @returns null | {inicio, fim, nota, melhorHora}; `fim` é exclusivo
 */
export function melhorJanela(horas, limites) {
  const uteis = new Map(
    horasUteis(horas, limites).filter(({ nota }) => nota !== null).map(({ hora, nota }) => [hora, nota]),
  );
  if (uteis.size === 0) return null;

  let melhorHora = null;
  for (const [hora, nota] of uteis) {
    if (melhorHora === null || nota > uteis.get(melhorHora)) melhorHora = hora;
  }
  const minimo = uteis.get(melhorHora) - QUEDA_MAXIMA;
  const serve = (h) => uteis.has(h) && uteis.get(h) >= minimo;

  let de = melhorHora;
  let ate = melhorHora;
  while (ate - de + 1 < DURACAO_MAXIMA) {
    const antes = serve(de - 1) ? uteis.get(de - 1) : -1;
    const depois = serve(ate + 1) ? uteis.get(ate + 1) : -1;
    if (antes < 0 && depois < 0) break;
    if (depois >= antes) ate += 1;
    else de -= 1;
  }
  return { inicio: de, fim: ate + 1, nota: uteis.get(melhorHora), melhorHora };
}
