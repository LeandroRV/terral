// Todos os picos no mapa, com a nota do dia. Os quadros vêm do OpenStreetMap; os marcadores funcionam sem eles.
import { PICOS } from '../dados/picos.js';
import { lerFavoritos } from '../favoritos.js';
import { lerFiltros } from '../filtros.js';
import { montarDestaques } from '../nucleo/destaques.js';
import { filtrar } from '../nucleo/filtros.js';
import { faixaDaNota, rotulo } from '../nucleo/nota.js';
import { afastar, moldura, noMundo, QUADRO } from '../nucleo/projecao.js';
import { lerPerfil } from '../perfil.js';
import { chips, ligarFiltros, SEM_RESULTADO } from './chips.js';
import { avisoDeConexao, avisoDeTendencia, centralizarDia, decimal, diasValidos, estadoDosDados, inteiro, ligarAtualizar, metros, ranquear, seletorDeDias, selo } from './comum.js';

const ZOOM = { min: 11, max: 13 };
const FOLGA = 120;
const DISTANCIA = 34; // entre marcadores, em pixels
// Fica guardado enquanto o app está aberto, para o "Voltar" cair no mesmo lugar.
const estado = { zoom: ZOOM.min, pico: null, centro: null };

export function telaMapa(tela, dados, diaPedido) {
  const perfil = lerPerfil();
  const favoritos = lerFavoritos();
  const dias = diasValidos(dados.picos[PICOS[0].id].dias);
  if (dias.length === 0) {
    tela.innerHTML = `<section class="aviso"><h1>Previsão vencida</h1><p>Conecte à internet para buscar uma nova.</p></section>${avisoDeConexao(dados)}${estadoDosDados(dados)}`;
    ligarAtualizar(tela);
    return;
  }
  const filtros = lerFiltros();
  const porDia = new Map(dias.map((d) => [d.data, filtrar(ranquear(dados, d.data, perfil), filtros, favoritos)]));
  const melhorDo = (data) => montarDestaques(porDia.get(data), favoritos).find((d) => d.melhorDoDia)?.analise;
  let data = dias.some((d) => d.data === diaPedido) ? diaPedido : dias[0].data;
  // Quando hoje já acabou, abre em amanhã, como na lista.
  if (!diaPedido && porDia.get(data).length > 0 && !porDia.get(data).some((a) => a.janela || a.semPrevisao) && dias[1]) data = dias[1].data;
  const analises = new Map(porDia.get(data).map((a) => [a.pico.id, a]));
  // O filtro pode ter tirado o pico escolhido: mostra o melhor dos que ficaram.
  const trocou = estado.pico !== null && analises.size > 0 && !analises.has(estado.pico);
  if (!analises.has(estado.pico)) estado.pico = melhorDo(data)?.pico.id ?? porDia.get(data)[0]?.pico.id ?? estado.pico;

  tela.innerHTML = `
    <h1 class="so-leitor">Mapa dos picos</h1>
    ${avisoDeConexao(dados)}
    ${seletorDeDias(dias, data, '/mapa', (d) => melhorDo(d)?.janela.nota ?? null)}
    ${avisoDeTendencia(data)}
    ${chips(filtros, perfil)}
    ${analises.size === 0 ? SEM_RESULTADO : ''}
    <div class="mapa-geral" ${analises.size === 0 ? 'hidden' : ''}>
      <div class="mapa-rolagem" tabindex="0" role="group" aria-label="Mapa com a nota de cada pico"><div class="mapa-chao"></div></div>
      <div class="mapa-zoom"><button type="button" data-zoom="1" aria-label="Aproximar">+</button><button type="button" data-zoom="-1" aria-label="Afastar">−</button></div>
      <p class="mapa-credito">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></p>
    </div>
    <div class="mapa-cartao" role="status"></div>
    ${estadoDosDados(dados)}`;

  ligarAtualizar(tela);
  centralizarDia(tela);
  ligarFiltros(tela, () => telaMapa(tela, dados, diaPedido ?? (data === dias[0].data ? null : data)));
  if (analises.size === 0) return;

  const rolagem = tela.querySelector('.mapa-rolagem');
  const chao = tela.querySelector('.mapa-chao');
  let quadro;
  let postos = new Set();

  const pintarQuadros = () => {
    const daqui = (v) => Math.floor(v / QUADRO);
    for (let c = daqui(quadro.x + rolagem.scrollLeft); c <= daqui(quadro.x + rolagem.scrollLeft + rolagem.clientWidth); c += 1) {
      for (let l = daqui(quadro.y + rolagem.scrollTop); l <= daqui(quadro.y + rolagem.scrollTop + rolagem.clientHeight); l += 1) {
        const id = `${estado.zoom}/${c}/${l}`;
        if (postos.has(id)) continue;
        postos.add(id);
        const img = new Image(QUADRO, QUADRO);
        img.alt = '';
        img.draggable = false;
        img.style.cssText = `left:${c * QUADRO - quadro.x}px;top:${l * QUADRO - quadro.y}px`;
        img.addEventListener('error', () => { img.remove(); postos.delete(id); });
        img.src = `https://tile.openstreetmap.org/${id}.png`;
        chao.prepend(img);
      }
    }
  };
  const centralizar = (ponto) => {
    const p = noMundo(ponto, estado.zoom);
    rolagem.scrollLeft = p.x - quadro.x - rolagem.clientWidth / 2;
    rolagem.scrollTop = p.y - quadro.y - rolagem.clientHeight / 2;
  };
  const guardarCentro = () => {
    // Fração da moldura: vale para qualquer zoom.
    estado.centro = { x: (rolagem.scrollLeft + rolagem.clientWidth / 2 - FOLGA) / (quadro.largura - 2 * FOLGA), y: (rolagem.scrollTop + rolagem.clientHeight / 2 - FOLGA) / (quadro.altura - 2 * FOLGA) };
  };
  const desenhar = () => {
    const pontos = PICOS.map((pico) => ({ pico, ...noMundo(pico.praia, estado.zoom) }));
    quadro = moldura(pontos, FOLGA);
    postos = new Set();
    chao.style.cssText = `width:${quadro.largura}px;height:${quadro.altura}px`;
    // A moldura é a de todos os picos, para o mapa não pular quando o filtro muda.
    const marcas = afastar(pontos.filter(({ pico }) => analises.has(pico.id)), DISTANCIA);
    const em = (v, eixo) => (v - quadro[eixo]).toFixed(1);
    chao.innerHTML = `<svg width="${quadro.largura}" height="${quadro.altura}" aria-hidden="true">${marcas.map((m) => `
        <path d="M${em(m.x, 'x')} ${em(m.y, 'y')}L${em(m.mx, 'x')} ${em(m.my, 'y')}"/><circle cx="${em(m.x, 'x')}" cy="${em(m.y, 'y')}" r="3.5"/>`).join('')}</svg>
      ${marcas.map(({ pico, mx, my }) => {
    const nota = analises.get(pico.id).janela?.nota ?? null;
    return `<button type="button" class="marca-pico selo ${nota === null ? '' : `f${faixaDaNota(nota)}`}" data-pico="${pico.id}" style="left:${em(mx, 'x')}px;top:${em(my, 'y')}px"
        aria-label="${pico.nome}, ${nota === null ? 'sem nota' : `nota ${decimal(nota)}, ${rotulo(nota)}`}">${decimal(nota)}</button>`;
  }).join('')}`;
    for (const b of tela.querySelectorAll('[data-zoom]')) {
      b.disabled = estado.zoom + Number(b.dataset.zoom) > ZOOM.max || estado.zoom + Number(b.dataset.zoom) < ZOOM.min;
    }
    escolher(estado.pico);
  };
  const escolher = (id) => {
    estado.pico = id;
    for (const b of chao.querySelectorAll('.marca-pico')) b.setAttribute('aria-pressed', b.dataset.pico === id);
    const { pico, janela, melhor, acima, semPrevisao } = analises.get(id);
    const avisos = [acima ? 'Acima do seu nível' : '', pico.trilha === 'longa' ? 'Trilha longa' : ''].filter(Boolean).join(' · ');
    tela.querySelector('.mapa-cartao').innerHTML = `<a href="#/pico/${id}?dia=${data}"><span><strong>${pico.nome}</strong>
      <span>${janela ? `${janela.inicio}h às ${janela.fim}h · ${metros(melhor.avaliacao.altura)} · ${melhor.avaliacao.vento} ${inteiro(melhor.vento, ' km/h')}` : semPrevisao ? 'Sem previsão para este dia' : 'Sem horário livre com luz'}</span>
      ${avisos ? `<span class="acima">${avisos}</span>` : ''}</span>${selo(janela?.nota ?? null)}<span class="ver">Ver pico</span></a>`;
  };
  const irPara = ({ x, y }) => {
    rolagem.scrollLeft = FOLGA + x * (quadro.largura - 2 * FOLGA) - rolagem.clientWidth / 2;
    rolagem.scrollTop = FOLGA + y * (quadro.altura - 2 * FOLGA) - rolagem.clientHeight / 2;
  };

  desenhar();
  if (estado.centro && !trocou) irPara(estado.centro);
  else centralizar(PICOS.find((p) => p.id === estado.pico).praia);
  pintarQuadros();

  rolagem.addEventListener('scroll', () => { guardarCentro(); pintarQuadros(); }, { passive: true });
  chao.addEventListener('click', (e) => {
    const marca = e.target.closest('[data-pico]');
    if (marca) escolher(marca.dataset.pico);
  });
  tela.querySelector('.mapa-zoom').addEventListener('click', (e) => {
    const passo = Number(e.target.closest('[data-zoom]')?.dataset.zoom ?? 0);
    if (!passo) return;
    guardarCentro();
    const { centro } = estado;
    estado.zoom += passo;
    desenhar();
    irPara(centro);
    pintarQuadros();
  });
  // Com o dedo, a rolagem é do próprio navegador; com o mouse, arrastar.
  rolagem.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons !== 1) return;
    rolagem.scrollLeft -= e.movementX;
    rolagem.scrollTop -= e.movementY;
  });
}
