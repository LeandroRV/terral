import { nomeDaFonte, picoPorId } from '../dados/picos.js';
import { agoraEmFloripa } from '../dados/api.js';
import { alternarFavorito, ehFavorito } from '../favoritos.js';
import { extremos, sentido } from '../nucleo/mare.js';
import { rotulo, rumo } from '../nucleo/nota.js';
import { lerPerfil } from '../perfil.js';
import { ligarLinhaDoTempo, linhaDoTempo, relogio } from './linhaDoTempo.js';
import { ligarMapa, mapa } from './mapa.js';
import { analisar, avisoDeConexao, avisoDeTendencia, carta, centralizarDia, decimal, diasValidos, ESTRELA, estadoDosDados, inteiro, ligarAtualizar, metros, seletorDeDias, selo } from './comum.js';

export function telaPico(tela, dados, id, diaPedido, origem = '/') {
  const pico = picoPorId(id);
  const dias = pico ? diasValidos(dados.picos[id].dias) : [];
  if (dias.length === 0) {
    tela.innerHTML = `<section class="aviso"><h1>${pico ? 'Previsão vencida' : 'Pico não encontrado'}</h1><p><a href="#/">Ver todos os picos</a></p></section>`;
    return;
  }
  const dia = dias.find((d) => d.data === diaPedido) ?? dias[0];
  const perfil = lerPerfil();
  const { horas, janela, semPrevisao, acima, agora: nesteMomento } = analisar(pico, dia, perfil);
  const notaDoDia = (data) => analisar(pico, dias.find((d) => d.data === data), perfil).janela?.nota ?? null;
  const agora = agoraEmFloripa();
  const horaInicial = janela?.melhorHora ?? (dia.data === agora.data ? agora.hora : 9);

  tela.innerHTML = `
    <a class="voltar" href="#${origem}?dia=${dia.data}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Voltar</a>
    ${avisoDeConexao(dados)}
    ${seletorDeDias(dias, dia.data, `/pico/${id}`, notaDoDia)}
    ${avisoDeTendencia(dia.data)}
    <div class="titulo"><h1>${pico.nome}</h1>
      <div class="acoes-do-pico"><button type="button" class="favorito" aria-pressed="false">${ESTRELA}<span>Favoritar</span></button>
        <button type="button" class="favorito" data-rota-da-praia><svg class="rota" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>Como chegar</button></div></div>
    <p class="recado" role="status"></p>
    <p class="sub">${pico.cidade}. ${janela
      ? `Melhor janela: <strong>${janela.inicio}h às ${janela.fim}h</strong> ${selo(janela.nota)}`
      : semPrevisao ? 'Sem previsão para este dia.' : 'Sem horário com luz dentro dos seus horários neste dia.'}</p>
    ${alerta(pico, acima)}

    <section class="horas" aria-label="Hora a hora">
      <div class="leitura" id="leitura"></div>
      <label class="so-leitor">Hora do dia <input type="range" min="0" max="23" value="${horaInicial}" id="hora"></label>
      ${nesteMomento ? atalhosDeHora(nesteMomento, janela) : ''}
      <p class="dica">Toque ou arraste no gráfico para escolher a hora.</p>
      ${linhaDoTempo(horas, dia, janela, nesteMomento?.hora ?? null)}
      ${resumoDaMare(horas)}
    </section>

    <details class="porque"><summary>Por que esta nota?</summary><div id="porque"></div></details>
    <details><summary>Ver em tabela</summary>${tabela(horas)}</details>
    ${mapa(pico)}
    ${ficha(pico)}
    ${estadoDosDados(dados)}`;

  const irParaHora = ligarLinhaDoTempo(tela.querySelector('.horas'), (hora) => {
    for (const b of tela.querySelectorAll('[data-hora]')) b.setAttribute('aria-pressed', Number(b.dataset.hora) === hora);
    const h = horas[hora];
    tela.querySelector('#leitura').innerHTML = leitura(pico, h, sentido(horas.map((i) => i.mare), hora));
    tela.querySelector('#porque').innerHTML = porque(pico, h, perfil);
    return `${hora} horas, ${h.avaliacao ? `nota ${decimal(h.nota)}, ${rotulo(h.nota)}, onda de ${metros(h.avaliacao.altura)}, vento ${h.avaliacao.vento}` : 'sem previsão'}`;
  });
  for (const b of tela.querySelectorAll('[data-hora]')) b.addEventListener('click', () => irParaHora(Number(b.dataset.hora)));
  tela.querySelector('[data-rota-da-praia]').addEventListener('click', () => {
    const titulo = tela.querySelector('.mapa h2');
    titulo.focus({ preventScroll: true });
    titulo.scrollIntoView();
  });
  ligarAtualizar(tela);
  centralizarDia(tela);
  ligarFavorito(tela, pico);
  ligarMapa(tela);
}

/** Hoje, a hora atual e a melhor ficam a um toque. */
const atalhosDeHora = (agora, janela) => `<div class="atalhos-de-hora" role="group" aria-label="Ir para a hora">
  <button type="button" data-hora="${agora.hora}">${janela?.melhorHora === agora.hora ? 'Agora é a melhor hora' : 'Agora'}, ${agora.hora}h ${selo(agora.nota)}</button>
  ${janela && janela.melhorHora !== agora.hora ? `<button type="button" data-hora="${janela.melhorHora}">Melhor, ${janela.melhorHora}h ${selo(janela.nota)}</button>` : ''}</div>`;

function leitura(pico, h, mare) {
  const a = h.avaliacao;
  if (!a) return `${carta(pico, h, 64)}<div><h2>${h.hora}h: sem previsão</h2></div>`;
  return `${carta(pico, h, 64)}
    <div><h2>${h.hora}h ${selo(a.valor)} ${rotulo(a.valor)}</h2>
      <p>Onda de <strong>${metros(a.altura)}</strong>, ${inteiro(a.periodo, ' s')}, de ${rumo(h.direcao)}</p>
      <p>Vento <strong>${a.vento}</strong> de ${rumo(h.ventoDirecao)}, ${inteiro(h.vento, ' km/h')}</p>
      <p class="dica">Rajadas ${inteiro(h.rajada, ' km/h')}${h.mare === null ? '' : ` · maré ${metros(h.mare)}${mare ? ` ${mare}` : ''}`} · água ${inteiro(h.agua, ' °C')}</p></div>`;
}

function resumoDaMare(horas) {
  const pontos = extremos(horas.map((h) => h.mare));
  const lista = (tipo) => pontos.filter((p) => p.tipo === tipo).map((p) => relogio(p.hora)).join(' e ');
  const partes = [['Cheia', lista('cheia')], ['seca', lista('seca')]].filter(([, l]) => l).map(([t, l]) => `${t} perto de ${l}`);
  return partes.length === 0 ? '' : `<p class="dica">Maré: ${partes.join(', ').replace(/^./, (l) => l.toLowerCase())}.</p>`;
}

const LIMITES = { tamanho: 'O tamanho do mar', vento: 'O vento', periodo: 'O período curto' };

/** As partes da nota na hora escolhida, da que mais pesa para a que menos pesa. */
function porque(pico, h, perfil) {
  const a = h.avaliacao;
  if (!a) return '<p>Sem previsão para esta hora.</p>';
  const linhas = [
    ['tamanho', 'Tamanho', `${metros(a.altura)} na praia (${metros(h.altura)} no mar aberto); você gosta de ${decimal(perfil.min)} a ${metros(perfil.max)}`],
    ['vento', 'Vento', `${a.vento}, ${inteiro(h.vento, ' km/h')}`],
    ['periodo', 'Período', `${inteiro(a.periodo, ' s')}; a partir de 9 s é longo`],
    ['direcao', 'Direção', `de ${rumo(h.direcao)}; ideal: ${pico.ondas ?? rumo(pico.swell)}`],
    ['mare', 'Maré', `melhor na ${pico.mare}`],
  ].filter(([id]) => a.partes[id] !== undefined);
  return `<ul class="partes">${linhas.map(([id, nome, texto]) => `<li><span><strong>${nome}</strong> ${texto}</span>
      <span class="parte-nota">${decimal(a.partes[id] * 10)}</span><i style="--parte:${a.partes[id].toFixed(2)}"></i></li>`).join('')}</ul>
    ${a.limite ? `<p>${LIMITES[a.limite]} segurou a nota em ${decimal(a.valor)}, mesmo com o resto melhor.</p>` : ''}`;
}

const tabela = (horas) => `<div class="rolagem"><table>
  <thead><tr><th>Hora</th><th>Nota</th><th>Onda</th><th>Período</th><th>Vento</th><th>Maré</th></tr></thead>
  <tbody>${horas.map((h) => `<tr><th>${h.hora}h</th><td>${decimal(h.nota)}</td><td>${metros(h.avaliacao?.altura ?? null)}</td>
    <td>${inteiro(h.avaliacao?.periodo ?? null, ' s')}</td>
    <td>${inteiro(h.vento, ' km/h')} ${h.ventoDirecao === null ? '' : rumo(h.ventoDirecao)} ${h.tipoVento ?? ''}</td><td>${metros(h.mare)}</td></tr>`).join('')}</tbody></table></div>`;

const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);

/** O que pesa na decisão de entrar na água, antes dos gráficos. */
function alerta(pico, acima) {
  const itens = [
    acima ? `<strong>Acima do seu nível.</strong> Pico ${pico.nivel}.` : pico.nivel ? `Nível: ${pico.nivel}.` : '',
    pico.perigos ? `<strong>Cuidado:</strong> ${pico.perigos[0].toLowerCase()}${pico.perigos.slice(1)}.` : '',
    pico.trilha ? `Acesso a pé, por ${pico.trilha === 'longa' ? 'trilha longa' : 'caminho curto'}.` : '',
  ].filter(Boolean);
  return itens.length === 0 ? '' : `<ul class="alerta ${acima ? 'forte' : ''}">${itens.map((i) => `<li>${i}</li>`).join('')}</ul>`;
}

const ficha = (pico) => `<section class="ficha"><h2>Ficha do pico</h2>
  ${pico.confirmado ? '' : '<p class="a-confirmar">Ficha estimada: estes valores ainda não foram confirmados, então a nota é menos segura.</p>'}
  <dl><dt>Ondulação ideal</dt><dd>${pico.ondas ?? rumo(pico.swell)}</dd>
    <dt>Vento ideal</dt><dd>${pico.ventos ?? rumo(pico.terral)}</dd>
    <dt>Maré</dt><dd>${pico.mare ? `Melhor na ${pico.mare}` : 'Sem preferência conhecida'}</dd>
    ${pico.frequencia ? `<dt>Ondas</dt><dd>${maiuscula(pico.frequencia)}</dd>` : ''}</dl>
  ${pico.nota ? `<p>${pico.nota}</p>` : ''}
  ${pico.fonte ? `<p><a href="${pico.fonte}" rel="noreferrer">Fonte: ${nomeDaFonte(pico.fonte)}</a></p>` : ''}</section>`;

function ligarFavorito(tela, pico) {
  const botao = tela.querySelector('.favorito');
  const recado = tela.querySelector('.recado');
  const mostrar = (salvo) => {
    botao.setAttribute('aria-pressed', salvo);
    botao.querySelector('span').textContent = salvo ? 'Favorito' : 'Favoritar';
  };
  mostrar(ehFavorito(pico.id));
  botao.addEventListener('click', () => {
    try {
      const salvo = alternarFavorito(pico.id);
      mostrar(salvo);
      recado.textContent = salvo ? `${pico.nome} agora aparece nos destaques.` : `${pico.nome} saiu dos favoritos.`;
    } catch {
      recado.textContent = 'O navegador bloqueou o armazenamento, então o favorito não foi salvo.';
    }
  });
}
