// Filtros rápidos, iguais na lista e no mapa.
import { lerFiltros, salvarFiltros } from '../filtros.js';
import { FILTROS } from '../nucleo/filtros.js';

export const SEM_RESULTADO = `<section class="aviso"><h2>Nenhum pico com esses filtros</h2>
  <p>Desligue um deles para ver mais opções.</p><button type="button" data-limpar>Limpar filtros</button></section>`;

// Sem bairro não há distância: o filtro leva ao lugar de informar.
export const chips = (ativos, perfil) => `<div class="chips" role="group" aria-label="Filtrar os picos">
  ${Object.entries(FILTROS).map(([id, { nome }]) => (id === 'perto' && !perfil.bairro
    ? `<a href="#/perfil">${nome}<span class="so-leitor">: informe seu bairro no perfil</span></a>`
    : `<button type="button" data-filtro="${id}" aria-pressed="${ativos.includes(id)}">${nome}</button>`)).join('')}</div>`;

/** @param redesenhar chamado depois de salvar a escolha */
export function ligarFiltros(tela, redesenhar) {
  const faixa = tela.querySelector('.chips');
  faixa.addEventListener('click', (e) => {
    const id = e.target.closest('[data-filtro]')?.dataset.filtro;
    if (!id) return;
    const ativos = lerFiltros();
    const posicao = faixa.scrollLeft;
    salvarFiltros(ativos.includes(id) ? ativos.filter((f) => f !== id) : [...ativos, id]);
    redesenhar();
    // A tela foi redesenhada: devolve o foco e a posição da faixa.
    tela.querySelector('.chips').scrollLeft = posicao;
    tela.querySelector(`[data-filtro="${id}"]`).focus({ preventScroll: true });
  });
  tela.querySelector('[data-limpar]')?.addEventListener('click', () => {
    salvarFiltros([]);
    redesenhar();
    tela.querySelector('.chips button').focus({ preventScroll: true });
  });
}
