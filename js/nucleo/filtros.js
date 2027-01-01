// Filtros rápidos da lista de picos. Funções puras.

export const KM_PERTO = 20;

export const FILTROS = {
  favoritos: { nome: 'Favoritos', serve: (a, favoritos) => favoritos.includes(a.pico.id) },
  perto: { nome: 'Perto de mim', serve: (a) => a.km !== null && a.km <= KM_PERTO },
  nivel: { nome: 'Meu nível', serve: (a) => !a.acima },
  semTrilha: { nome: 'Sem trilha', serve: (a) => !a.pico.trilha },
  floripa: { nome: 'Florianópolis', regiao: true, serve: (a) => a.pico.regiao === 'floripa' },
  metropolitana: { nome: 'Região', regiao: true, serve: (a) => a.pico.regiao === 'metropolitana' },
};

/** Os filtros somam exigências, menos as duas regiões: com as duas ligadas, valem ambas. */
export function filtrar(analises, ativos, favoritos = []) {
  const escolhidos = ativos.map((id) => FILTROS[id]).filter(Boolean);
  const regioes = escolhidos.filter((f) => f.regiao);
  const outros = escolhidos.filter((f) => !f.regiao);
  return analises.filter((a) => outros.every((f) => f.serve(a, favoritos))
    && (regioes.length === 0 || regioes.some((f) => f.serve(a))));
}
