import { agoraEmFloripa, previsao } from './dados/api.js';
import { telaHoje } from './telas/hoje.js';
import { telaPico } from './telas/pico.js';
import { telaPerfil } from './telas/perfil.js';

const tela = document.querySelector('#tela');
let ultimaRota = null;
let desenhado = null;

// O que faz a tela mudar sozinha: dados novos ou a virada da hora.
const versao = ({ em, antiga }) => [em, antiga, ...Object.values(agoraEmFloripa())].join();

async function abrir({ forcar = false } = {}) {
  const [caminho, busca] = (location.hash.slice(1) || '/').split('?');
  const parametros = new URLSearchParams(busca);
  const mudouDeTela = ultimaRota !== null && ultimaRota !== caminho;
  ultimaRota = caminho;

  for (const link of document.querySelectorAll('.topo nav a')) {
    link.toggleAttribute('aria-current', link.getAttribute('href') === `#${caminho}`);
  }

  if (caminho === '/perfil') {
    telaPerfil(tela);
  } else {
    try {
      const dados = await previsao({ forcar });
      if (ultimaRota !== caminho) return; // a pessoa já foi para outra tela
      desenhado = versao(dados);
      if (caminho.startsWith('/pico/')) telaPico(tela, dados, caminho.slice(6), parametros.get('dia'));
      else telaHoje(tela, dados, parametros.get('dia'));
    } catch (erro) {
      console.error(erro);
      tela.innerHTML = `<section class="aviso"><h1>Sem previsão agora</h1>
        <p>Não foi possível buscar os dados. Verifique a internet e tente de novo.</p>
        <button type="button" id="repetir">Tentar de novo</button></section>`;
      tela.querySelector('#repetir').addEventListener('click', () => abrir());
    }
  }
  if (mudouDeTela) {
    scrollTo(0, 0);
    tela.focus({ preventScroll: true });
  }
}

addEventListener('hashchange', () => abrir());
// Ao voltar para o app, só redesenha se algo mudou, para não perder a rolagem nem o que estava aberto.
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || ultimaRota === '/perfil') return;
  const dados = await previsao().catch(() => null);
  if (dados && ultimaRota !== '/perfil' && versao(dados) !== desenhado) abrir();
});
tela.addEventListener('terral:atualizar', () => abrir({ forcar: true }));
abrir();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((erro) => console.warn('Sem modo offline:', erro.message));
}
