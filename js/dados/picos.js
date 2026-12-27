// Ficha de cada pico. Direções em graus, sempre "de onde vem" (0 = norte, 90 = leste).
//   praia:     coordenada usada para o vento
//   mar:       ponto em mar aberto usado para as ondas. Não use a coordenada da praia:
//              o modelo tem ~8 km e pode cair em água abrigada (ver CLAUDE.md)
//   swell:     direção ideal da ondulação
//   terral:    direção ideal do vento, de terra para o mar
//   exposicao: quanto do mar aberto chega à praia (0 a 1). Estimativa a calibrar
//   mare:      'baixa', 'alta' ou null quando não há preferência conhecida
//   confirmado: false = ficha estimada ou com fontes em conflito

const SF = 'https://www.surf-forecast.com/breaks/';

const MAR = {
  norte: [-27.38, -48.33],
  nordeste: [-27.46, -48.33],
  leste: [-27.58, -48.33],
  joaquina: [-27.65, -48.38],
  campeche: [-27.72, -48.42],
  sul: [-27.8, -48.42],
  guarda: [-27.92, -48.42],
  palmas: [-27.32, -48.42],
};

const ESTIMADA = 'Ficha estimada pela orientação da praia.';

export const PICOS = [
  { id: 'brava', nome: 'Brava', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.398, -48.414], mar: MAR.norte,
    swell: 80, terral: 235, exposicao: 0.85, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'ingleses', nome: 'Ingleses', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.435, -48.392], mar: MAR.norte,
    swell: 75, terral: 225, exposicao: 0.75, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'santinho', nome: 'Santinho', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.462, -48.376], mar: MAR.nordeste,
    swell: 135, terral: 292, exposicao: 1, mare: null, confirmado: false,
    nota: 'A fonte se contradiz no vento: o resumo diz oés-noroeste e o texto diz nordeste.',
    perigos: 'Correntes, pedras e ouriços', fonte: SF + 'Santinho' },
  { id: 'mocambique', nome: 'Moçambique', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.5, -48.41], mar: MAR.nordeste,
    swell: 135, terral: 315, exposicao: 1, mare: null, confirmado: true, nota: null,
    perigos: 'Correntes fortes', fonte: SF + 'Mocambique' },
  { id: 'barra', nome: 'Barra da Lagoa', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.573, -48.425], mar: MAR.leste,
    swell: 67, terral: 247, exposicao: 0.7, mare: null, confirmado: true, nota: null,
    perigos: 'Costuma ter bastante gente na água', fonte: SF + 'Barra-da-Lagoa' },
  { id: 'galheta', nome: 'Galheta', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.592, -48.427], mar: MAR.leste,
    swell: 112, terral: 292, exposicao: 1, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'mole', nome: 'Mole', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.602, -48.433], mar: MAR.leste,
    swell: 112, terral: 292, exposicao: 1, mare: null, confirmado: false,
    nota: 'A fonte se contradiz no vento: o resumo diz oés-noroeste e o texto diz sul.',
    perigos: 'Correntes perigosas', fonte: SF + 'Praia-Mole' },
  { id: 'joaquina', nome: 'Joaquina', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.629, -48.449], mar: MAR.joaquina,
    swell: 135, terral: 315, exposicao: 1, mare: null, confirmado: true, nota: null,
    perigos: 'Correntes perigosas e bastante gente na água', fonte: SF + 'Joaquina' },
  { id: 'campeche', nome: 'Campeche', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.69, -48.48], mar: MAR.campeche,
    swell: 180, terral: 315, exposicao: 1, mare: null, confirmado: true, nota: null,
    perigos: 'Correntes fortes', fonte: SF + 'Campeche' },
  { id: 'morro-das-pedras', nome: 'Morro das Pedras', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.715, -48.503], mar: MAR.campeche,
    swell: 135, terral: 300, exposicao: 1, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'armacao', nome: 'Armação', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.75, -48.502], mar: MAR.sul,
    swell: 100, terral: 270, exposicao: 0.7, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'matadeiro', nome: 'Matadeiro', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.755, -48.499], mar: MAR.sul,
    swell: 135, terral: 225, exposicao: 0.85, mare: null, confirmado: false,
    nota: 'A fonte se contradiz no swell: o texto diz sudeste e o resumo diz nordeste.',
    perigos: 'Correntes perigosas', fonte: SF + 'Matadeiro' },
  { id: 'lagoinha-do-leste', nome: 'Lagoinha do Leste', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.775, -48.487], mar: MAR.sul,
    swell: 135, terral: 315, exposicao: 1, mare: null, confirmado: true, nota: 'Acesso só por trilha ou barco.',
    perigos: 'Correntes fortes', fonte: SF + 'Lagoinhado-Leste' },
  { id: 'acores', nome: 'Açores', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.784, -48.524], mar: MAR.sul,
    swell: 165, terral: 345, exposicao: 1, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'solidao', nome: 'Solidão', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.794, -48.533], mar: MAR.sul,
    swell: 160, terral: 340, exposicao: 0.9, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'guarda-do-embau', nome: 'Guarda do Embaú', cidade: 'Palhoça', regiao: 'metropolitana', praia: [-27.905, -48.59], mar: MAR.guarda,
    swell: 135, terral: 292, exposicao: 1, mare: 'baixa', confirmado: true, nota: 'Para chegar à praia é preciso atravessar o Rio da Madre.',
    perigos: 'Bastante gente na água pode deixar o surf perigoso', fonte: SF + 'Guardado-Embau' },
  { id: 'pinheira', nome: 'Pinheira', cidade: 'Palhoça', regiao: 'metropolitana', praia: [-27.885, -48.585], mar: MAR.guarda,
    swell: 110, terral: 280, exposicao: 0.7, mare: null, confirmado: false, nota: ESTIMADA, perigos: null, fonte: null },
  { id: 'palmas', nome: 'Palmas', cidade: 'Governador Celso Ramos', regiao: 'metropolitana', praia: [-27.32, -48.54], mar: MAR.palmas,
    swell: 90, terral: 225, exposicao: 0.8, mare: 'alta', confirmado: true, nota: 'Só funciona com as condições certas.',
    perigos: 'Correntes perigosas', fonte: SF + 'Palmas' },
];

export const picoPorId = (id) => PICOS.find((p) => p.id === id) ?? null;
