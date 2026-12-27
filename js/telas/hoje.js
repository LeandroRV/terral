import { PICOS } from '../dados/picos.js';
import { rotulo } from '../nucleo/nota.js';
import { distancia, lerPerfil } from '../perfil.js';
import { analisar, carta, decimal, diasValidos, estadoDosDados, inteiro, ligarAtualizar, metros, nomeDoDia, seletorDeDias } from './comum.js';

const PESO_DA_DISTANCIA = 0.015; // pontos por km, só para ordenar

const frase = (motivos) => `${motivos.join(', ').replace(/^./, (l) => l.toUpperCase())}.`;
const ordem = (a) => (a.janela ? a.janela.nota - PESO_DA_DISTANCIA * (a.km ?? 0) : -1);

export function telaHoje(tela, dados, diaPedido) {
  const perfil = lerPerfil();
  const dias = diasValidos(dados.picos[PICOS[0].id].dias);
  if (dias.length === 0) {
    tela.innerHTML = `<section class="aviso"><h1>Previsão vencida</h1><p>Conecte à internet para buscar uma nova.</p></section>${estadoDosDados(dados)}`;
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
  if (!diaPedido && !analises[0].janela && dias[1]) {
    data = dias[1].data;
    analises = analisarTodos(data);
  }

  const grupo = (titulo, regiao) => `
    <section><h2>${titulo}</h2><ol class="ranking">
      ${analises.filter((a) => a.pico.regiao === regiao).map((a) => linha(a, data)).join('')}
    </ol></section>`;

  tela.innerHTML = `
    ${seletorDeDias(dias, data, '/')}
    ${destaque(analises[0], data)}
    ${grupo('Florianópolis', 'floripa')}
    ${grupo('Região metropolitana', 'metropolitana')}
    ${estadoDosDados(dados)}`;
  ligarAtualizar(tela);
  tela.querySelector('.dias [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function destaque({ pico, janela, melhor }, data) {
  if (!janela) {
    return `<section class="destaque vazio"><h1>${nomeDoDia(data)}: sem horário para surfar</h1>
      <p>Não há mais horas com luz dentro dos seus horários. Veja outro dia ou <a href="#/perfil">mude seus horários</a>.</p></section>`;
  }
  const vale = janela.nota >= 5;
  return `
    <a class="destaque" href="#/pico/${pico.id}?dia=${data}">
      <div>
        <h1>${vale ? pico.nome : 'Nenhum pico empolga'}</h1>
        <p class="faixa">${janela.inicio}h às ${janela.fim}h</p>
        <p>${vale ? "" : `O menos ruim é ${pico.nome}. `}${frase(melhor.avaliacao.motivos)}</p>
        ${pico.confirmado ? "" : "<p><em>Ficha a confirmar</em></p>"}
      </div>
      <div class="destaque-lado">${carta(pico, melhor, 112)}
        <p><strong>${decimal(janela.nota)}</strong> ${rotulo(janela.nota)}</p></div>
    </a>`;
}

function linha({ pico, janela, melhor, km }, data) {
  const detalhe = janela
    ? `${metros(melhor.avaliacao.altura)}, ${inteiro(melhor.avaliacao.periodo, ' s')}, vento ${melhor.avaliacao.vento} de ${inteiro(melhor.vento, ' km/h')}`
    : 'Sem horário com luz e previsão';
  return `<li><a href="#/pico/${pico.id}?dia=${data}">
    ${carta(pico, melhor, 52)}
    <span class="ranking-nome"><strong>${pico.nome}</strong>
      <span>${detalhe}</span>
      ${km === null ? '' : `<span>${km} km em linha reta</span>`}
      ${pico.confirmado ? '' : '<span class="a-confirmar">Ficha a confirmar</span>'}</span>
    <span class="ranking-nota"><strong>${janela ? decimal(janela.nota) : '–'}</strong>
      <span>${janela ? `${janela.inicio}h–${janela.fim}h` : ''}</span></span>
  </a></li>`;
}
