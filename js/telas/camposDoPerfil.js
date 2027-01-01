// Campos usados no perfil e nas boas-vindas.
import { BAIRROS, NIVEIS } from '../perfil.js';
import { decimal, metros } from './comum.js';

const PASSO = 0.1;
const MENOR = 0.2;

export const campoNivel = (atual) => `<fieldset class="segmentos"><legend>Seu nível</legend>
  ${Object.entries(NIVEIS).map(([id, { nome }]) => `<label><input type="radio" name="nivel" value="${id}" ${id === atual ? 'checked' : ''}><span>${nome}</span></label>`).join('')}</fieldset>`;

export function campoAltura({ min, max }) {
  const teto = Math.max(4, max);
  const controle = (nome, rotulo, valor) => `<label>${rotulo}
    <input type="range" name="${nome}" min="${MENOR}" max="${teto}" step="${PASSO}" value="${valor}"></label>`;
  return `<fieldset class="altura"><legend>Altura de onda que você gosta</legend>
    <output class="altura-atual"></output>
    ${controle('min', 'De', min)}${controle('max', 'Até', max)}</fieldset>`;
}

export const campoBairro = (atual) => `<label>De onde você sai <select name="bairro"><option value="">Não considerar a distância</option>
  ${Object.entries(BAIRROS).map(([id, { nome }]) => `<option value="${id}" ${id === atual ? 'selected' : ''}>${nome}</option>`).join('')}</select></label>`;

/** Mantém a mínima abaixo da máxima e sugere a altura quando o nível muda. */
export function ligarCampos(form) {
  const { min, max } = form.elements;
  const mostrar = () => {
    form.querySelector('.altura-atual').textContent = `${decimal(Number(min.value))} a ${metros(Number(max.value))}`;
    min.setAttribute('aria-valuetext', metros(Number(min.value)));
    max.setAttribute('aria-valuetext', metros(Number(max.value)));
  };
  form.addEventListener('input', (e) => {
    if (e.target.name === 'nivel') {
      min.value = NIVEIS[e.target.value].min;
      max.value = NIVEIS[e.target.value].max;
    }
    if (e.target === min && Number(min.value) >= Number(max.value)) {
      max.value = Number(min.value) + PASSO;
      if (Number(min.value) >= Number(max.value)) min.value = Number(max.value) - PASSO;
    }
    if (e.target === max && Number(max.value) <= Number(min.value)) {
      min.value = Number(max.value) - PASSO;
      if (Number(max.value) <= Number(min.value)) max.value = Number(min.value) + PASSO;
    }
    mostrar();
  });
  mostrar();
}

export const lerCampos = (form) => ({
  nivel: form.elements.nivel.value, min: Number(form.elements.min.value), max: Number(form.elements.max.value), bairro: form.elements.bairro.value,
});
