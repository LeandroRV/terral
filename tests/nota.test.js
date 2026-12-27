import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliar, diferenca, rumo, tipoDeVento } from '../js/nucleo/nota.js';

const pico = { swell: 135, terral: 315, exposicao: 1, mare: null };
const perfil = { min: 0.6, max: 1.6 };
const hora = { altura: 1.2, direcao: 135, periodo: 8, swellAltura: 1, swellPeriodo: 9, vento: 15, ventoDirecao: 315, mareRelativa: 0.5 };
const nota = (mudanca, p = pico) => avaliar({ ...hora, ...mudanca }, p, perfil).valor;

test('direções dão a volta no norte', () => {
  assert.equal(diferenca(350, 10), 20);
  assert.equal(rumo(359), 'N');
  assert.equal(rumo(135), 'SE');
});

test('classifica o vento em relação à praia', () => {
  assert.equal(tipoDeVento(315, 315), 'terral');
  assert.equal(tipoDeVento(45, 315), 'lateral');
  assert.equal(tipoDeVento(135, 315), 'maral');
});

test('vento terral supera vento maral', () => assert.ok(nota({}) > nota({ ventoDirecao: 135 }) + 2));
test('ondulação alinhada supera desalinhada', () => assert.ok(nota({}) > nota({ direcao: 20 }) + 1));
test('mar acima do limite derruba a nota', () => assert.ok(nota({ altura: 3 }) < 3));
test('período curto não passa de "dá para surfar"', () => assert.ok(nota({ periodo: 6, swellPeriodo: 6 }) < 7));
test('dia muito bom passa de 8,5', () => assert.ok(nota({ periodo: 10, swellPeriodo: 11 }) >= 8.5));
test('mar flat derruba a nota', () => assert.ok(nota({ altura: 0.2 }) < 3));
test('maral forte limita a nota mesmo com o resto bom', () => assert.ok(nota({ ventoDirecao: 135, vento: 35 }) <= 3));

test('dado ausente não vira zero', () => {
  for (const campo of ['altura', 'direcao', 'periodo', 'vento', 'ventoDirecao']) {
    assert.equal(avaliar({ ...hora, [campo]: null }, pico, perfil), null, campo);
  }
});

test('a maré só conta quando o pico tem preferência', () => {
  assert.equal(nota({ mareRelativa: 0 }), nota({ mareRelativa: 1 }));
  const baixa = { ...pico, mare: 'baixa' };
  assert.ok(nota({ mareRelativa: 0 }, baixa) > nota({ mareRelativa: 1 }, baixa));
  assert.equal(nota({ mareRelativa: null }, baixa), nota({}));
});
