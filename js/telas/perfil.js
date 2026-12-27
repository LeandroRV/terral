import { BAIRROS, NIVEIS, lerPerfil, salvarPerfil } from '../perfil.js';

const opcoes = (itens, atual) => Object.entries(itens)
  .map(([id, { nome }]) => `<option value="${id}" ${id === atual ? 'selected' : ''}>${nome}</option>`).join('');

const faixa = (prefixo, titulo, { inicio, fim }) => `<fieldset><legend>${titulo}</legend>
  <label>Das <input type="number" name="${prefixo}Inicio" min="0" max="23" value="${inicio}" required> h</label>
  <label>às <input type="number" name="${prefixo}Fim" min="1" max="24" value="${fim}" required> h</label></fieldset>`;

export function telaPerfil(tela) {
  const p = lerPerfil();
  tela.innerHTML = `<h1>Seu surf</h1>
    <p class="sub">Isto ajusta as notas e fica guardado só neste aparelho.</p>
    <form class="perfil">
      <label>Nível <select name="nivel">${opcoes(NIVEIS, p.nivel)}</select></label>
      <fieldset><legend>Altura de onda que você gosta</legend>
        <label>De <input type="number" name="min" min="0.2" max="4" step="0.1" value="${p.min}" required> m</label>
        <label>até <input type="number" name="max" min="0.3" max="6" step="0.1" value="${p.max}" required> m</label></fieldset>
      <label>De onde você sai <select name="bairro"><option value="">Não considerar a distância</option>${opcoes(BAIRROS, p.bairro)}</select></label>
      ${faixa('semana', 'Horário livre de segunda a sexta', p.semana)}
      ${faixa('fds', 'Horário livre no fim de semana', p.fimDeSemana)}
      <button type="submit">Salvar perfil</button>
      <p role="status"></p>
    </form>`;

  const form = tela.querySelector('form');
  form.nivel.addEventListener('change', () => {
    form.min.value = NIVEIS[form.nivel.value].min;
    form.max.value = NIVEIS[form.nivel.value].max;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = (campo) => Number(form.elements[campo].value);
    const recado = form.querySelector('[role=status]');
    if (n('min') >= n('max')) { recado.textContent = 'A altura máxima precisa ser maior que a mínima.'; return; }
    if (n('semanaInicio') >= n('semanaFim') || n('fdsInicio') >= n('fdsFim')) {
      recado.textContent = 'O horário final precisa ser depois do inicial.';
      return;
    }
    try {
      salvarPerfil({
        nivel: form.nivel.value, min: n('min'), max: n('max'), bairro: form.bairro.value,
        semana: { inicio: n('semanaInicio'), fim: n('semanaFim') },
        fimDeSemana: { inicio: n('fdsInicio'), fim: n('fdsFim') },
      });
      recado.innerHTML = 'Perfil salvo. <a href="#/">Ver o ranking</a>';
    } catch {
      recado.textContent = 'O navegador bloqueou o armazenamento, então o perfil não foi salvo.';
    }
  });
}
