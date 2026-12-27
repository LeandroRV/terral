// Substituto mínimo de node:test para tests/navegador.html (só testes síncronos).
export const resultados = [];
export default function test(nome, corpo) {
  try { corpo(); resultados.push({ nome }); } catch (erro) { resultados.push({ nome, erro }); }
}
