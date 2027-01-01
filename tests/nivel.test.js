import test from 'node:test';
import assert from 'node:assert/strict';
import { acimaDoNivel, podeDestacar } from '../js/nucleo/nivel.js';

test('pico avançado fica acima de iniciante e de intermediário', () => {
  const pico = { nivel: 'avançado' };
  assert.deepEqual(['iniciante', 'intermediario', 'avancado'].map((nivel) => acimaDoNivel(pico, { nivel })), [true, true, false]);
});
test('faixa de nível vale a partir do menor; sem nível na ficha, não avisa', () => {
  assert.equal(acimaDoNivel({ nivel: 'intermediário a avançado' }, { nivel: 'intermediario' }), false);
  assert.equal(acimaDoNivel({ nivel: 'intermediário a avançado' }, { nivel: 'iniciante' }), true);
  assert.equal(acimaDoNivel({ nivel: null }, { nivel: 'iniciante' }), false);
});
test('trilha longa e pico distante só viram destaque quando a pessoa pede', () => {
  const perfil = { nivel: 'avancado' };
  for (const pico of [{ nivel: null, longe: true }, { nivel: null, trilha: 'longa' }]) {
    assert.equal(podeDestacar(pico, perfil), false);
    assert.equal(podeDestacar(pico, { ...perfil, destacarLonge: true }), true);
  }
  assert.equal(podeDestacar({ nivel: null, trilha: 'curta' }, perfil), true);
  assert.equal(podeDestacar({ nivel: 'avançado' }, { nivel: 'iniciante', destacarLonge: true }), false);
});
