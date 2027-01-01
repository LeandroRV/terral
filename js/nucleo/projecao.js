// Posição dos picos no mapa (Web Mercator, a mesma dos quadros do OpenStreetMap). Funções puras.

export const QUADRO = 256;

/** Posição em pixels no mapa-múndi inteiro, no zoom pedido. */
export function noMundo([lat, lon], zoom) {
  const lado = QUADRO * 2 ** zoom;
  const seno = Math.sin((lat * Math.PI) / 180);
  return { x: ((lon + 180) / 360) * lado, y: (0.5 - Math.log((1 + seno) / (1 - seno)) / (4 * Math.PI)) * lado };
}

/** Retângulo que contém todos os pontos, com folga em pixels. */
export function moldura(pontos, folga) {
  const xs = pontos.map((p) => p.x);
  const ys = pontos.map((p) => p.y);
  const x = Math.min(...xs) - folga;
  const y = Math.min(...ys) - folga;
  return { x, y, largura: Math.max(...xs) + folga - x, altura: Math.max(...ys) + folga - y };
}

/** Afasta marcadores que se cobrem. O ponto original continua em x e y; o marcador vai para mx e my. */
export function afastar(pontos, minimo) {
  const saida = pontos.map((p) => ({ ...p, mx: p.x, my: p.y }));
  for (let volta = 0; volta < 60; volta += 1) {
    let mexeu = false;
    for (let i = 0; i < saida.length; i += 1) {
      for (let j = i + 1; j < saida.length; j += 1) {
        const [a, b] = [saida[i], saida[j]];
        let dx = b.mx - a.mx;
        let dy = b.my - a.my;
        if (dx === 0 && dy === 0) dy = 0.01;
        const d = Math.hypot(dx, dy);
        if (d >= minimo - 0.1) continue;
        const passo = (minimo - d) / 2 / d;
        dx *= passo; dy *= passo;
        a.mx -= dx; a.my -= dy; b.mx += dx; b.my += dy;
        mexeu = true;
      }
    }
    if (!mexeu) break;
  }
  return saida;
}
