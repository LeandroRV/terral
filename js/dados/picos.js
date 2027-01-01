// Ficha de cada pico. Direções em graus, sempre "de onde vem" (0 = norte, 90 = leste).
//   praia:     coordenada na praia, usada para o vento e para o marcador do mapa
//   acesso:    aonde a navegação leva: estacionamento, fim de rua ou começo de trilha
//   comoChegar: aviso quando não se chega de carro à areia ou o ponto é aproximado
//   endereco:  endereço do acesso, só quando veio do dono ou da ficha do lugar no Google Maps
//   mar:       ponto em mar aberto usado para as ondas. Não use a coordenada da praia:
//              o modelo tem ~8 km e pode cair em água abrigada (ver CLAUDE.md)
//   swell:     direção ideal da ondulação. Se a fonte lista várias, é o meio delas
//   terral:    direção ideal do vento. Se a fonte lista várias, é o meio delas
//   ondas, ventos: as direções como a fonte lista, só para mostrar na ficha
//   exposicao: quanto do mar aberto chega à praia (0 a 1). Estimativa a calibrar
//   mare:      'baixa', 'alta' ou null quando não há preferência conhecida
//   trilha:    'curta' ou 'longa' quando o acesso é a pé; longe: fora da Grande Florianópolis
//   nivel, frequencia: como a fonte classifica, ou null
//   confirmado: false = ficha ainda não confirmada ou com fontes em conflito
// O que cada fonte diz está em docs/fontes.md.

const SF = 'https://www.surf-forecast.com/breaks/';
const AINA = 'https://irp.cdn-website.com/8aca1289/files/uploaded/Guia-Aina-Surf-v2.pdf';
const WM = 'https://www.wavemasterai.com.br/previsao-ondas/brasil/santa-catarina/';

const MAR = {
  norte: [-27.38, -48.33],
  nordeste: [-27.46, -48.33],
  leste: [-27.58, -48.33],
  joaquina: [-27.65, -48.38],
  campeche: [-27.72, -48.42],
  sul: [-27.8, -48.42],
  guarda: [-27.92, -48.42],
  palmas: [-27.32, -48.42],
  naufragados: [-27.88, -48.48],
  garopaba: [-28.08, -48.53],
};

const ESTIMADA = 'Ficha estimada pela orientação da praia.';

export const PICOS = [
  { id: 'sovaco-da-cobra', nome: 'Sovaco da Cobra', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.437, -48.505], acesso: [-27.43713, -48.50523], mar: MAR.norte,
    comoChegar: 'Ponto aproximado: confirme o canto em Jurerê.',
    swell: 90, ondas: 'L', terral: 180, ventos: 'S', exposicao: 0.25, mare: null, confirmado: false,
    nivel: 'iniciante', frequencia: null, perigos: null, fonte: AINA,
    nota: 'Canto de Jurerê. Só quebra com ondulação grande de leste. Posição aproximada.' },
  { id: 'lambe-lambe', nome: 'Lambe-Lambe (Lagoinha do Norte)', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.3889, -48.4249], acesso: [-27.38985, -48.42208], mar: MAR.norte,
    endereco: 'Estr. Jorn. Jaime de Arruda Ramos, 1280, Ponta das Canas',
    swell: 67, ondas: 'L e NE', terral: 135, ventos: 'S e L', exposicao: 0.3, mare: null, confirmado: false,
    nivel: 'avançado', frequencia: 'pouco frequente', perigos: 'Correnteza forte e pedras', fonte: AINA,
    nota: 'Entre Ponta das Canas e a Praia Brava. Só quebra com ondulação grande.' },
  { id: 'brava', nome: 'Brava', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.398, -48.414], acesso: [-27.39779, -48.41513], mar: MAR.norte,
    swell: 112, ondas: 'L e SE', terral: 292, ventos: 'O e NO', exposicao: 0.85, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'quebra com frequência', perigos: 'Fundo irregular', fonte: AINA,
    nota: 'Funciona em várias condições. Fácil acesso e cheia no verão.' },
  { id: 'ingleses', nome: 'Ingleses', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.435, -48.392], acesso: [-27.43596, -48.39174], mar: MAR.norte,
    swell: 67, ondas: 'L e NE', terral: 202, ventos: 'S e SO', exposicao: 0.6, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'pouco frequente', perigos: null, fonte: AINA,
    nota: 'Flat na maior parte do tempo. Com ondulação grande, funciona quando as vizinhas estão ruins.' },
  { id: 'santinho', nome: 'Santinho', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.462, -48.376], acesso: [-27.46094, -48.37804], mar: MAR.nordeste,
    swell: 135, ondas: 'L, SE e S', terral: 315, ventos: 'N, NO e O', exposicao: 1, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'regular', perigos: 'Correntes, pedras e ouriços', fonte: AINA,
    nota: 'Com mais de 2 m de leste, quebra a laje no canto esquerdo.' },
  { id: 'mocambique', nome: 'Moçambique', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.5, -48.401], acesso: [-27.50015, -48.4014], mar: MAR.nordeste,
    comoChegar: 'Ponto na estrada do parque, perto da areia. A praia tem vários acessos.',
    swell: 135, ondas: 'L, SE e S', terral: 315, ventos: 'N, NO e O', exposicao: 1, mare: null, confirmado: true,
    nivel: 'intermediário', frequencia: 'quebra com frequência', perigos: 'Correntes fortes e arrebentação pesada', fonte: AINA,
    nota: 'Várias valas ao longo da praia. O acesso ao canto esquerdo é só de 4x4.' },
  { id: 'barra', nome: 'Barra da Lagoa', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.573, -48.425], acesso: [-27.57454, -48.42338], mar: MAR.leste,
    swell: 112, ondas: 'L e SE', terral: 225, ventos: 'S, SO e O', exposicao: 0.7, mare: null, confirmado: true,
    nivel: 'iniciante', frequencia: 'regular', perigos: 'Costuma ter bastante gente na água', fonte: AINA,
    nota: 'Onda fácil, boa para começar.' },
  { id: 'galheta', nome: 'Galheta', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.592, -48.427], acesso: [-27.60311, -48.43524], mar: MAR.leste,
    trilha: 'curta',
    comoChegar: 'A navegação leva ao estacionamento da Mole. De lá, siga pela trilha.',
    swell: 67, ondas: 'L e NE', terral: 292, ventos: 'O e NO', exposicao: 1, mare: null, confirmado: false,
    nivel: 'avançado', frequencia: 'regular', perigos: null, fonte: AINA,
    nota: 'Acesso por trilha a partir da Praia Mole. Área de naturismo.' },
  { id: 'mole', nome: 'Mole', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.602, -48.433], acesso: [-27.60311, -48.43524], mar: MAR.leste,
    swell: 135, ondas: 'L, SE e S', terral: 315, ventos: 'N, NO e O', exposicao: 1, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'quebra com frequência', perigos: 'Correntes perigosas', fonte: AINA,
    nota: 'Com leste funciona o canto esquerdo; com sul grande, o direito (Gravatá). Aberta na safra da tainha.' },
  { id: 'joaquina', nome: 'Joaquina', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.629, -48.449], acesso: [-27.62786, -48.44908], mar: MAR.joaquina,
    swell: 135, ondas: 'L, SE e S', terral: 0, ventos: 'NE, N e NO', exposicao: 1, mare: null, confirmado: true,
    nivel: 'avançado', frequencia: 'quebra com frequência', perigos: 'Correntes perigosas e bastante gente na água', fonte: AINA,
    nota: 'Aberta na safra da tainha, quando lota. O surf-forecast.com indica vento de NO como o ideal.' },
  { id: 'novo-campeche', nome: 'Novo Campeche', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.665, -48.475], acesso: [-27.6661, -48.47553], mar: MAR.campeche,
    endereco: 'R. Jerônimo Venâncio das Chagas, 113',
    swell: 135, ondas: 'L, SE e S', terral: 292, ventos: 'O e NO', exposicao: 1, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'regular', perigos: null, fonte: AINA,
    nota: 'Várias valas. O vento de oeste e noroeste é comum no outono.' },
  { id: 'campeche', nome: 'Campeche', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.69, -48.48], acesso: [-27.68916, -48.48285], mar: MAR.campeche,
    swell: 157, ondas: 'SE e S', terral: 292, ventos: 'O e NO', exposicao: 1, mare: null, confirmado: true,
    nivel: 'intermediário', frequencia: 'regular', perigos: 'Correntes fortes', fonte: AINA,
    nota: 'Direita longa. De maio a julho o surf é restrito pela pesca da tainha.' },
  { id: 'morro-das-pedras', nome: 'Morro das Pedras', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.715, -48.503], acesso: [-27.71503, -48.50347], mar: MAR.campeche,
    swell: 157, ondas: 'S e SE', terral: 270, ventos: 'SO, O e NO', exposicao: 1, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'regular', perigos: 'Correntes fortes, pedras e backwash', fonte: AINA,
    nota: 'Nos dias grandes de sul, direitas atrás das pedras.' },
  { id: 'caldeira', nome: 'Caldeirão', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.728, -48.506], acesso: [-27.72668, -48.50627], mar: MAR.sul,
    endereco: 'Rod. Francisco Thomaz dos Santos, 3115-3163, Armação',
    swell: 67, ondas: 'L e NE', terral: 247, ventos: 'SO e O', exposicao: 0.9, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'regular', perigos: 'Correnteza forte e onda pesada', fonte: AINA,
    nota: 'Perto do canto norte da Armação. Só para quem tem experiência. A maré muda bastante a onda.' },
  { id: 'armacao', nome: 'Armação', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.75, -48.502], acesso: [-27.75057, -48.5027], mar: MAR.sul,
    swell: 157, ondas: 'S e SE', terral: 270, ventos: 'SO, O e NO', exposicao: 0.6, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'pouco frequente', perigos: null, fonte: AINA,
    nota: 'Praia de tombo, melhor na virada da maré. Flat na maior parte dos dias.' },
  { id: 'matadeiro', nome: 'Matadeiro', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.755, -48.499], acesso: [-27.75206, -48.50234], mar: MAR.sul,
    trilha: 'curta',
    comoChegar: 'A navegação leva ao começo do caminho, na Armação. De lá, siga a pé.',
    swell: 67, ondas: 'L e NE', terral: 202, ventos: 'S e SO', exposicao: 0.85, mare: null, confirmado: false,
    nivel: 'iniciante', frequencia: 'regular', perigos: 'Correntes perigosas', fonte: AINA,
    nota: 'Acesso por trilha a partir da Armação. As fontes discordam da ondulação ideal.' },
  { id: 'lagoinha-do-leste', nome: 'Lagoinha do Leste', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.775, -48.487], acesso: [-27.77899, -48.50625], mar: MAR.sul,
    trilha: 'longa',
    comoChegar: 'A navegação leva ao começo da trilha, no Pântano do Sul. Não se chega de carro à praia.',
    swell: 90, ondas: 'SE, L e NE', terral: 247, ventos: 'O e SO', exposicao: 1, mare: null, confirmado: true,
    nivel: 'intermediário', frequencia: 'regular', perigos: 'Correntes fortes e fundo raso no canto direito', fonte: AINA,
    nota: 'Acesso só por trilha ou barco. O surf-forecast.com indica ondulação de SE e vento de NO.' },
  { id: 'acores', nome: 'Açores', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.784, -48.524], acesso: [-27.78364, -48.52437], mar: MAR.sul,
    endereco: 'R. das Esmeraldas, 1, Pântano do Sul',
    swell: 180, ondas: 'S', terral: 22, ventos: 'N e NE', exposicao: 0.6, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'pouco frequente', perigos: null, fonte: AINA,
    nota: 'Alternativa para quando o nordeste estraga as praias vizinhas.' },
  { id: 'solidao', nome: 'Solidão', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.794, -48.533], acesso: [-27.79351, -48.53396], mar: MAR.sul,
    swell: 157, ondas: 'S e SE', terral: 0, ventos: 'NO, N e NE', exposicao: 0.6, mare: null, confirmado: false,
    nivel: 'intermediário', frequencia: 'pouco frequente', perigos: null, fonte: AINA,
    nota: 'Precisa de ondulação pesada de sul.' },
  { id: 'naufragados', nome: 'Naufragados', cidade: 'Florianópolis', regiao: 'floripa', praia: [-27.834, -48.565], acesso: [-27.81632, -48.561], mar: MAR.naufragados,
    trilha: 'longa',
    comoChegar: 'A navegação leva ao começo da trilha, na Caieira da Barra do Sul. Não se chega de carro à praia.',
    swell: 180, ondas: 'S', terral: 337, ventos: 'N e NO', exposicao: 0.8, mare: null, confirmado: false,
    nivel: 'avançado', frequencia: 'regular', perigos: 'Onda forte e rápida', fonte: AINA,
    nota: 'Só de barco ou por trilha de cerca de 1 hora desde a Caieira da Barra do Sul.' },
  { id: 'guarda-do-embau', nome: 'Guarda do Embaú', cidade: 'Palhoça', regiao: 'metropolitana', praia: [-27.905, -48.59], acesso: [-27.90305, -48.59157], mar: MAR.guarda,
    comoChegar: 'A navegação leva à vila. Para chegar à praia, atravesse o rio.',
    swell: 135, terral: 292, exposicao: 1, mare: 'baixa', confirmado: true,
    nivel: 'intermediário a avançado', frequencia: null,
    perigos: 'Bastante gente na água pode deixar o surf perigoso', fonte: SF + 'Guardado-Embau',
    nota: 'Para chegar à praia é preciso atravessar o Rio da Madre. O nível vem do WaveMaster AI.' },
  { id: 'pinheira', nome: 'Pinheira', cidade: 'Palhoça', regiao: 'metropolitana', praia: [-27.885, -48.585], acesso: [-27.88501, -48.58698], mar: MAR.guarda,
    swell: 112, ondas: 'L e SE', terral: 280, exposicao: 0.7, mare: null, confirmado: false,
    nivel: 'iniciante a intermediário', frequencia: null, perigos: null, fonte: WM + 'palhoca/praia-da-pinheira',
    nota: ESTIMADA + ' A ondulação vem do WaveMaster AI; o vento ainda é estimado.' },
  { id: 'ferrugem-norte', nome: 'Ferrugem Norte', cidade: 'Garopaba', regiao: 'metropolitana', praia: [-28.077, -48.626], acesso: [-28.07626, -48.62747], mar: MAR.garopaba,
    longe: true,
    swell: 112, ondas: 'L e SE', terral: 270, ventos: 'O', exposicao: 0.9, mare: null, confirmado: false,
    nivel: 'intermediário a avançado', frequencia: null, perigos: 'Correnteza forte junto às pedras com mar grande', fonte: WM + 'garopaba/ferrugem-norte',
    nota: 'Canto esquerdo da Ferrugem, com direitas junto ao costão.' },
  { id: 'palmas', nome: 'Palmas', cidade: 'Governador Celso Ramos', regiao: 'metropolitana', praia: [-27.32, -48.54], acesso: [-27.31997, -48.54005], mar: MAR.palmas,
    swell: 90, terral: 225, exposicao: 0.8, mare: 'alta', confirmado: true,
    nivel: 'iniciante a intermediário', frequencia: null, perigos: 'Correntes perigosas', fonte: SF + 'Palmas',
    nota: 'Só funciona com as condições certas. O nível vem do WaveMaster AI.' },
];

export const picoPorId = (id) => PICOS.find((p) => p.id === id) ?? null;

export const nomeDaFonte = (url) => {
  if (url.startsWith(SF)) return 'surf-forecast.com';
  return url.startsWith(WM) ? 'WaveMaster AI' : 'Guia Aina Surf';
};
