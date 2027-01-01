# Terral

App pessoal que responde: **onde e a que horas eu surfo hoje na Grande Florianópolis?**

Abra em <https://leandrorv.github.io/terral/> e, no celular, use "Adicionar à tela de início".

## O que faz
- Ordena 24 picos por dia, com a melhor janela de cada um, e mostra a melhor nota de cada dia
- Filtra por favoritos, distância, nível, trilha e região, na lista e no mapa
- No dia de hoje, compara a hora atual com a melhor hora
- Mostra todos os picos no mapa com a nota do dia, e abre a navegação até o acesso no Google Maps ou no Waze
- Mostra nota, onda, vento e maré hora a hora, em até 10 dias, e explica de onde veio a nota
- Guarda seus picos favoritos, na ordem que você quiser, no carrossel de destaques
- Ajusta a nota ao seu nível e tamanho de onda, respeita até dois horários livres por dia e considera a distância do seu bairro na ordem do ranking
- Abre sem internet com a última previsão

O perfil fica só no aparelho. As fichas marcadas "a confirmar" são estimativas.

## Desenvolver
Não há build nem dependências. No Windows: `powershell -File scripts/servir.ps1` e abra <http://localhost:8123/>.

Testes: `npm test` (Node 22) ou <http://localhost:8123/tests/navegador.html>, sem Node.

Cada envio para `main` roda os testes e publica no GitHub Pages.

## Dados
Previsão da [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, API grátis para uso não comercial). A previsão não substitui a avaliação do mar no local.
