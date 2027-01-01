// Guarda os arquivos do app para abrir sem internet. Rede primeiro, para receber atualizações.
// A previsão não passa por aqui: js/dados/api.js cuida do cache dela.
const CACHE = 'terral-v7';
const ARQUIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icone.svg', 'icons/icone-180.png', 'icons/icone-192.png', 'icons/icone-512.png',
  'js/app.js', 'js/perfil.js', 'js/favoritos.js', 'js/dados/picos.js', 'js/dados/api.js', 'js/nucleo/nota.js', 'js/nucleo/janela.js', 'js/nucleo/destaques.js', 'js/nucleo/nivel.js', 'js/nucleo/mare.js', 'js/nucleo/projecao.js', 'js/nucleo/filtros.js', 'js/filtros.js',
  'js/telas/comum.js', 'js/telas/chips.js', 'js/telas/hoje.js', 'js/telas/pico.js', 'js/telas/linhaDoTempo.js', 'js/telas/mapaGeral.js', 'js/telas/camposDoPerfil.js', 'js/telas/boasVindas.js', 'js/telas/perfil.js', 'js/telas/mapa.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('terral-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Confere no servidor, para não misturar arquivos de duas versões.
      const resposta = await fetch(e.request, { cache: 'no-cache' });
      if (resposta.ok) await cache.put(e.request, resposta.clone());
      return resposta;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) ?? Response.error();
    }
  })());
});
