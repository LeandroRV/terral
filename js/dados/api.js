// Previsão da Open-Meteo. Grátis para uso não comercial, sem chave.
import { PICOS } from './picos.js';

const CHAVE = 'terral:previsao:v1';
const VALIDADE = 60 * 60 * 1000;
const DIAS = 10;
const FUSO = 'America/Sao_Paulo';

const ONDAS = ['wave_height', 'wave_direction', 'wave_period', 'swell_wave_height', 'swell_wave_period', 'sea_level_height_msl', 'sea_surface_temperature'];
const VENTO = ['wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m'];

const valor = (serie, i) => serie?.[i] ?? null;
const lista = (resposta) => (Array.isArray(resposta) ? resposta : [resposta]);
const chaveDoPonto = (ponto) => ponto.join(',');

/** Junta ondas e vento em { [idDoPico]: { dias: [{data, nascer, por, horas}] } }. */
export function montar(picos, pontos, ondas, vento) {
  const resultado = {};
  picos.forEach((pico, n) => {
    const mar = ondas[pontos.indexOf(chaveDoPonto(pico.mar))].hourly;
    const ar = vento[n];
    const indiceNoMar = new Map(mar.time.map((t, i) => [t, i]));

    const dias = ar.daily.time.map((data, d) => {
      const horas = [];
      ar.hourly.time.forEach((t, i) => {
        if (!t.startsWith(data)) return;
        const m = indiceNoMar.get(t);
        horas.push({
          hora: Number(t.slice(11, 13)),
          altura: valor(mar.wave_height, m),
          direcao: valor(mar.wave_direction, m),
          periodo: valor(mar.wave_period, m),
          swellAltura: valor(mar.swell_wave_height, m),
          swellPeriodo: valor(mar.swell_wave_period, m),
          mare: valor(mar.sea_level_height_msl, m),
          agua: valor(mar.sea_surface_temperature, m),
          vento: valor(ar.hourly.wind_speed_10m, i),
          ventoDirecao: valor(ar.hourly.wind_direction_10m, i),
          rajada: valor(ar.hourly.wind_gusts_10m, i),
        });
      });
      const mares = horas.map((h) => h.mare).filter((v) => v !== null);
      const min = Math.min(...mares);
      const max = Math.max(...mares);
      for (const h of horas) h.mareRelativa = h.mare === null || max === min ? null : (h.mare - min) / (max - min);
      return { data, nascer: ar.daily.sunrise[d], por: ar.daily.sunset[d], horas };
    });
    resultado[pico.id] = { dias };
  });
  return resultado;
}

async function buscar(url, parametros) {
  const resposta = await fetch(`${url}?${new URLSearchParams(parametros)}`);
  if (!resposta.ok) throw new Error(`A Open-Meteo respondeu ${resposta.status}`);
  return lista(await resposta.json());
}

async function baixar() {
  const pontos = [...new Set(PICOS.map((p) => chaveDoPonto(p.mar)))];
  const coordenadas = (pares) => ({
    latitude: pares.map((p) => p[0]).join(','),
    longitude: pares.map((p) => p[1]).join(','),
    timezone: FUSO,
    forecast_days: DIAS,
  });
  const [ondas, vento] = await Promise.all([
    buscar('https://marine-api.open-meteo.com/v1/marine', {
      ...coordenadas(pontos.map((p) => p.split(','))), hourly: ONDAS.join(','),
    }),
    buscar('https://api.open-meteo.com/v1/forecast', {
      ...coordenadas(PICOS.map((p) => p.praia)), hourly: VENTO.join(','), daily: 'sunrise,sunset',
    }),
  ]);
  return montar(PICOS, pontos, ondas, vento);
}

function lerCache() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    return salvo && PICOS.every((p) => salvo.picos[p.id]) ? salvo : null;
  } catch {
    return null;
  }
}

/** @returns {{picos, em: number, antiga: boolean}} antiga = não deu para atualizar */
export async function previsao({ forcar = false } = {}) {
  const salvo = lerCache();
  if (salvo && !forcar && Date.now() - salvo.em < VALIDADE) return { ...salvo, antiga: false };
  try {
    const nova = { picos: await baixar(), em: Date.now() };
    try { localStorage.setItem(CHAVE, JSON.stringify(nova)); } catch { /* sem espaço: segue sem cache */ }
    return { ...nova, antiga: false };
  } catch (erro) {
    if (salvo) return { ...salvo, antiga: true };
    throw erro;
  }
}

/** Data e hora atuais em Florianópolis, seja qual for o fuso do aparelho. */
export function agoraEmFloripa(instante = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(instante).map(({ type, value }) => [type, value]),
  );
  return { data: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) };
}
