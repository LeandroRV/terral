// Cartões do carrossel de destaques. Função pura.

export const NOTA_QUE_VALE = 5;

/**
 * O melhor do dia vem primeiro; depois, os favoritos na ordem em que a pessoa os deixou.
 * @param analises  [{pico, janela, podeDestacar}] já ordenadas; podeDestacar false nunca é o melhor do dia
 * @param favoritos ids dos picos salvos
 * @returns [{analise, melhorDoDia, favorito}]
 */
export function montarDestaques(analises, favoritos) {
  if (!analises.some((a) => a.janela)) return [];
  const candidatos = analises.filter((a) => a.janela && a.podeDestacar !== false);
  // A distância ordena o ranking, mas não pode esconder um pico que vale a pena.
  const melhor = candidatos.find((a) => a.janela.nota >= NOTA_QUE_VALE)
    ?? candidatos.reduce((m, a) => (m === null || a.janela.nota > m.janela.nota ? a : m), null);
  const favorito = (a) => favoritos.includes(a.pico.id);
  return [
    ...(melhor ? [{ analise: melhor, melhorDoDia: true, favorito: favorito(melhor) }] : []),
    ...favoritos.map((id) => analises.find((a) => a.pico.id === id)).filter((a) => a && a !== melhor).map((analise) => ({ analise, melhorDoDia: false, favorito: true })),
  ];
}
