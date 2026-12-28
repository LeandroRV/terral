# Terral

App web instalável (PWA), pessoal, de previsão de surf para a Grande Florianópolis. Interface, código e commits em português.

## Regras
- HTML, CSS e módulos ES puros: sem build, sem dependências, sem fontes ou scripts externos.
- O repositório é **público**. Preferências pessoais ficam só no `localStorage`; nunca coloque dados do dono no código, nos testes ou na documentação.
- `js/nucleo/` tem funções puras, sem DOM nem rede. Mudou a nota ou a janela, atualize `tests/`.
- Dado ausente é `null` e aparece como "sem previsão", nunca como zero.
- Arquivo novo do app entra também na lista de `sw.js`.
- Commits usam o e-mail `noreply` do GitHub (configure por repositório).

## O que já se descobriu sobre os dados
- O modelo de ondas tem ~8 km. Na coordenada da praia ele repete valores entre vizinhas e pode cair em água abrigada: na Guarda do Embaú deu 0,68 m, contra 1,38 m em mar aberto. Por isso cada pico tem `mar` (ondas) e `praia` (vento).
- O que diferencia praias vizinhas é a ficha: `swell`, `terral`, `exposicao`, `mare`.
- `exposicao` e as fichas com `confirmado: false` são estimativas. Só o dono confirma.
- O que cada fonte diz sobre os picos está em `docs/fontes.md`. Material de terceiros vai para `docs/privado/`, que o Git ignora.
- `wave_peak_period` vem vazio. O GFS 0.16 não cobre a região e o GFS 0.25 devolve zero em algumas praias.
- A maré é aproximada e relativa ao nível médio do mar.

## Comandos
- Testes: `npm test` (sem Node: `tests/navegador.html` pelo servidor local)
- Servidor no Windows: `powershell -File scripts/servir.ps1`; na nuvem: `python3 -m http.server 8123`

Próximas etapas em `docs/roadmap.md`.
