import { avaliar, faixaDaNota, rotulo, rumo, tipoDeVento } from '../nucleo/nota.js';
import { faltaPrevisao, melhorJanela, temLuz } from '../nucleo/janela.js';
import { sentido } from '../nucleo/mare.js';
import { acimaDoNivel, podeDestacar } from '../nucleo/nivel.js';
import { PICOS } from '../dados/picos.js';
import { distancia, horarios } from '../perfil.js';
import { agoraEmFloripa } from '../dados/api.js';

export const metros = (v) => (v === null ? '–' : `${v.toFixed(1).replace('.', ',')} m`);
export const decimal = (v) => (v === null ? '–' : v.toFixed(1).replace('.', ','));
export const inteiro = (v, unidade = '') => (v === null ? '–' : `${Math.round(v)}${unidade}`);

export function nomeDoDia(data, curto = false) {
  const passo = passoDoDia(data);
  if (passo === 0) return 'Hoje';
  if (passo === 1) return 'Amanhã';
  const nome = new Intl.DateTimeFormat('pt-BR', { weekday: curto ? 'short' : 'long', timeZone: 'UTC' })
    .format(new Date(`${data}T12:00:00Z`)).replace('.', '');
  return `${nome} ${Number(data.slice(8))}`;
}

/** Dias de hoje em diante. A previsão guardada pode ter dias que já passaram. */
export const diasValidos = (dias) => dias.filter((d) => d.data >= agoraEmFloripa().data);

/** Avalia todas as horas de um pico em um dia e acha a melhor janela. */
export function analisar(pico, dia, perfil) {
  const agora = agoraEmFloripa();
  const horas = dia.horas.map((h) => {
    const avaliacao = avaliar(h, pico, perfil);
    // O tipo do vento independe das ondas: vale mesmo quando falta a nota.
    const tipoVento = h.ventoDirecao === null ? null : tipoDeVento(h.ventoDirecao, pico.terral);
    return { ...h, avaliacao, tipoVento, nota: avaliacao?.valor ?? null };
  });
  const limites = {
    nascer: dia.nascer, por: dia.por, livres: horarios(perfil, dia.data),
    agora: dia.data === agora.data ? agora.hora : null,
  };
  const janela = melhorJanela(horas, limites);
  const melhor = janela ? horas.find((h) => h.hora === janela.melhorHora) : null;
  const nesteMomento = dia.data === agora.data ? horas.find((h) => h.hora === agora.hora) ?? null : null;
  return { pico, horas, janela, melhor, agora: nesteMomento, comLuz: temLuz(agora.hora, dia.nascer, dia.por), acima: acimaDoNivel(pico, perfil), podeDestacar: podeDestacar(pico, perfil), semPrevisao: faltaPrevisao(horas, limites) };
}

/** Maré na hora pedida: { altura, sentido }, ou null sem previsão. */
export function mareNaHora(horas, hora) {
  const mares = horas.map((h) => h.mare);
  return mares[hora] === null ? null : { altura: metros(mares[hora]), sentido: sentido(mares, hora) };
}
/** "terral 16 km/h de NNO" */
export const ventoPorExtenso = (h) => `${h.tipoVento ?? ''} ${inteiro(h.vento, ' km/h')}${h.ventoDirecao === null ? '' : ` de ${rumo(h.ventoDirecao)}`}`.trim();

const PESO_DA_DISTANCIA = 0.015; // pontos por km, só para ordenar
const ordem = (a) => (a.janela ? a.janela.nota - PESO_DA_DISTANCIA * (a.km ?? 0) : -1);

/** Todos os picos analisados em um dia, do melhor para o pior. */
export const ranquear = (dados, data, perfil) => PICOS
  .map((pico) => ({
    ...analisar(pico, dados.picos[pico.id].dias.find((d) => d.data === data), perfil),
    km: distancia(perfil, pico),
  }))
  .sort((a, b) => ordem(b) - ordem(a));

export const selo = (nota) => `<span class="selo ${nota === null ? '' : `f${faixaDaNota(nota)}`}">${decimal(nota)}</span>`;

/** @param notaDoDia (data) => melhor nota do dia, ou null */
export const seletorDeDias = (dias, escolhido, base, notaDoDia) => `
  <nav class="dias" aria-label="Dia da previsão">
    ${dias.map((d) => {
    const nota = notaDoDia(d.data);
    return `<a href="#${base}?dia=${d.data}" class="${ehTendencia(d.data) ? 'longe' : ''}" ${d.data === escolhido ? 'aria-current="date"' : ''}>${nomeDoDia(d.data, true)}
      ${selo(nota)}<span class="so-leitor">${nota === null ? 'sem nota' : rotulo(nota)}</span></a>`;
  }).join('')}
  </nav>`;

const DIAS_CONFIAVEIS = 5;
const passoDoDia = (data) => Math.round((Date.parse(data) - Date.parse(agoraEmFloripa().data)) / 864e5);
/** Longe de hoje, a previsão indica só a direção das coisas. */
export const ehTendencia = (data) => passoDoDia(data) >= DIAS_CONFIAVEIS;
export const avisoDeTendencia = (data) => (ehTendencia(data)
  ? '<p class="tendencia"><strong>Tendência.</strong> Este dia está longe, e a previsão ainda pode mudar bastante.</p>' : '');

const momento = (em) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(em);
function idade(em) {
  const horas = Math.floor((Date.now() - em) / 36e5);
  if (horas < 1) return 'há menos de 1 hora';
  if (horas < 48) return `há ${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  return `há ${Math.floor(horas / 24)} dias`;
}

/** Previsão velha muda a decisão de sair: o aviso vem antes de tudo. */
export const avisoDeConexao = ({ em, antiga }) => (antiga ? `<div class="sem-conexao" role="status">
  <p><strong>Não deu para atualizar.</strong> Previsão de ${momento(em)}, ${idade(em)}.</p>
  <button type="button" data-atualizar>Atualizar</button></div>` : '');

export const estadoDosDados = ({ em, antiga }) => (antiga ? '' : `<p class="estado">Previsão de ${momento(em)}.
  <button type="button" class="ligacao" data-atualizar>Atualizar</button></p>`);

export const ligarAtualizar = (tela) => tela.querySelector('[data-atualizar]')
  ?.addEventListener('click', () => tela.dispatchEvent(new CustomEvent('terral:atualizar')));

/**
 * A praia vista de cima, norte para cima: a terra, a ondulação chegando e o vento.
 * É a geometria que decide a nota.
 */
export function carta(pico, hora, tamanho = 72) {
  // O vento terral vem da terra: a terra fica do lado de onde ele sopra.
  const vento = hora?.avaliacao?.vento;
  const ondas = hora && hora.direcao !== null ? `
    <g transform="rotate(${hora.direcao} 50 50)" class="carta-onda">
      <path d="M36 12q14 9 28 0M38 23q12 8 24 0M41 34q9 6 18 0"/></g>` : '';
  const seta = hora && hora.ventoDirecao !== null ? `
    <g transform="rotate(${hora.ventoDirecao} 50 50)" class="carta-vento ${vento ?? ''}">
      <path d="M50 8V56M42 47l8 10 8-10"/></g>` : '';
  return `<svg class="carta" viewBox="0 0 100 100" width="${tamanho}" height="${tamanho}" aria-hidden="true">
    <circle class="carta-mar" cx="50" cy="50" r="48"/>
    <path class="carta-terra" d="M2 50a48 48 0 0 1 96 0q-24-9-48 0t-48 0z" transform="rotate(${pico.terral} 50 50)"/>
    ${ondas}${seta}</svg>`;
}

export const ESTRELA = `<svg class="estrela" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
  <path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7L2.500 9.500l6.600-.8z"/></svg>`;

/** Mostra o dia escolhido na faixa de dias sem mexer na rolagem da página. */
export function centralizarDia(tela) {
  const faixa = tela.querySelector('.dias');
  const dia = faixa?.querySelector('[aria-current]');
  if (dia) faixa.scrollLeft = dia.offsetLeft - faixa.offsetLeft - (faixa.clientWidth - dia.offsetWidth) / 2;
}
