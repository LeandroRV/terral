// Mapa do pico (OpenStreetMap, num quadro isolado) e atalhos para navegar até o acesso.

const MARGEM_LAT = 0.006;
const MARGEM_LON = 0.008;

export function enderecoDoMapa([lat, lon]) {
  const caixa = [lon - MARGEM_LON, lat - MARGEM_LAT, lon + MARGEM_LON, lat + MARGEM_LAT].map((v) => v.toFixed(5));
  return `https://www.openstreetmap.org/export/embed.html?bbox=${caixa.join(',')}&layer=mapnik&marker=${lat},${lon}`;
}

export const noGoogleMaps = ([lat, lon]) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
export const noWaze = ([lat, lon]) => `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`;

export const mapa = (pico) => `<section class="mapa"><h2>Como chegar</h2>
  <div class="mapa-quadro">
    ${navigator.onLine
      ? `<iframe title="Mapa de ${pico.nome}" src="${enderecoDoMapa(pico.praia)}" loading="lazy"></iframe>
    <button type="button" class="ampliar" aria-pressed="false">Ampliar mapa</button>`
      : '<p>Sem internet, o mapa não carrega.</p>'}
  </div>
  <p>O marcador mostra a praia. A navegação leva ao ponto de acesso.</p>
  ${pico.endereco ? `<p>Acesso: ${pico.endereco}</p>` : ''}
  ${pico.comoChegar ? `<p class="como-chegar">${pico.comoChegar}</p>` : ''}
  <p class="navegar"><a href="${noGoogleMaps(pico.acesso)}" target="_blank" rel="noopener noreferrer">Abrir no Google Maps</a>
    <a href="${noWaze(pico.acesso)}" target="_blank" rel="noopener noreferrer">Abrir no Waze</a></p></section>`;

export function ligarMapa(tela) {
  const botao = tela.querySelector('.ampliar');
  if (!botao) return;
  const quadro = botao.closest('.mapa-quadro');
  const ampliar = (grande) => {
    quadro.classList.toggle('ampliado', grande);
    botao.setAttribute('aria-pressed', grande);
    botao.textContent = grande ? 'Fechar mapa' : 'Ampliar mapa';
  };
  botao.addEventListener('click', () => ampliar(!quadro.classList.contains('ampliado')));
  quadro.addEventListener('keydown', (e) => { if (e.key === 'Escape') ampliar(false); });
}
