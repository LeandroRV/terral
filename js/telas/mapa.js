// Mapa do pico (OpenStreetMap, num quadro isolado) e atalhos para navegar até o acesso.

const MARGEM_LAT = 0.006;
const MARGEM_LON = 0.008;

export function enderecoDoMapa([lat, lon]) {
  const caixa = [lon - MARGEM_LON, lat - MARGEM_LAT, lon + MARGEM_LON, lat + MARGEM_LAT].map((v) => v.toFixed(5));
  return `https://www.openstreetmap.org/export/embed.html?bbox=${caixa.join(',')}&layer=mapnik&marker=${lat},${lon}`;
}

export const noGoogleMaps = ([lat, lon]) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
export const noWaze = ([lat, lon]) => `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`;

const icone = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}"/></svg>`;
const AMPLIAR = icone('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7');
const FECHAR = icone('M5 5l14 14M19 5L5 19');

export const mapa = (pico) => `<section class="mapa"><h2 tabindex="-1">Como chegar</h2>
  <div class="mapa-quadro">
    ${navigator.onLine
      ? `<iframe title="Mapa de ${pico.nome}" src="${enderecoDoMapa(pico.praia)}" loading="lazy"></iframe>
    <button type="button" class="ampliar" aria-label="Ampliar mapa" aria-pressed="false">${AMPLIAR}</button>`
      : '<p>Sem internet, o mapa não carrega.</p>'}
    <p class="navegar"><a href="${noGoogleMaps(pico.acesso)}" target="_blank" rel="noopener noreferrer">Ir para a praia <small>Google Maps</small></a>
      <a href="${noWaze(pico.acesso)}" target="_blank" rel="noopener noreferrer">Ir para a praia <small>Waze</small></a></p>
  </div>
  <p>O marcador mostra a praia. A navegação leva ao ponto de acesso.</p>
  ${pico.endereco ? `<p>Acesso: ${pico.endereco}</p>` : ''}
  ${pico.comoChegar ? `<p class="como-chegar">${pico.comoChegar}</p>` : ''}</section>`;

export function ligarMapa(tela) {
  const botao = tela.querySelector('.ampliar');
  if (!botao) return;
  const quadro = botao.closest('.mapa-quadro');
  const ampliar = (grande) => {
    quadro.classList.toggle('ampliado', grande);
    botao.setAttribute('aria-pressed', grande);
    botao.setAttribute('aria-label', grande ? 'Fechar mapa' : 'Ampliar mapa');
    botao.innerHTML = grande ? FECHAR : AMPLIAR;
    document.body.classList.toggle('sem-rolagem', grande);
  };
  botao.addEventListener('click', () => ampliar(!quadro.classList.contains('ampliado')));
  quadro.addEventListener('keydown', (e) => { if (e.key === 'Escape') ampliar(false); });
}
