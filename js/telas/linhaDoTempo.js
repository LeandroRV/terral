// Nota, onda, vento e maré na mesma linha de horas.
import { extremos } from '../nucleo/mare.js';
import { faixaDaNota } from '../nucleo/nota.js';
import { decimal, metros } from './comum.js';

const L = 336;
const A = 336;
const PASSO = L / 24;
const PLOT = 46;
const TRILHAS = { nota: 40, onda: 118, vento: 192, mare: 266 }; // topo de cada desenho
const naHora = (hora) => hora * PASSO; // hora com fração, do relógio
const meio = (hora) => (hora + 0.5) * PASSO; // centro do quadro daquela hora

export const relogio = (hora) => `${Math.floor(hora)}h${hora % 1 ? '30' : ''}`;
const doRelogio = (iso) => ({ hora: Number(iso.slice(11, 13)) + Number(iso.slice(14, 16)) / 60, texto: `${Number(iso.slice(11, 13))}h${iso.slice(14, 16)}` });

const titulo = (topo, nome, detalhe) => `<text class="nome" x="0" y="${topo - 8}">${nome}</text>
  <text x="${L}" y="${topo - 8}" text-anchor="end">${detalhe}</text>
  <line class="base" x1="0" x2="${L}" y1="${topo + PLOT}" y2="${topo + PLOT}"/>`;

function trilha(topo, nome, valores, detalhe, desenhar, { minimo = 0, maximo = null } = {}) {
  const validos = valores.filter((v) => v !== null);
  if (validos.length === 0) return titulo(topo, nome, 'sem previsão');
  const min = Math.min(minimo, ...validos);
  const max = maximo ?? Math.max(...validos, min + 0.1);
  const y = (v) => topo + PLOT - ((v - min) / (max - min)) * PLOT;
  return titulo(topo, nome, detalhe(validos)) + desenhar(y, topo + PLOT);
}

const barras = (valores, classe) => (y, base) => valores.map((v, h) => (v === null ? '' :
  `<rect class="${classe(v, h)}" x="${(meio(h) - 5).toFixed(1)}" width="10" rx="2" y="${y(v).toFixed(1)}" height="${Math.max(1, base - y(v)).toFixed(1)}"/>`)).join('');

const linha = (valores) => (y) => {
  let caneta = 'M';
  return `<path class="linha" d="${valores.map((v, h) => {
    if (v === null) { caneta = 'M'; return ''; }
    const trecho = `${caneta}${meio(h).toFixed(1)} ${y(v).toFixed(1)}`;
    caneta = 'L';
    return trecho;
  }).join('')}"/>`;
};

const amostra = (tipo) => `<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><rect class="vento-${tipo}" x="1" y="1" width="12" height="12" rx="2"/></svg>`;

export function linhaDoTempo(horas, { nascer, por }, janela, agora = null) {
  const notas = horas.map((h) => h.nota);
  const ondas = horas.map((h) => h.avaliacao?.altura ?? null);
  const ventos = horas.map((h) => h.vento);
  const mares = horas.map((h) => h.mare);
  const [sol, ocaso] = [doRelogio(nascer), doRelogio(por)];

  const marcasDaMare = (y) => extremos(mares).map(({ tipo, hora, valor }) => {
    const x = Math.min(L - 16, Math.max(16, meio(hora)));
    return `<circle class="extremo" cx="${meio(hora).toFixed(1)}" cy="${y(valor).toFixed(1)}" r="3"/>
      <text class="forte" x="${x.toFixed(1)}" y="${(y(valor) + (tipo === 'cheia' ? 16 : -8)).toFixed(1)}" text-anchor="middle">${relogio(hora)}</text>`;
  }).join('');

  return `<svg class="tempo" viewBox="0 0 ${L} ${A}" aria-hidden="true">
    <defs><pattern id="hachura" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect class="h-fundo" width="5" height="5"/><rect class="h-risco" width="2" height="5"/></pattern></defs>
    <rect class="noite" x="0" width="${naHora(sol.hora)}" y="16" height="${A - 36}"/>
    <rect class="noite" x="${naHora(ocaso.hora)}" width="${L - naHora(ocaso.hora)}" y="16" height="${A - 36}"/>
    <text x="${naHora(sol.hora)}" y="11" text-anchor="middle">nasce ${sol.texto}</text>
    <text x="${Math.min(L - 32, naHora(ocaso.hora))}" y="11" text-anchor="middle">põe ${ocaso.texto}</text>
    ${trilha(TRILHAS.nota, 'Nota', notas, (v) => `máx. ${decimal(Math.max(...v))}`, barras(notas, (v) => `nota-${faixaDaNota(v)}`), { maximo: 10 })}
    ${janela ? `<rect class="janela" x="${naHora(janela.inicio)}" width="${naHora(janela.fim - janela.inicio)}" y="${TRILHAS.nota + PLOT + 3}" height="5" rx="2.5"/>` : ''}
    ${trilha(TRILHAS.onda, 'Onda na praia', ondas, (v) => `máx. ${metros(Math.max(...v))}`, linha(ondas))}
    ${trilha(TRILHAS.vento, 'Vento', ventos, (v) => `máx. ${Math.round(Math.max(...v))} km/h`, barras(ventos, (_, h) => `vento-${horas[h].tipoVento ?? 'sem'}`))}
    ${trilha(TRILHAS.mare, 'Maré aproximada', mares, (v) => `${metros(Math.min(...v))} a ${metros(Math.max(...v))}`, (y) => linha(mares)(y) + marcasDaMare(y))}
    ${[0, 6, 12, 18].map((h) => `<text x="${meio(h)}" y="${A - 6}" text-anchor="middle">${h}h</text>`).join('')}
    ${agora === null ? '' : `${Object.values(TRILHAS).map((topo) => `<rect class="passou" width="${naHora(agora)}" y="${topo - 1}" height="${PLOT + 1}"/>`).join('')}
    <path class="agora" d="M${naHora(agora)} 16V${A - 20}"/>`}
    <rect class="cursor" width="${PASSO}" y="16" height="${A - 36}" rx="3"/></svg>
    <ul class="legenda">${agora === null ? '' : '<li><i class="agora"></i>Agora</li>'}<li><i class="janela"></i>Melhor janela</li><li>${amostra('terral')}Terral</li><li>${amostra('lateral')}Lateral</li><li>${amostra('maral')}Maral</li></ul>`;
}

/** Liga o toque no desenho e as setas do teclado (pelo controle invisível) à hora escolhida. */
export function ligarLinhaDoTempo(area, mostrar) {
  const controle = area.querySelector('input');
  const svg = area.querySelector('.tempo');
  const cursor = svg.querySelector('.cursor');
  const atualizar = () => {
    cursor.setAttribute('x', naHora(Number(controle.value)));
    controle.setAttribute('aria-valuetext', mostrar(Number(controle.value)));
  };
  const apontar = (e) => {
    if (e.type === 'pointermove' && e.pointerType !== 'mouse' && e.buttons === 0) return;
    const caixa = svg.getBoundingClientRect();
    const hora = Math.min(23, Math.max(0, Math.floor(((e.clientX - caixa.left) / caixa.width) * 24)));
    if (hora === Number(controle.value)) return;
    controle.value = hora;
    atualizar();
  };
  controle.addEventListener('input', atualizar);
  svg.addEventListener('click', apontar);
  svg.addEventListener('pointermove', apontar);
  atualizar();
  return (hora) => { controle.value = hora; atualizar(); };
}
