// Filtros ligados na lista. Ficam só neste aparelho.
const CHAVE = 'terral:filtros:v1';
let ativos = null;

export function lerFiltros() {
  if (ativos) return ativos;
  try {
    const salvos = JSON.parse(localStorage.getItem(CHAVE));
    ativos = Array.isArray(salvos) ? salvos : [];
  } catch {
    ativos = [];
  }
  return ativos;
}

export function salvarFiltros(novos) {
  ativos = novos;
  try { localStorage.setItem(CHAVE, JSON.stringify(novos)); } catch { /* vale só até fechar o app */ }
}
