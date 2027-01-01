import test from 'node:test';
import assert from 'node:assert/strict';
import { afastar, moldura, noMundo } from '../js/nucleo/projecao.js';
import { melhorJanela } from '../js/nucleo/janela.js';
import { PICOS } from '../js/dados/picos.js';

test('a projeção põe o centro do mundo no meio, o norte em cima e o leste à direita', () => {
  const meio = noMundo([0, 0], 1);
  assert.ok(Math.abs(meio.x - 256) < 1e-6 && Math.abs(meio.y - 256) < 1e-6);
  const [brava, acores] = ['brava', 'acores'].map((id) => noMundo(PICOS.find((p) => p.id === id).praia, 11));
  assert.ok(brava.y < acores.y && brava.x > acores.x);
});
test('a moldura contém todos os pontos, com folga', () => {
  assert.deepEqual(moldura([{ x: 10, y: 5 }, { x: 30, y: 25 }], 10), { x: 0, y: -5, largura: 40, altura: 40 });
});
test('marcadores dos picos não se cobrem, e o ponto original não muda', () => {
  const pontos = PICOS.map((p) => noMundo(p.praia, 11));
  const saida = afastar(pontos, 34);
  saida.forEach((a, i) => {
    assert.equal(a.x, pontos[i].x);
    for (const b of saida.slice(i + 1)) assert.ok(Math.hypot(a.mx - b.mx, a.my - b.my) > 32);
  });
});
test('com dois horários livres, a janela fica inteira dentro de um deles', () => {
  const horas = Array.from({ length: 24 }, (_, hora) => ({ hora, nota: hora === 12 ? 9 : 6 }));
  const sol = { nascer: '2027-01-01T05:00', por: '2027-01-01T20:00' };
  const livres = [{ inicio: 5, fim: 8 }, { inicio: 17, fim: 20 }];
  const janela = melhorJanela(horas, { ...sol, livres });
  assert.ok(livres.some((l) => janela.inicio >= l.inicio && janela.fim <= l.fim));
  assert.equal(janela.nota, 6);
});
