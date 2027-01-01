// Preferências pessoais. Ficam só neste aparelho; nunca coloque valores seus no código.
const CHAVE = 'terral:perfil:v1';

export const NIVEIS = {
  iniciante: { nome: 'Iniciante', min: 0.4, max: 1 },
  intermediario: { nome: 'Intermediário', min: 0.6, max: 1.6 },
  avancado: { nome: 'Avançado', min: 0.9, max: 2.5 },
};

export const BAIRROS = {
  centro: { nome: 'Centro', local: [-27.595, -48.549] },
  continente: { nome: 'Continente', local: [-27.595, -48.585] },
  trindade: { nome: 'Trindade', local: [-27.589, -48.522] },
  santoAntonio: { nome: 'Santo Antônio de Lisboa', local: [-27.507, -48.519] },
  canasvieiras: { nome: 'Canasvieiras', local: [-27.43, -48.46] },
  ingleses: { nome: 'Ingleses', local: [-27.436, -48.396] },
  lagoa: { nome: 'Lagoa da Conceição', local: [-27.604, -48.465] },
  rioTavares: { nome: 'Rio Tavares', local: [-27.645, -48.477] },
  campeche: { nome: 'Campeche', local: [-27.677, -48.49] },
  ribeirao: { nome: 'Ribeirão da Ilha', local: [-27.717, -48.563] },
  saoJose: { nome: 'São José', local: [-27.614, -48.628] },
  palhoca: { nome: 'Palhoça', local: [-27.645, -48.668] },
};

const PADRAO = {
  nivel: 'intermediario', min: 0.6, max: 1.6, bairro: '',
  semana: [{ inicio: 5, fim: 20 }], fimDeSemana: [{ inicio: 5, fim: 20 }],
  destacarLonge: false,
};

// Perfis antigos guardam um horário só, fora de lista.
const emLista = (livres) => (Array.isArray(livres) ? livres : [livres]);

export function lerPerfil() {
  try {
    const p = { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE)) };
    return { ...p, semana: emLista(p.semana), fimDeSemana: emLista(p.fimDeSemana) };
  } catch {
    return { ...PADRAO };
  }
}

let dispensado = false;
export const dispensarBoasVindas = () => { dispensado = true; };
/** Falta responder as perguntas do primeiro uso? Sem armazenamento, pergunta uma vez por abertura. */
export function primeiroUso() {
  if (dispensado) return false;
  try { return localStorage.getItem(CHAVE) === null; } catch { return true; }
}

export const salvarPerfil = (perfil) => localStorage.setItem(CHAVE, JSON.stringify(perfil));

/** Intervalos livres do dia: [{inicio, fim}]. */
export function horarios(perfil, data) {
  const dia = new Date(`${data}T12:00:00Z`).getUTCDay();
  return dia === 0 || dia === 6 ? perfil.fimDeSemana : perfil.semana;
}

/** Distância em linha reta, em km, ou null sem bairro definido. */
export function distancia(perfil, pico) {
  const origem = BAIRROS[perfil.bairro]?.local;
  if (!origem) return null;
  const rad = Math.PI / 180;
  const x = (pico.praia[1] - origem[1]) * Math.cos(origem[0] * rad);
  const y = pico.praia[0] - origem[0];
  return Math.round(Math.hypot(x, y) * 111.2);
}
