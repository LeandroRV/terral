import { dispensarBoasVindas, lerPerfil, salvarPerfil } from '../perfil.js';
import { campoAltura, campoBairro, campoNivel, lerCampos, ligarCampos } from './camposDoPerfil.js';

/** Três perguntas no primeiro uso, para a nota já nascer certa. */
export function telaBoasVindas(tela, seguir) {
  const p = lerPerfil();
  tela.innerHTML = `<h1>Como é o seu surf?</h1>
    <p class="sub">Três respostas ajustam as notas de todos os picos. Ficam só neste aparelho, e você muda quando quiser no Perfil.</p>
    <form class="perfil boas-vindas">${campoNivel(p.nivel)}${campoAltura(p)}${campoBairro(p.bairro)}
      <div class="acoes"><button type="submit">Ver onde surfar</button>
        <button type="button" class="ligacao" data-pular>Usar o padrão</button></div></form>`;
  const form = tela.querySelector('form');
  ligarCampos(form);
  const concluir = (perfil) => {
    dispensarBoasVindas();
    try { salvarPerfil(perfil); } catch { /* sem armazenamento: vale o padrão */ }
    seguir();
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); concluir({ ...p, ...lerCampos(form) }); });
  form.querySelector('[data-pular]').addEventListener('click', () => concluir(p));
}
