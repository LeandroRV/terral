import test from 'node:test';
import assert from 'node:assert/strict';
import { faltaPrevisao, melhorJanela } from '../js/nucleo/janela.js';

const sol = { nascer: '2026-12-27T05:18', por: '2026-12-27T19:10' };
const dia = (notas, padrao = 2) => Array.from({ length: 24 }, (_, hora) => ({ hora, nota: hora in notas ? notas[hora] : padrao }));

test('junta as horas boas vizinhas', () => {
  assert.deepEqual(melhorJanela(dia({ 6: 7.5, 7: 8, 8: 7.8 }), sol), { inicio: 6, fim: 9, nota: 8, melhorHora: 7 });
});
test('ignora a madrugada, mesmo com nota alta', () => {
  assert.equal(melhorJanela(dia({ 2: 10, 9: 6 }), sol).melhorHora, 9);
});
test('respeita o horário livre, com fim exclusivo', () => {
  assert.equal(melhorJanela(dia({ 8: 9, 17: 6 }), { ...sol, inicio: 17, fim: 19 }).inicio, 17);
  assert.equal(melhorJanela(dia({ 17: 9 }), { ...sol, inicio: 10, fim: 17 }).nota, 2);
});
test('hoje, não sugere hora que já passou', () => {
  assert.equal(melhorJanela(dia({ 7: 9, 15: 6 }), { ...sol, agora: 10 }).melhorHora, 15);
});
test('sem dados ou sem luz não há janela', () => {
  assert.equal(melhorJanela(dia({}, null), sol), null);
  assert.equal(melhorJanela(dia({}), { ...sol, agora: 21 }), null);
});
test('a janela não atravessa hora sem previsão', () => {
  assert.deepEqual(melhorJanela(dia({ 8: 7, 9: null, 10: 7.5 }), sol), { inicio: 10, fim: 11, nota: 7.5, melhorHora: 10 });
});
test('falta de previsão é diferente de falta de horas', () => {
  assert.equal(faltaPrevisao(dia({}, null), sol), true);
  assert.equal(faltaPrevisao(dia({ 9: 5 }, null), sol), false);
  assert.equal(faltaPrevisao(dia({}, null), { ...sol, agora: 21 }), false);
  assert.equal(faltaPrevisao(dia({ 2: 8 }, null), sol), true);
});
