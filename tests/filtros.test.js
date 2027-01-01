import test from 'node:test';
import assert from 'node:assert/strict';
import { filtrar } from '../js/nucleo/filtros.js';
import { faixaDaNota, rotulo } from '../js/nucleo/nota.js';

const lista = [
  { pico: { id: 'a', regiao: 'floripa' }, km: 5, acima: false },
  { pico: { id: 'b', regiao: 'floripa', trilha: 'curta' }, km: 30, acima: true },
  { pico: { id: 'c', regiao: 'metropolitana' }, km: null, acima: false },
];
const ids = (ativos, favoritos) => filtrar(lista, ativos, favoritos).map((a) => a.pico.id).join('');

test('sem filtro, passa tudo; filtro desconhecido é ignorado', () => {
  assert.equal(ids([]), 'abc');
  assert.equal(ids(['antigo']), 'abc');
});
test('cada filtro exclui o que promete', () => {
  assert.equal(ids(['perto']), 'a');
  assert.equal(ids(['nivel']), 'ac');
  assert.equal(ids(['semTrilha']), 'ac');
  assert.equal(ids(['favoritos'], ['b']), 'b');
});
test('filtros somam exigências, mas as duas regiões juntas valem ambas', () => {
  assert.equal(ids(['floripa', 'nivel']), 'a');
  assert.equal(ids(['floripa', 'metropolitana']), 'abc');
});
test('a faixa da nota muda nos mesmos pontos que o rótulo', () => {
  assert.deepEqual([0, 2.9, 3, 5, 7, 8.5, 10].map(faixaDaNota), [0, 0, 1, 2, 3, 4, 4]);
  assert.equal(rotulo(8.4), 'Bom');
  assert.equal(rotulo(null), 'Sem previsão');
});
