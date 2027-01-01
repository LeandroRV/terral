import { PICOS } from '../dados/picos.js';
import { lerFavoritos } from '../favoritos.js';
import { montarDestaques, NOTA_QUE_VALE } from '../nucleo/destaques.js';
import { rotulo } from '../nucleo/nota.js';
import { distancia, lerPerfil } from '../perfil.js';
import { analisar, avisoDeConexao, avisoDeTendencia, carta, centralizarDia, decimal, diasValidos, ESTRELA, estadoDosDados, inteiro, ligarAtualizar, metros, nomeDoDia, seletorDeDias } from './comum.js';

const PESO_DA_DISTANCIA = 0.015; // pontos por km, só para ordenar

const frase = (motivos) => `${motivos.join(', ').replace(/^./, (l) => l.toUpperCase())}.`;
const semJanela = (semPrevisao) => (semPrevisao ? 'Sem previsão para este dia.' : 'Sem horário livre com luz neste dia.');
const ordem = (a) => (a.janela ? a.janela.nota - PESO_DA_DISTANCIA * (a.km ?? 0) : -1);

export function telaHoje(tela, dados, diaPedido) {
  const perfil = lerPerfil();
  const favoritos = lerFavoritos();
  const dias = diasValidos(dados.picos[PICOS[0].id].dias);
  if (dias.length === 0) {
    tela.innerHTML = `<section class="aviso"><h1>Previsão vencida</h1><p>Conecte à internet para buscar uma nova.</p></section>${avisoDeConexao(dados)}${estadoDosDados(dados)}`;
    ligarAtualizar(tela);
    return;
  }

  const analisarTodos = (data) => PICOS
    .map((pico) => ({
      ...analisar(pico, dados.picos[pico.id].dias.find((d) => d.data === data), perfil),
      km: distancia(perfil, pico),
    }))
    .sort((a, b) => ordem(b) - ordem(a));

  let data = dias.some((d) => d.data === diaPedido) ? diaPedido : dias[0].data;
  let analises = analisarTodos(data);
  // Quando hoje já acabou e ninguém escolheu o dia, abre em amanhã.
  if (!diaPedido && !analises.some((a) => a.janela || a.semPrevisao) && dias[1]) {
    data = dias[1].data;
    analises = analisarTodos(data);
  }

  const grupo = (titulo, regiao) => `
    <section><h2>${titulo}</h2><ol class="ranking">
      ${analises.filter((a) => a.pico.regiao === regiao).map((a) => linha(a, data, favoritos.includes(a.pico.id))).join('')}
    </ol></section>`;

  tela.innerHTML = `
    ${avisoDeConexao(dados)}
    ${seletorDeDias(dias, data, '/')}
    ${avisoDeTendencia(data)}
    ${carrossel(montarDestaques(analises, favoritos), data, analises.some((a) => a.semPrevisao))}
    ${grupo('Florianópolis', 'floripa')}
    ${grupo('Região metropolitana', 'metropolitana')}
    ${estadoDosDados(dados)}`;
  ligarAtualizar(tela);
  ligarCarrossel(tela);
  centralizarDia(tela);
}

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

function destaque({ analise: { pico, janela, melhor, semPrevisao, acima }, melhorDoDia, favorito }, data, primeiro) {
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

function linha({ pico, janela, melhor, km, semPrevisao, acima }, data, favorito) {
  const detalhe = janela
    ? `${metros(melhor.avaliacao.altura)}, ${inteiro(melhor.avaliacao.periodo, ' s')}, vento ${melhor.avaliacao.vento} de ${inteiro(melhor.vento, ' km/h')}`
    : semJanela(semPrevisao);
  return `<li><a href="#/pico/${pico.id}?dia=${data}">
    ${carta(pico, melhor, 52)}
    <span class="ranking-nome"><strong>${pico.nome}${favorito ? ` ${ESTRELA}<span class="so-leitor">, favorito</span>` : ''}</strong>
      <span>${detalhe}</span>
      ${acima ? '<span class="acima">Acima do seu nível</span>' : ''}
      ${km === null ? '' : `<span>${km} km em linha reta</span>`}
      ${pico.confirmado ? '' : '<span class="a-confirmar">Ficha a confirmar</span>'}</span>
    <span class="ranking-nota"><strong>${janela ? decimal(janela.nota) : '–'}</strong>
      <span>${janela ? `${janela.inicio}h–${janela.fim}h` : ''}</span></span>
  </a></li>`;
}
