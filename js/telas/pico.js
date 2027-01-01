import { nomeDaFonte, picoPorId } from '../dados/picos.js';
import { agoraEmFloripa } from '../dados/api.js';
import { alternarFavorito, ehFavorito } from '../favoritos.js';
import { rotulo, rumo } from '../nucleo/nota.js';
import { lerPerfil } from '../perfil.js';
import { ligarMapa, mapa } from './mapa.js';
import { analisar, avisoDeConexao, avisoDeTendencia, carta, centralizarDia, decimal, diasValidos, ESTRELA, estadoDosDados, inteiro, ligarAtualizar, metros, nomeDoDia, seletorDeDias } from './comum.js';

const L = 336; // largura do desenho
const MARGEM = 24;
const x = (hora) => MARGEM + ((L - MARGEM) * (hora + 0.5)) / 24;

export function telaPico(tela, dados, id, diaPedido, origem = '/') {
  const pico = picoPorId(id);
  const dias = pico ? diasValidos(dados.picos[id].dias) : [];
  if (dias.length === 0) {
    tela.innerHTML = `<section class="aviso"><h1>${pico ? 'Previsão vencida' : 'Pico não encontrado'}</h1><p><a href="#/">Ver todos os picos</a></p></section>`;
    return;
  }
  const dia = dias.find((d) => d.data === diaPedido) ?? dias[0];
  const { horas, janela, semPrevisao, acima } = analisar(pico, dia, lerPerfil());
  const notaDoDia = (data) => analisar(pico, dias.find((d) => d.data === data), lerPerfil()).janela?.nota ?? null;
  const agora = agoraEmFloripa();
  const horaInicial = janela?.melhorHora ?? (dia.data === agora.data ? agora.hora : 9);

  tela.innerHTML = `
    <a class="voltar" href="#${origem}?dia=${dia.data}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Voltar</a>
    ${avisoDeConexao(dados)}
    ${seletorDeDias(dias, dia.data, `/pico/${id}`, notaDoDia)}
    ${avisoDeTendencia(dia.data)}
    <div class="titulo"><h1>${pico.nome}</h1>
      <button type="button" class="favorito" aria-pressed="false">${ESTRELA}<span>Favoritar</span></button></div>
    <p class="recado" role="status"></p>
    <p class="sub">${pico.cidade}. ${janela
      ? `Melhor janela: <strong>${janela.inicio}h às ${janela.fim}h</strong>, nota ${decimal(janela.nota)}.`
      : semPrevisao ? 'Sem previsão para este dia.' : 'Sem horário com luz dentro dos seus horários neste dia.'}</p>
    ${alerta(pico, acima)}

    <section class="leitura" id="leitura" aria-live="polite"></section>
    <label class="controle">Hora do dia
      <input type="range" min="0" max="23" value="${horaInicial}" id="hora"></label>

    <div class="graficos" id="graficos">
      ${grafico('Nota', 10, horas.map((h) => h.nota), 'barras', { janela, casas: 0 })}
      ${grafico('Onda na praia, em metros', null, horas.map((h) => h.avaliacao?.altura ?? null), 'linha')}
      ${grafico('Vento, em km/h', null, horas.map((h) => h.vento), 'barras', { classes: horas.map((h) => h.tipoVento ?? 'sem-direcao'), casas: 0 })}
      <ul class="legenda"><li class="terral">Terral</li><li class="lateral">Lateral</li><li class="maral">Maral</li></ul>
      ${grafico('Maré aproximada, em metros', null, horas.map((h) => h.mare), 'linha')}
    </div>

    <details><summary>Ver em tabela</summary>${tabela(horas)}</details>
    ${mapa(pico)}
    ${ficha(pico)}
    ${estadoDosDados(dados)}`;

  const controle = tela.querySelector('#hora');
  const mostrar = () => {
    const h = horas[controle.value];
    controle.setAttribute('aria-valuetext', `${h.hora} horas`);
    tela.querySelector('#leitura').innerHTML = leitura(pico, h);
    for (const cursor of tela.querySelectorAll('.cursor')) {
      cursor.setAttribute('x1', x(h.hora));
      cursor.setAttribute('x2', x(h.hora));
    }
  };
  controle.addEventListener('input', mostrar);
  // Tocar ou passar o dedo em qualquer gráfico também escolhe a hora.
  const apontar = (e) => {
    const svg = e.target.closest('svg');
    if (!svg || (e.type === 'pointermove' && e.pointerType !== 'mouse' && e.buttons === 0)) return;
    const area = svg.getBoundingClientRect();
    const hora = Math.floor(((((e.clientX - area.left) / area.width) * L - MARGEM) / (L - MARGEM)) * 24);
    controle.value = Math.min(23, Math.max(0, hora));
    mostrar();
  };
  tela.querySelector('#graficos').addEventListener('pointerdown', apontar);
  tela.querySelector('#graficos').addEventListener('pointermove', apontar);
  mostrar();
  ligarAtualizar(tela);
  centralizarDia(tela);
  ligarFavorito(tela, pico);
  ligarMapa(tela);
}

function leitura(pico, h) {
  if (!h.avaliacao) return `${carta(pico, h, 96)}<div><h2>${h.hora}h: sem previsão</h2></div>`;
  const a = h.avaliacao;
  return `${carta(pico, h, 96)}
    <div><h2>${h.hora}h: ${rotulo(a.valor)}, ${decimal(a.valor)}</h2>
      <p>${metros(a.altura)} na praia (${metros(h.altura)} em mar aberto), ${inteiro(a.periodo, ' s')}, ondulação de ${rumo(h.direcao)}</p>
      <p>Vento ${a.vento} de ${rumo(h.ventoDirecao)}, ${inteiro(h.vento, ' km/h')}, rajadas de ${inteiro(h.rajada, ' km/h')}</p>
      <p>Água a ${inteiro(h.agua, ' °C')}</p></div>`;
}

function grafico(titulo, maximo, valores, tipo, { classes = [], janela = null, casas = 1 } = {}) {
  const A = 76;
  const base = A - 6;
  const topo = 8;
  const validos = valores.filter((v) => v !== null);
  if (validos.length === 0) return `<figure><figcaption>${titulo}</figcaption><p>Sem previsão para este dia.</p></figure>`;
  const min = Math.min(0, ...validos);
  const max = maximo ?? Math.max(...validos, min + 0.1);
  const y = (v) => base - ((v - min) / (max - min)) * (base - topo);
  const texto = (v) => v.toFixed(casas).replace('.', ',');

  let marcas;
  if (tipo === 'barras') {
    marcas = valores.map((v, h) => (v === null ? '' :
      `<rect class="barra ${classes[h] ?? ''} ${janela && h >= janela.inicio && h < janela.fim ? 'na-janela' : ''}" x="${x(h) - 5}" width="10" rx="2" y="${y(v)}" height="${Math.max(1, base - y(v))}"/>`)).join('');
  } else {
    let caneta = 'M';
    const d = valores.map((v, h) => {
      if (v === null) { caneta = 'M'; return ''; }
      const trecho = `${caneta}${x(h).toFixed(1)} ${y(v).toFixed(1)}`;
      caneta = 'L';
      return trecho;
    }).join('');
    marcas = `<path class="linha" d="${d}"/>`;
  }
  const eixo = [0, 6, 12, 18].map((h) => `<text x="${x(h)}" y="${A + 8}" text-anchor="middle">${h}h</text>`).join('');
  return `<figure><figcaption>${titulo}</figcaption>
    <svg viewBox="0 0 ${L} ${A + 12}" aria-hidden="true">
      <line class="base" x1="${MARGEM}" x2="${L}" y1="${base}" y2="${base}"/>
      <text x="${MARGEM - 5}" y="${topo + 4}" text-anchor="end">${texto(max)}</text>
      <text x="${MARGEM - 5}" y="${base}" text-anchor="end">${texto(min)}</text>
      ${marcas}${eixo}<line class="cursor" y1="${topo - 4}" y2="${base}"/></svg></figure>`;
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
  ${pico.confirmado ? '' : '<p class="a-confirmar">Ficha a confirmar</p>'}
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
