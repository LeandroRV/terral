// Picos favoritos. Ficam só neste aparelho.
const CHAVE = 'terral:favoritos:v1';

export function lerFavoritos() {
  try {
    const salvos = JSON.parse(localStorage.getItem(CHAVE));
    return Array.isArray(salvos) ? salvos : [];
  } catch {
    return [];
  }
}

export const ehFavorito = (id) => lerFavoritos().includes(id);

/** Grava a lista na ordem dada. Lança erro se o navegador bloquear o armazenamento. */
export const salvarFavoritos = (ids) => localStorage.setItem(CHAVE, JSON.stringify(ids));

/** Salva ou remove o pico. Lança erro se o navegador bloquear o armazenamento. */
export function alternarFavorito(id) {
  const atuais = lerFavoritos();
  const salvar = !atuais.includes(id);
  salvarFavoritos(salvar ? [...atuais, id] : atuais.filter((f) => f !== id));
  return salvar;
}
