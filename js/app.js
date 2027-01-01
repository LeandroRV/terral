import { agoraEmFloripa, previsao } from './dados/api.js';
import { telaHoje } from './telas/hoje.js';
import { telaPico } from './telas/pico.js';
import { telaMapa } from './telas/mapaGeral.js';
import { telaBoasVindas } from './telas/boasVindas.js';
import { primeiroUso } from './perfil.js';
import { telaPerfil } from './telas/perfil.js';

const tela = document.querySelector('#tela');
const ESQUELETO = tela.innerHTML;
let ultimaRota = null;
let rotaDesenhada = null;
let desenhado = null;
let ultimoPedido = 0;
// Onde a pessoa estava em cada tela, para o "Voltar" cair no mesmo lugar.
const rolagens = new Map();
let origem = '/';
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (rotaDesenhada) rolagens.set(rotaDesenhada, scrollY); }, { passive: true });

// O que faz a tela mudar sozinha: dados novos ou a virada da hora.
const versao = ({ em, antiga }) => [em, antiga, ...Object.values(agoraEmFloripa())].join();

async function abrir({ forcar = false } = {}) {
  const [caminho, busca] = (location.hash.slice(1) || '/').split('?');
  const parametros = new URLSearchParams(busca);
  ultimaRota = caminho;
  const pedido = ++ultimoPedido;
  document.body.classList.remove('sem-rolagem');

  for (const link of document.querySelectorAll('.barra-de-telas a')) {
    const { rota } = link.dataset;
    if (rota === caminho) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    // Trocar de tela não perde o dia que a pessoa estava vendo.
    if (rota !== '/perfil' && caminho !== '/perfil') link.href = `#${rota}${parametros.get('dia') ? `?dia=${parametros.get('dia')}` : ''}`;
  }

  if (caminho === '/perfil') {
    telaPerfil(tela);
  } else if (caminho === '/' && primeiroUso()) {
    previsao().catch(() => {}); // adianta a busca enquanto a pessoa responde
    telaBoasVindas(tela, () => { tela.innerHTML = ESQUELETO; scrollTo(0, 0); abrir(); });
  } else {
    try {
      const dados = await previsao({ forcar });
      if (pedido !== ultimoPedido) {
        // A pessoa já trocou de dia ou de tela: atualiza onde ela está, sem voltar.
        if (forcar && ultimaRota !== '/perfil') abrir();
        return;
      }
      desenhado = versao(dados);
      if (caminho.startsWith('/pico/')) telaPico(tela, dados, caminho.slice(6), parametros.get('dia'), origem);
      else if (caminho === '/mapa') telaMapa(tela, dados, parametros.get('dia'));
      else telaHoje(tela, dados, parametros.get('dia'));
    } catch (erro) {
      if (pedido !== ultimoPedido) return;
      console.error(erro);
      tela.innerHTML = `<section class="aviso"><h1>Sem previsão agora</h1>
        <p>Não foi possível buscar os dados. Verifique a internet e tente de novo.</p>
        <button type="button" id="repetir">Tentar de novo</button></section>`;
      tela.querySelector('#repetir').addEventListener('click', () => { tela.innerHTML = ESQUELETO; abrir(); });
    }
  }
  const mudouDeTela = rotaDesenhada !== null && rotaDesenhada !== caminho;
  const voltou = rotaDesenhada?.startsWith('/pico/') && !caminho.startsWith('/pico/') && caminho !== '/perfil';
  rotaDesenhada = caminho;
  if (caminho !== '/perfil' && !caminho.startsWith('/pico/')) origem = caminho;
  if (mudouDeTela) {
    scrollTo(0, voltou ? rolagens.get(caminho) ?? 0 : 0);
    tela.focus({ preventScroll: true });
  }
}

addEventListener('hashchange', () => abrir());
// Ao voltar para o app, só redesenha se algo mudou, para não perder a rolagem nem o que estava aberto.
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || ultimaRota === '/perfil' || tela.querySelector('.boas-vindas')) return;
  const dados = await previsao().catch(() => null);
  if (dados && ultimaRota !== '/perfil' && versao(dados) !== desenhado) abrir();
});
tela.addEventListener('terral:atualizar', () => abrir({ forcar: true }));
abrir();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((erro) => console.warn('Sem modo offline:', erro.message));
}
