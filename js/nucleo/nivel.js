// Compara o nível do pico com o da pessoa e decide quem pode ser destaque. Funções puras.

const ORDEM = { iniciante: 0, intermediario: 1, avancado: 2 };
// O menor nível que a ficha aceita: "intermediário a avançado" serve para intermediário.
const MINIMO = {
  iniciante: 0, 'iniciante a intermediário': 0,
  'intermediário': 1, 'intermediário a avançado': 1, 'avançado': 2,
};

/** Sem nível na ficha, não há o que comparar. */
export const acimaDoNivel = (pico, perfil) => (MINIMO[pico.nivel] ?? 0) > (ORDEM[perfil.nivel] ?? 1);

/** Trilha longa e pico distante só viram destaque se a pessoa pedir. Acima do nível, nunca. */
export const podeDestacar = (pico, perfil) =>
  !acimaDoNivel(pico, perfil) && (perfil.destacarLonge === true || !(pico.longe || pico.trilha === 'longa'));
