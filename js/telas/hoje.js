import { PICOS } from '../dados/picos.js';
import { lerFavoritos } from '../favoritos.js';
import { lerFiltros } from '../filtros.js';
import { montarDestaques, NOTA_QUE_VALE } from '../nucleo/destaques.js';
import { filtrar } from '../nucleo/filtros.js';
import { rotulo, rumo } from '../nucleo/nota.js';
import { lerPerfil } from '../perfil.js';
import { chips, ligarFiltros, SEM_RESULTADO } from './chips.js';
import { avisoDeConexao, avisoDeTendencia, carta, centralizarDia, decimal, diasValidos, ESTRELA, estadoDosDados, inteiro, ligarAtualizar, mareNaHora, metros, nomeDoDia, ranquear, seletorDeDias, selo, ventoPorExtenso } from './comum.js';

const frase = (motivos) => `${motivos.join(', ').replace(/^./, (l) => l.toUpperCase())}.`;
const semJanela = (semPrevisao) => (semPrevisao ? 'Sem previsão para este dia.' : 'Sem horário livre com luz neste dia.');

export function telaHoje(tela, dados, diaPedido) {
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
  const notaDoDia = (data) => {
    const [primeiro] = montarDestaques(porDia.get(data), favoritos);
    return primeiro?.melhorDoDia ? primeiro.analise.janela.nota : null;
  };

  let data = dias.some((d) => d.data === diaPedido) ? diaPedido : dias[0].data;
  let analises = porDia.get(data);
  // Quando hoje já acabou e ninguém escolheu o dia, abre em amanhã.
  if (!diaPedido && analises.length > 0 && !analises.some((a) => a.janela || a.semPrevisao) && dias[1]) {
    data = dias[1].data;
    analises = porDia.get(data);
  }

  const destaques = montarDestaques(analises, favoritos);
  // O melhor do dia já está no cartão: a lista segue com os outros.
  const melhor = destaques.find((d) => d.melhorDoDia)?.analise;
  const outros = analises.filter((a) => a !== melhor);

  tela.innerHTML = `
    ${avisoDeConexao(dados)}
    ${seletorDeDias(dias, data, '/', notaDoDia)}
    ${avisoDeTendencia(data)}
    ${chips(filtros, perfil)}
    ${analises.length === 0 ? SEM_RESULTADO : carrossel(destaques, data, analises.some((a) => a.semPrevisao))}
    ${outros.length === 0 ? '' : `<section><h2>${melhor ? 'Outros picos' : 'Picos'}</h2>
      <ol class="ranking">${outros.map((a) => linha(a, data, favoritos.includes(a.pico.id))).join('')}</ol>
      ${outros.some((a) => !a.pico.confirmado) ? `<p class="nota-de-rodape">${ESTIMADA} Ficha estimada: a nota é menos segura.</p>` : ''}</section>`}
    ${estadoDosDados(dados)}`;
  ligarAtualizar(tela);
  ligarCarrossel(tela);
  centralizarDia(tela);
  ligarFiltros(tela, () => telaHoje(tela, dados, diaPedido ?? (data === dias[0].data ? null : data)));
}

const ESTIMADA = '<svg class="estimada" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M6.500 13.500q2.750-5 5.500-1.500t5.500-1.500"/></svg>';

function carrossel(destaques, data, semPrevisao) {
  if (destaques.length === 0 && semPrevisao) {
    return `<section class="destaque vazio"><h1>${nomeDoDia(data)}: sem previsão</h1>
      <p>A Open-Meteo não trouxe os dados deste dia. Veja outro dia ou atualize mais tarde.</p></section>`;
  }
  if (destaques.length === 0) {
    return `<section class="destaque vazio"><h1>${nomeDoDia(data)}: sem horário para surfar</h1>
      <p>Não há mais horas com luz dentro dos seus horários. Veja outro dia ou <a href="#/perfil">mude seus horários</a>.</p></section>`;
  }
  const cartoes = destaques.map((d, i) => `<li>${destaque(d, data, i === 0)}</li>`).join('');
  if (destaques.length === 1) return `<ul class="carrossel unico" aria-label="Destaque">${cartoes}</ul>`;
  return `<section aria-label="Destaques">
    <ul class="carrossel">${cartoes}</ul>
    <div class="pontos">${destaques.map(({ analise }, i) => `
      <button type="button" aria-label="Mostrar ${analise.pico.nome}" ${i === 0 ? 'aria-current="true"' : ''}></button>`).join('')}</div>
  </section>`;
}

/** Onda, vento e maré no melhor horário. A onda vem primeiro e maior. */
function numeros(horas, h) {
  const mare = mareNaHora(horas, h.hora);
  return `<dl class="numeros">
    <div class="onda"><dt>Onda às ${h.hora}h</dt><dd><strong>${metros(h.avaliacao.altura)}</strong> ${inteiro(h.avaliacao.periodo, ' s')}, de ${rumo(h.direcao)}</dd></div>
    <div><dt>Vento</dt><dd><strong>${inteiro(h.vento, ' km/h')}</strong> ${h.tipoVento}, de ${rumo(h.ventoDirecao)}</dd></div>
    <div><dt>Maré</dt><dd>${mare ? `<strong>${mare.altura}</strong> ${mare.sentido ?? ''}` : 'sem previsão'}</dd></div></dl>`;
}

/** Como está neste momento, quando ainda há luz e não é a própria melhor hora. */
const situacaoAgora = ({ agora, comLuz, melhor }) => (!agora?.avaliacao || !comLuz || agora === melhor ? '' : `
  <p class="neste-momento"><strong>Agora, ${agora.hora}h</strong> ${selo(agora.nota)} onda de ${metros(agora.avaliacao.altura)}, vento ${ventoPorExtenso(agora)}</p>`);

function destaque({ analise, melhorDoDia, favorito }, data, primeiro) {
  const { pico, horas, janela, melhor, semPrevisao, acima } = analise;
  const titulo = primeiro ? 'h1' : 'h2';
  const vale = !melhorDoDia || janela.nota >= NOTA_QUE_VALE;
  const nomes = [favorito ? 'favorito' : '', melhorDoDia && vale ? 'melhor do dia' : ''].filter(Boolean).join(' e ');
  const papel = nomes && `${favorito ? `${ESTRELA} ` : ''}${nomes[0].toUpperCase()}${nomes.slice(1)}`;
  const texto = janela
    ? `${vale ? '' : `O menos ruim é ${pico.nome}. `}${frase(melhor.avaliacao.motivos)}`
    : semJanela(semPrevisao);
  return `
    <a class="destaque" href="#/pico/${pico.id}?dia=${data}">
      <div>
        ${papel ? `<p class="papel">${papel}</p>` : ''}
        <${titulo}>${vale ? pico.nome : 'Nenhum pico empolga'}</${titulo}>
        ${janela ? `<p class="faixa">${janela.inicio}h às ${janela.fim}h</p>` : ''}
      </div>
      <div class="destaque-lado">${carta(pico, melhor, 88)}
        ${janela ? `<p><strong>${decimal(janela.nota)}</strong> ${rotulo(janela.nota)}</p>` : ''}</div>
      ${acima ? '<p class="acima">Acima do seu nível</p>' : ''}
      ${janela ? numeros(horas, melhor) : ''}
      ${situacaoAgora(analise)}
      <p class="motivos">${texto}${pico.confirmado ? '' : ' <em>Ficha a confirmar.</em>'}</p>
    </a>`;
}

function ligarCarrossel(tela) {
  const trilho = tela.querySelector('.carrossel');
  const pontos = [...tela.querySelectorAll('.pontos button')];
  if (pontos.length === 0) return;
  const inicio = (i) => trilho.children[i].offsetLeft - trilho.children[0].offsetLeft;

  pontos.forEach((ponto, i) => ponto.addEventListener('click', () => trilho.scrollTo({ left: inicio(i) })));
  trilho.addEventListener('scroll', () => {
    const noFim = trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 2;
    const atual = noFim ? pontos.length - 1 : pontos.reduce(
      (m, _, i) => (Math.abs(inicio(i) - trilho.scrollLeft) < Math.abs(inicio(m) - trilho.scrollLeft) ? i : m), 0);
    pontos.forEach((ponto, i) => (i === atual ? ponto.setAttribute('aria-current', 'true') : ponto.removeAttribute('aria-current')));
  }, { passive: true });
}

function linha({ pico, horas, janela, melhor, km, semPrevisao, acima }, data, favorito) {
  const mare = janela && mareNaHora(horas, melhor.hora);
  const detalhe = janela
    ? [`<b class="onda">${metros(melhor.avaliacao.altura)}</b>`, inteiro(melhor.avaliacao.periodo, ' s'), ventoPorExtenso(melhor), ...(mare ? [`maré ${mare.altura}${mare.sentido ? ` ${mare.sentido}` : ''}`] : [])]
    : [semJanela(semPrevisao)];
  if (km !== null) detalhe.push(`${km} km`);
  const avisos = [acima ? 'Acima do seu nível' : '', pico.trilha === 'longa' ? 'Trilha longa' : ''].filter(Boolean);
  return `<li><a href="#/pico/${pico.id}?dia=${data}">
    ${carta(pico, melhor, 44)}
    <span class="ranking-nome"><strong>${pico.nome}${favorito ? ` ${ESTRELA}<span class="so-leitor">, favorito</span>` : ''}${pico.confirmado ? '' : ` ${ESTIMADA}<span class="so-leitor">, ficha estimada</span>`}</strong>
      <span>${detalhe.join(' · ')}</span>
      ${avisos.length ? `<span class="acima">${avisos.join(' · ')}</span>` : ''}</span>
    <span class="ranking-nota">${selo(janela?.nota ?? null)}
      <span>${janela ? `${janela.inicio}h–${janela.fim}h` : ''}</span></span>
  </a></li>`;
}
