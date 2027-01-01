import test from 'node:test';
import assert from 'node:assert/strict';
import { extremos, sentido } from '../js/nucleo/mare.js';
import { avaliar } from '../js/nucleo/nota.js';

const onda = (cheia) => Array.from({ length: 24 }, (_, h) => 0.4 * Math.cos(((h - cheia) / 12) * 2 * Math.PI));

test('acha cheias e secas alternadas, a cada meia hora', () => {
  assert.deepEqual(extremos(onda(3.5)).map((e) => [e.tipo, e.hora]), [['cheia', 3.5], ['seca', 9.5], ['cheia', 15.5], ['seca', 21.5]]);
});
test('variação mínima e dado ausente não viram maré', () => {
  assert.deepEqual(extremos([0, 0.01, 0, 0.01, 0]), []);
  assert.deepEqual(extremos([null, 0.3, null]), []);
});
test('sentido da maré, inclusive na última hora', () => {
  const mares = onda(3);
  assert.equal(sentido(mares, 1), 'subindo');
  assert.equal(sentido(mares, 5), 'descendo');
  assert.equal(sentido(mares, 23), 'subindo');
  assert.equal(sentido([null, 1], 0), null);
});
test('a avaliação diz o que limitou a nota', () => {
  const pico = { swell: 135, terral: 315, exposicao: 1, mare: null };
  const hora = { altura: 1.2, direcao: 135, periodo: 11, swellAltura: 1.1, swellPeriodo: 11, vento: 5, ventoDirecao: 315 };
  const perfil = { min: 0.6, max: 1.6 };
  assert.equal(avaliar(hora, pico, perfil).limite, null);
  assert.equal(avaliar({ ...hora, vento: 30, ventoDirecao: 135 }, pico, perfil).limite, 'vento');
  assert.equal(avaliar({ ...hora, altura: 3.5 }, pico, perfil).limite, 'tamanho');
});
