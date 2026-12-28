// Panorama: junta as duas edições do dia, do Brasil e do mundo, com a linha do tempo. A tela é panorama-tela.js.
// O texto mora em edicoes/br.js e edicoes/mundo.js, gravados só por edicao.cjs, que é o dono do formato e das regras.
// st: 'vale' (já vale), 'previsto', 'projecao'. en: frase para usar com o comprador, com a tradução.
(function () {
  'use strict';
  if (typeof module !== 'undefined') { require('./edicoes/br.js'); require('./edicoes/mundo.js'); }
  const real = v => 'R$ ' + v.toFixed(2).replace('.', ','), por = c => v => v.toFixed(c).replace('.', ',') + '%';
  const P = window.Panorama = { st: { vale: 'Já vale', previsto: 'Previsto', projecao: 'Projeção' },
    assuntos: { guerra: 'Guerra', petroleo: 'Petróleo', juros: 'Juros', dolar: 'Moeda', precos: 'Preços e renda', comida: 'Alimentos', comercio: 'Comércio', crescimento: 'Crescimento', politica: 'Política', clima: 'Clima', tecnologia: 'Tecnologia', sociedade: 'Sociedade' },
    // séries do Banco Central que a tela busca sozinha. [série, como mostrar]
    vivo: { usd: [1, real], selic: [432, por(2)], ipca: [13522, por(2)], desemprego: [24369, por(1)] },
    usa(l, e) { P[l] = e; P.linha = ['br', 'mundo'].flatMap(k => (P[k]?.linha || []).map(x => ({ ...x, l: k }))).sort((a, b) => b.d.slice(0, 7).localeCompare(a.d.slice(0, 7))); } };
  for (const l of ['br', 'mundo']) P.usa(l, window.Edicoes[l]);
})();
if (typeof module !== 'undefined') module.exports = window.Panorama;
