// Dois mapas de tocar: os portos do Brasil e as rotas do mundo. window.Mapa(elemento, 'portos' | 'mundo')
window.Mapa = (function () {
  'use strict';
  const RG = [-52.1, -32.1], D = {
    portos: { v: [-75, -7, 43, 43], ini: 0, l: [
      ['Rio Grande', RG, 'O teu porto. Soja, tabaco, farelo e celulose. O arroz de Pelotas costuma sair por aqui. Fez 4% do que o Brasil exportou em 2025.'],
      ['Santos', [-46.3, -24], 'O maior do país: 31% de tudo o que o Brasil exportou em 2025. Soja, café e açúcar.'],
      ['Paranaguá', [-48.5, -25.5], 'O grande do Paraná: 8% do valor. Soja, carne bovina, frango e açúcar.'],
      ['São Francisco do Sul', [-48.6, -26.2], 'Santa Catarina. Soja, frango e carnes.'],
      ['Itajaí', [-48.7, -26.9], 'Santa Catarina. Muito contêiner refrigerado, com frango e carne suína.'],
      ['Itaguaí', [-43.8, -22.9], 'Rio de Janeiro. Petróleo e minério de ferro.'],
      ['Vitória', [-40.3, -20.3], 'Espírito Santo. Minério de ferro e celulose.'],
      ['São Luís', [-44.3, -2.6], 'Maranhão. Minério de ferro e soja do Norte e do Centro-Oeste.'],
      ['Belém', [-48.6, -1.5], 'Pará. Soja, alumina e milho, que descem pelos rios.'],
      ['Uruguaiana', [-57.1, -29.8], 'Não é porto, é fronteira. Caminhão e carro para a Argentina.'],
      ['São Borja', [-56, -28.7], 'Fronteira. Autopeças, tratores e carros para a Argentina.']] },
    mundo: { v: [-122, -60, 262, 116], ini: 0, l: [
      ['China', [122, 31], 'Compra 29% do que o Brasil exporta: soja, minério e petróleo. Mais de um mês de navio.', [[0, -38], [22, -37.5], [60, -26], [92, 5], [101, 2.6], [104.5, 1.3], [111, 10], [120, 23], [122, 31]]],
      ['Europa', [4, 52], 'A Holanda recebe pelo porto de Roterdã e distribui. Cerca de três semanas.', [[-36, -20], [-32, -6], [-22, 16], [-16, 32], [-11, 43], [-5, 49], [2, 51], [4, 52]]],
      ['Estados Unidos', [-95, 29], 'O segundo maior comprador, com 11%. Cerca de três semanas.', [[-36, -20], [-33, -6], [-48, 7], [-60, 13], [-76, 16], [-86, 21.5], [-95, 29]]],
      ['Senegal', [-17.4, 14.7], 'Quem mais comprou arroz brasileiro em 2025. Cerca de duas semanas.', [[-38, -22], [-29, -5], [-20, 9], [-17.4, 14.7]]],
      ['México', [-96, 19.2], 'O terceiro que mais comprou arroz em 2025. Três a quatro semanas.', [[-36, -20], [-33, -6], [-48, 7], [-60, 13], [-76, 16], [-86, 21.5], [-96, 19.2]]],
      ['Venezuela', [-68, 10.6], 'O segundo que mais comprou arroz em 2025. Cerca de duas semanas.', [[-36, -20], [-33, -6], [-48, 7], [-60, 12], [-68, 10.6]]],
      ['Peru', [-77.2, -12], 'Vizinho por terra, longe por mar: a volta pelo sul ou o Panamá. Compra arroz de Pelotas.', [[-62, -46], [-66, -54], [-72, -55.5], [-77, -48], [-76, -30], [-77.2, -12]]],
      ['Canal do Panamá', [-79.7, 9], 'Atalho entre o Atlântico e o Pacífico. Usa água doce: em ano de seca passa menos navio.'],
      ['Canal de Suez', [32.5, 30], 'Atalho entre a Europa e a Ásia. Sem ele, o navio dá a volta na África.']] } };
  const curva = p => p.map((a, i) => { if (!i) return 'M' + a; if (i === p.length - 1) return 'L' + a; const n = p[i + 1]; return `Q${a} ${(a[0] + n[0]) / 2},${(a[1] + n[1]) / 2}`; }).join(''), vira = p => p.map(([a, b]) => [a, -b]);
  return mapa;
  function mapa(el, tipo) {
    const d = D[tipo], C = window.Contornos, [x, y, w, h] = d.v, k = w / Math.max(el.clientWidth, 300);
    el.innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${tipo === 'portos' ? 'Mapa dos portos do Brasil' : 'Mapa das rotas que saem de Rio Grande'}"><path class="terra" d="${tipo === 'portos' ? C.vizinhos : C.mundo}"/><path class="br" d="${C.brasil}"/><path class="rota" d=""/>${tipo === 'mundo' ? `<circle class="casa" cx="${RG[0]}" cy="${-RG[1]}" r="${4 * k}"/>` : ''}${d.l.map((o, i) => `<g data-i="${i}"><circle class="toque" cx="${o[1][0]}" cy="${-o[1][1]}" r="${(tipo === 'portos' ? 13 : 18) * k}"/><circle class="pino" cx="${o[1][0]}" cy="${-o[1][1]}" r="${4.5 * k}"/></g>`).join('')}</svg><p role="status"></p><div class="acoes">${d.l.map((o, i) => `<button type="button" class="pil" data-i="${i}">${o[0]}</button>`).join('')}</div>`;
    const sel = i => { const o = d.l[i]; el.querySelectorAll('[data-i]').forEach(e => { const on = +e.dataset.i === i; e.classList.toggle('on', on); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', on); }); el.querySelector('p').innerHTML = `<b>${o[0]}.</b> ${o[2]}`; const r = el.querySelector('.rota'); r.setAttribute('d', o[3] ? curva(vira([RG, ...o[3]])) : ''); };
    el.onclick = e => { const g = e.target.closest('[data-i]'); if (g) sel(+g.dataset.i); }; sel(d.ini);
  };
})();
