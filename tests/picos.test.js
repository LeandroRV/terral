import test from 'node:test';
import assert from 'node:assert/strict';
import { PICOS } from '../js/dados/picos.js';
import { montar } from '../js/dados/api.js';

const naRegiao = ([lat, lon]) => lat > -28.1 && lat < -27.2 && lon > -48.7 && lon < -48.2;

test('toda ficha está completa', () => {
  assert.equal(new Set(PICOS.map((p) => p.id)).size, PICOS.length);
  for (const p of PICOS) {
    assert.ok(p.nome && p.cidade, p.id);
    assert.ok(['floripa', 'metropolitana'].includes(p.regiao), p.id);
    assert.ok(naRegiao(p.praia) && naRegiao(p.mar), p.id);
    assert.ok(p.mar[1] > p.praia[1], `${p.id}: o ponto das ondas fica a leste da praia`);
    for (const g of [p.swell, p.terral]) assert.ok(g >= 0 && g < 360, p.id);
    assert.ok(p.exposicao > 0 && p.exposicao <= 1, p.id);
    assert.ok([null, 'baixa', 'alta'].includes(p.mare), p.id);
    assert.ok(p.fonte || !p.confirmado, `${p.id}: ficha confirmada precisa de fonte`);
    assert.ok(Array.isArray(p.acesso) && naRegiao(p.acesso), `acesso de ${p.id}`);
    assert.ok(p.nivel === null || ['iniciante', 'iniciante a intermediário', 'intermediário', 'intermediário a avançado', 'avançado'].includes(p.nivel), p.id);
    assert.ok(p.frequencia === null || ['pouco frequente', 'regular', 'quebra com frequência'].includes(p.frequencia), p.id);
  }
});

test('hora sem dado de onda fica nula, e a maré é relativa ao dia', () => {
  const pico = { id: 'x', mar: [-27.6, -48.3] };
  const time = ['2026-12-27T00:00', '2026-12-27T01:00'];
  const onda = { hourly: { time, wave_height: [1.2, null], sea_level_height_msl: [-0.2, 0.4] } };
  const ar = { hourly: { time, wind_speed_10m: [0, 12] }, daily: { time: ['2026-12-27'], sunrise: ['2026-12-27T05:18'], sunset: ['2026-12-27T19:10'] } };
  const [dia] = montar([pico], ['-27.6,-48.3'], [onda], [ar]).x.dias;
  assert.deepEqual(dia.horas.map((h) => h.altura), [1.2, null]);
  assert.deepEqual(dia.horas.map((h) => h.vento), [0, 12]);
  assert.deepEqual(dia.horas.map((h) => h.mareRelativa), [0, 1]);
});
