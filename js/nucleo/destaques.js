// Cartões do carrossel de destaques. Função pura.

export const NOTA_QUE_VALE = 5;

/**
 * O melhor do dia vem primeiro; depois, os favoritos na ordem do ranking.
 * @param analises  [{pico, janela}] já ordenadas para o ranking
 * @param favoritos ids dos picos salvos
 * @returns [{analise, melhorDoDia, favorito}]
 */
export function montarDestaques(analises, favoritos) {
  const comJanela = analises.filter((a) => a.janela);
  if (comJanela.length === 0) return [];
  // A distância ordena o ranking, mas não pode esconder um pico que vale a pena.
  const melhor = comJanela.find((a) => a.janela.nota >= NOTA_QUE_VALE)
    ?? comJanela.reduce((m, a) => (a.janela.nota > m.janela.nota ? a : m));
  const favorito = (a) => favoritos.includes(a.pico.id);
  return [
    { analise: melhor, melhorDoDia: true, favorito: favorito(melhor) },
    ...analises.filter((a) => a !== melhor && favorito(a)).map((analise) => ({ analise, melhorDoDia: false, favorito: true })),
  ];
}
