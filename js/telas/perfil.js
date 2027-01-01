import { previsao } from '../dados/api.js';
import { picoPorId } from '../dados/picos.js';
import { lerFavoritos, salvarFavoritos } from '../favoritos.js';
import { montarDestaques } from '../nucleo/destaques.js';
import { lerPerfil, salvarPerfil } from '../perfil.js';
import { campoAltura, campoBairro, campoNivel, lerCampos, ligarCampos } from './camposDoPerfil.js';
import { decimal, diasValidos, nomeDoDia, ranquear } from './comum.js';

const DIAS = { semana: 'Segunda a sexta', fimDeSemana: 'Fim de semana' };
const HORAS = Array.from({ length: 25 }, (_, h) => h);

const seletorDeHora = (rotulo, ponta, valor) => `<label>${rotulo} <select data-ponta="${ponta}">
  ${HORAS.slice(ponta === 'fim' ? 1 : 0, ponta === 'fim' ? 25 : 24).map((h) => `<option value="${h}" ${h === valor ? 'selected' : ''}>${h}h</option>`).join('')}</select></label>`;

const blocoDeHorarios = (id, livres) => `<fieldset data-dias="${id}"><legend>Horário livre: ${DIAS[id].toLowerCase()}</legend>
  ${livres.map(({ inicio, fim }, i) => `<div class="intervalo">${seletorDeHora('Das', 'inicio', inicio)}${seletorDeHora('às', 'fim', fim)}
    ${livres.length > 1 ? `<button type="button" class="ligacao" data-tirar="${i}">Remover<span class="so-leitor"> o ${i + 1}º horário</span></button>` : ''}</div>`).join('')}
  ${livres.length < 2 ? '<button type="button" class="ligacao" data-por>Adicionar outro horário</button>' : ''}</fieldset>`;

const listaDeFavoritos = (ids) => `<h2>Favoritos</h2>
  ${ids.length === 0 ? '<p class="sub">Nenhum ainda. Toque em Favoritar na tela de um pico.</p>'
    : `<p class="sub">Aparecem nesta ordem nos destaques.</p><ol class="favoritos">${ids.map((id, i) => `<li><a href="#/pico/${id}">${picoPorId(id).nome}</a>
      <button type="button" data-subir="${id}" ${i === 0 ? 'disabled' : ''} aria-label="Subir ${picoPorId(id).nome}">↑</button>
      <button type="button" class="ligacao" data-remover="${id}">Remover<span class="so-leitor"> ${picoPorId(id).nome}</span></button></li>`).join('')}</ol>`}`;

/** O melhor do dia com este perfil, hoje ou amanhã se hoje já acabou. */
function melhorCom(dados, perfil) {
  for (const { data } of diasValidos(dados.picos[Object.keys(dados.picos)[0]].dias).slice(0, 2)) {
    const melhor = montarDestaques(ranquear(dados, data, perfil), []).find((d) => d.melhorDoDia)?.analise;
    if (melhor) return { nome: melhor.pico.nome, texto: `${melhor.pico.nome}, ${decimal(melhor.janela.nota)}`, dia: nomeDoDia(data).toLowerCase() };
  }
  return null;
}

export function telaPerfil(tela) {
  let p = lerPerfil();
  tela.innerHTML = `<h1>Seu surf</h1>
    <p class="sub">Cada mudança é salva na hora e fica só neste aparelho.</p>
    <p class="salvo" role="status"></p>
    <form class="perfil">${campoNivel(p.nivel)}${campoAltura(p)}${campoBairro(p.bairro)}
      <div class="horarios"></div>
      <label class="marcar"><input type="checkbox" name="destacarLonge" ${p.destacarLonge ? 'checked' : ''}>
        <span>Picos distantes ou de trilha longa podem ser o melhor do dia</span></label></form>
    <section class="meus-favoritos"></section>`;
  const form = tela.querySelector('form');
  const recado = tela.querySelector('.salvo');
  const horarios = tela.querySelector('.horarios');
  const favoritos = tela.querySelector('.meus-favoritos');
  const desenharHorarios = () => { horarios.innerHTML = Object.keys(DIAS).map((id) => blocoDeHorarios(id, p[id])).join(''); };
  const meus = () => lerFavoritos().filter(picoPorId);
  const desenharFavoritos = () => { favoritos.innerHTML = listaDeFavoritos(meus()); };

  let pedido = 0;
  let espera;
  const avisar = (texto) => {
    recado.textContent = texto;
    clearTimeout(espera);
    espera = setTimeout(() => { recado.textContent = ''; }, 8000);
  };
  const salvar = async (mudanca) => {
    const antes = p;
    p = { ...p, ...mudanca };
    try { salvarPerfil(p); } catch {
      avisar('O navegador bloqueou o armazenamento, então o perfil não foi salvo.');
      return;
    }
    avisar('Salvo.');
    const meu = ++pedido;
    const dados = await previsao().catch(() => null);
    if (!dados || meu !== pedido) return;
    const [velho, novo] = [melhorCom(dados, antes), melhorCom(dados, p)];
    if (novo) avisar(`Salvo. Melhor de ${novo.dia}: ${novo.texto}${velho && velho.texto !== novo.texto ? ` (antes: ${velho.texto})` : ''}.`);
  };

  ligarCampos(form);
  desenharHorarios();
  desenharFavoritos();

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => {
    const bloco = e.target.closest('[data-dias]');
    if (!bloco) { salvar({ ...lerCampos(form), destacarLonge: form.elements.destacarLonge.checked }); return; }
    const livres = [...bloco.querySelectorAll('.intervalo')].map((i) => {
      const [inicio, fim] = ['inicio', 'fim'].map((ponta) => Number(i.querySelector(`[data-ponta=${ponta}]`).value));
      // Fim antes do início: a ponta que a pessoa não mexeu acompanha.
      if (fim > inicio) return { inicio, fim };
      return e.target.dataset.ponta === 'inicio' ? { inicio, fim: inicio + 1 } : { inicio: fim - 1, fim };
    });
    const posicao = [...bloco.querySelectorAll('select')].indexOf(e.target);
    salvar({ [bloco.dataset.dias]: livres });
    desenharHorarios();
    horarios.querySelectorAll(`[data-dias=${bloco.dataset.dias}] select`)[posicao]?.focus();
  });
  horarios.addEventListener('click', (e) => {
    const id = e.target.closest('[data-dias]')?.dataset.dias;
    const tirar = e.target.closest('[data-tirar]');
    if (tirar) salvar({ [id]: p[id].filter((_, i) => i !== Number(tirar.dataset.tirar)) });
    else if (e.target.closest('[data-por]')) salvar({ [id]: [...p[id], { inicio: 17, fim: 20 }] });
    else return;
    desenharHorarios();
    horarios.querySelector(`[data-dias=${id}] select`).focus();
  });
  favoritos.addEventListener('click', (e) => {
    const { subir, remover } = e.target.closest('button')?.dataset ?? {};
    if (!subir && !remover) return;
    const ids = meus();
    if (subir) {
      const i = ids.indexOf(subir);
      [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
    }
    try {
      salvarFavoritos(ids.filter((id) => id !== remover));
      avisar(subir ? 'Ordem salva.' : `${picoPorId(remover).nome} saiu dos favoritos.`);
    } catch {
      avisar('O navegador bloqueou o armazenamento, então nada mudou.');
    }
    desenharFavoritos();
    (favoritos.querySelector(`[data-subir="${subir}"]:not(:disabled)`) ?? favoritos.querySelector('a, h2'))?.focus();
  });
}
