import test from 'node:test';
import assert from 'node:assert/strict';
import { montarDestaques } from '../js/nucleo/destaques.js';

const a = (id, nota) => ({ pico: { id }, janela: nota === null ? null : { nota } });
const ids = (lista) => lista.map((d) => d.analise.pico.id);

test('sem favoritos, só o melhor do dia', () => {
  assert.deepEqual(ids(montarDestaques([a('x', 7), a('y', 6)], [])), ['x']);
});
test('favoritos vêm depois do melhor, na ordem em que a pessoa os deixou', () => {
  assert.deepEqual(ids(montarDestaques([a('x', 7), a('y', 6), a('z', 5)], ['z', 'y'])), ['x', 'z', 'y']);
});
test('o melhor do dia não se repete quando também é favorito', () => {
  const lista = montarDestaques([a('x', 7), a('y', 6)], ['x', 'y']);
  assert.deepEqual(ids(lista), ['x', 'y']);
  assert.ok(lista[0].melhorDoDia && lista[0].favorito);
});
test('pico perto com nota baixa não esconde o que vale a pena', () => {
  assert.deepEqual(ids(montarDestaques([a('perto', 4.6), a('longe', 5.4)], [])), ['longe']);
});
test('se nada vale, mostra a maior nota', () => {
  assert.deepEqual(ids(montarDestaques([a('perto', 3), a('longe', 3.2)], [])), ['longe']);
});
test('favorito sem janela continua no carrossel; dia sem janela alguma fica vazio', () => {
  assert.deepEqual(ids(montarDestaques([a('x', 7), a('y', null)], ['y'])), ['x', 'y']);
  assert.deepEqual(montarDestaques([a('y', null)], ['y']), []);
});
test('favorito que não existe mais é ignorado', () => {
  assert.deepEqual(ids(montarDestaques([a('x', 7)], ['antigo'])), ['x']);
});
test('quem não pode ser destaque não vira o melhor do dia, mas segue como favorito', () => {
  const dificil = { ...a('dificil', 9), podeDestacar: false };
  assert.deepEqual(ids(montarDestaques([dificil, a('x', 6)], ['dificil'])), ['x', 'dificil']);
  assert.deepEqual(montarDestaques([dificil], []), []);
});
