// Telas do Cais. Uma operação só alimenta todas; a conta mora em conta.js e as explicações em textos.js.
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.Conta, T = window.Textos, CHAVE = 'cais-1';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (v, d = 2) => (Number.isFinite(v) ? v : 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const rs = (v, d = Math.abs(v) >= 1000 ? 0 : 2) => (v < -0.004 ? '−' : '') + 'R$ ' + f(Math.abs(v), d), us = (v, d = Math.abs(v) >= 1000 ? 0 : 2) => 'US$ ' + f(v, d);
  const ler = s => { s = String(s).trim().replace(/[^\d,.\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const v = parseFloat(s); return Number.isFinite(v) ? Math.max(0, v) : 0; };
  const mostra = v => (typeof v === 'number' ? v.toLocaleString('pt-BR', { maximumFractionDigits: 4, useGrouping: v >= 10000 }) : esc(v));
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const maisDias = k => { const d = new Date(); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const COR = { mercadoria: 'var(--mercadoria)', caminho: 'var(--caminho)', tributos: 'var(--tributos)', chegada: 'var(--chegada)' };
  const GRUPO = { mercadoria: 'Mercadoria', caminho: 'Viagem', tributos: 'Impostos', chegada: 'Chegada' };
  const PARADAS = { mar: ['Fábrica', 'Porto de lá', 'Mar', 'Alfândega', 'Porta'], terra: ['Fábrica', 'Saída', 'Estrada', 'Fronteira', 'Porta'], ar: ['Fábrica', 'Aeroporto', 'Voo', 'Alfândega', 'Porta'] };
  const un1 = () => op.un?.[0] || 'unidade', un2 = () => op.un?.[1] || 'unidades';
  const MODAL = { mar: 'Navio', ar: 'Avião', terra: 'Caminhão' };
  const I = {
    viagem: 'M3 15h18l-2.500 5h-13zM6 15V9h4v6M10 11h4v4M14 7h4v8', cotacoes: 'M4 6h9M4 12h16M4 18h6', exportar: 'M4 20V9l5 3V9l5 3V4h6v16zM17 8v0', cambio: 'M4 9h14l-4-4M20 15H6l4 4', carga: 'M3 8l9-4 9 4v8l-9 4-9-4zM3 8l9 4 9-4M12 12v8', passos: 'M4 6l1.500 1.500L8 5M4 13l1.500 1.500L8 12M12 6.500h8M12 13.500h8M12 20h8M5 20h1',
    venko: 'M8.500 3.500h7l-2 4c4 2 5 5.500 5 8.500 0 3-1.500 4.500-4 4.500h-5c-2.500 0-4-1.500-4-4.500 0-3 1-6.500 5-8.500zM10.500 7.500h3M9 14c2-1 4 1 6 0', estudar: 'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z', rever: 'M20 11a8 8 0 1 0-2.300 6M20 5v6h-6', praticar: 'M5 3v18M5 5h14l-6 0v6M10.500 11h5v5h-5z', hoje: 'M4 19l5-6 4 3 7-9M15 7h5v5', noticias: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3.500 9h17M3.500 15h17M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18', busca: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5', volta: 'M15 5l-7 7 7 7', frente: 'M9 5l7 7-7 7', baixo: 'M6 9l6 6 6-6', encolher: 'M4 5h16v14H4zM9.500 5v14', lado: 'M4 5h16v14H4zM14.500 5v14', x: 'M6 6l12 12M18 6L6 18', certo: 'M4 12.500l5.500 5.500L20 7', som: 'M4 9h4l5-4v14l-5-4H4zM16.500 8.500a5 5 0 0 1 0 7', lua: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z', sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400', aparelho: 'M7 3h10v18H7zM11 18h2', mais: 'M12 5v14M5 12h14',
  };
  const ico = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
  const MENU = { hoje: 'Mercado', venko: 'Venko', noticias: 'Notícias', praticar: 'Praticar', estudar: 'Matérias' };
  const ABAS = { viagem: 'Custo', cotacoes: 'Cotações', exportar: 'Preço', cambio: 'Câmbio', carga: 'Carga', passos: 'Passo a passo' };

  /* ---------- dados ---------- */
  const nova = (nome, extra) => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome, ncm: '', moeda: 'USD', preco: 0, quantidade: 1000, cambio: (guarda && guarda.ptax && guarda.ptax.USD) || 5.66, cambioAuto: true, incoterm: 'FCA', modal: 'mar',
    origem: 0, frete: 0, seguro: 0.3, ii: 14, ipi: 5, pis: 2.1, cofins: 9.65, icms: 17, antidumping: 0, siscomex: 154.23, cbsNoIcms: true, mantemIpi: false, chegada: maisDias(60), regime: 'real',
    porto: 0, entrega: 0, transito: 35, diasPorto: 10, livres: 10, demurrage: 100, conteineres: 1, estoque: 30, prazo: 0, juros: 1.5, cotacoes: [],
    exp: { precoInterno: 0, quantidade: 1000, icms: 17, pis: 1.65, cofins: 7.6, ipi: 0, lucroInterno: 20, embalagemInterna: 0, embalagemExport: 0, embarque: 0, margem: 20, frete: 0, seguro: 0.3 },
    hed: { lado: 'compra', ndf: 0, futuro: 0, strike: 0, premio: 0.08, S: 0 }, cx: { c: 60, l: 45, a: 36, kg: 12, un: 12, tipo: '20', virar: 'nao', aereo: 5, diasAr: 5 }, passos: {}, ...extra });
  const federais = (k, dia) => { const i = window.Impostos.de(k, dia); return { pis: i.pis, cofins: i.cofins, cbs: i.cbs, ibs: i.ibs }; };
  const exemplo = () => nova('Tênis', { exemplo: true, ncm: '6404.11.00', un: ['par', 'pares'], ii: 35, ipi: 0, ...federais('64041100', maisDias(60)), preco: 18, quantidade: 3240, incoterm: 'FOB', origem: 900, frete: 3200, porto: 5200, entrega: 2600, diasPorto: 14,
    cotacoes: [
      { nome: 'China', preco: 18, incoterm: 'FOB', modal: 'mar', frete: 3200, origem: 900, transito: 35, prazo: 0, ii: 35, antidumping: 0, notas: { produto: 7, capacidade: 9, condicoes: 5, prova: 4 } },
      { nome: 'Alemanha', preco: 21.5, incoterm: 'CIP', modal: 'mar', frete: 2900, origem: 0, transito: 24, prazo: 30, ii: 35, antidumping: 0, notas: { produto: 9, capacidade: 7, condicoes: 7, prova: 9 } },
      { nome: 'Argentina', preco: 22, incoterm: 'DAP', modal: 'terra', frete: 2100, origem: 0, transito: 5, prazo: 45, ii: 0, antidumping: 0, notas: { produto: 7, capacidade: 6, condicoes: 9, prova: 8 } }],
    exp: { precoInterno: 81.03, quantidade: 4200, icms: 18, pis: 1.65, cofins: 7.6, ipi: 0, lucroInterno: 30, embalagemInterna: 0.3, embalagemExport: 0.4, embarque: 8200, margem: 45, frete: 2000, seguro: 0.3 } });
  let guarda = null, op = null, aba = 'viagem', pos = 0, painel = 'conta', aberta = '', cena = null, limpar = () => {}, sentido = 'importar', passoAberto = -1, rodando = 0;
  const lerDisco = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };
  const gravar = g => { try { localStorage.setItem(CHAVE, JSON.stringify(g)); } catch { avisar('Este navegador não deixou salvar'); } };
  function abrirDados() { guarda = lerDisco(); if (!guarda || !guarda.ops || !guarda.ops.length) { guarda = { ops: [], atual: '' }; const e = exemplo(); guarda.ops.push(e); guarda.atual = e.id; gravar(guarda); } op = guarda.ops.find(o => o.id === guarda.atual) || guarda.ops[0];
    // até 26/12/2026 o simulador trocava só o código por cima do exemplo e deixava "tênis" com NCM de outro produto
    guarda.ops.forEach(o => { if (o.exemplo && !o.un) { const e = exemplo(); o.un = e.un; if (o.nome === 'Exemplo: tênis') o.nome = e.nome; for (const k of ['ncm', 'ii', 'ipi', 'pis', 'cofins', 'cbs', 'ibs']) o[k] = e[k]; } }); }
  // relê o disco antes de gravar: outra aba pode ter mexido noutra operação
  function salvar() { const d = lerDisco() || guarda, i = d.ops.findIndex(o => o.id === op.id); if (i < 0) d.ops.push(op); else d.ops[i] = op; d.atual = op.id; d.ptax = guarda.ptax || d.ptax; d.larga = guarda.larga; d.semLado = guarda.semLado; guarda = d; op = d.ops.find(o => o.id === op.id); gravar(d); }
  addEventListener('storage', e => { if (e.key === CHAVE && e.newValue) { abrirDados(); desenhar(); } });

  let tAviso; function avisar(txt, desfaz) { const a = $('#aviso'); a.innerHTML = `<span>${esc(txt)}</span>${desfaz ? '<button>Desfazer</button>' : '<span></span>'}`; a.hidden = false; if (desfaz) $('button', a).onclick = () => { a.hidden = true; desfaz(); }; clearTimeout(tAviso); tAviso = setTimeout(() => (a.hidden = true), desfaz ? 8000 : 3500); }

  async function buscarDolar() {
    try {
      const j = await (await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json')).json(), e = await (await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.21619/dados/ultimos/1?formato=json')).json();
      const v = +j[0].valor, eu = +e[0].valor; if (!(v > 1) || !(eu > 1)) return;
      guarda.ptax = { USD: v, EUR: eu, data: j[0].data }; if (op.cambioAuto) op.cambio = guarda.ptax[op.moeda]; salvar();
      const c = $('[data-k="cambio"]'); if (c && document.activeElement !== c) c.value = mostra(op.cambio); atualizar();
    } catch { /* sem internet: fica o último valor salvo, com a data dele na tela */ }
  }

  /* ---------- campos ---------- */
  const pega = k => k.split('.').reduce((o, p) => o?.[p], op), poe = (k, v) => { const p = k.split('.'), u = p.pop(); p.reduce((o, q) => o[q], op)[u] = v; };
  const campo = (rot, k, un = '', o = {}) => `<label class="campo ${o.largo ? 'largo' : ''}"><span>${rot}</span><div>${o.antes ? `<em>${o.antes}</em>` : ''}<input data-k="${k}" ${o.tipo ? `type="${o.tipo}"` : 'type="text"'} ${o.texto || o.tipo ? '' : 'inputmode="decimal" data-n'} value="${o.texto || o.tipo ? esc(pega(k)) : mostra(pega(k))}" autocomplete="off">${un ? `<em>${un}</em>` : ''}</div>${o.dica ? `<small>${o.dica}</small>` : ''}</label>`;
  const escolha = (rot, k, ops, largo) => `<label class="campo ${largo ? 'largo' : ''}"><span>${rot}</span><div><select data-k="${k}">${Object.entries(ops).map(([v, t]) => `<option value="${v}" ${String(pega(k)) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>${largo && largo !== 1 ? `<small>${largo}</small>` : ''}</label>`;
  const chave = (rot, k) => `<label class="chave"><input type="checkbox" role="switch" data-k="${k}" ${pega(k) ? 'checked' : ''}><span>${rot}</span></label>`;
  const incoterms = () => Object.fromEntries(Object.entries(C.INCOTERMS).map(([k, v]) => [k, `${k}, ${v.nome}`]));
  const legenda = () => `<div class="legenda">${Object.keys(GRUPO).map(g => `<span><i style="--c:${COR[g]}"></i>${GRUPO[g]}</span>`).join('')}</div>`;
  const seletor = () => `<button class="op" data-a="ops" aria-label="Trocar de operação"><span>${esc(op.nome)}</span>${ico('baixo')}</button>`;

  /* ---------- viagem ---------- */
  // o painel da direita fecha e abre no computador, e lembra a escolha
  const fechaLado = () => `<button class="fecha" data-a="lado" aria-label="Fechar o painel">${ico('lado')}</button>`, abreLado = () => `<button class="abre" data-a="lado" aria-label="Abrir o painel">${ico('lado')}</button>`;
  function telaViagem() {
    $('#tela').innerHTML = `<div class="viagem"><section class="mar" aria-label="Viagem da carga"><canvas aria-hidden="true"></canvas>
      <div class="topo">${seletor()}<div class="num grande" id="grande"></div><p class="sub" id="sub"></p></div>
      <div class="rota"><div class="trilho"><i class="risco" id="risco"></i><input type="range" id="viaja" min="0" max="4" step="0.01" value="${pos}" aria-label="Ponto da viagem"></div><div class="paradas">${PARADAS[op.modal].map((p, i) => `<button data-parada="${i}">${p}</button>`).join('')}</div></div></section>
      ${abreLado()}<section class="painel"><div class="seg"><button data-painel="conta">Conta</button><button data-painel="dados">Dados</button>${fechaLado()}</div><div id="corpo"></div></section></div>`;
    cena = window.Cena($('.mar canvas'), id => { if (!id) aberta = ''; else { aberta = aberta === id ? '' : id; painel = 'conta'; } corpo(); if (aberta) $(`[data-parcela="${aberta}"]`)?.scrollIntoView({ block: innerWidth < 900 ? 'nearest' : 'center', behavior: 'smooth' }); }, { nome: (g, id) => { const p = conta?.parcelas.find(q => q.id === id); return p ? [p.nome, rs(p.valor)] : [GRUPO[g], rs(conta.parcelas.filter(q => q.grupo === g).reduce((s, q) => s + q.valor, 0))]; } });
    cena.modo(op.modal); const r = $('#viaja'); r.oninput = () => { cancelAnimationFrame(rodando); pos = +r.value; andar(); }; r.onchange = () => irPara(Math.round(pos));
    limpar = () => { cancelAnimationFrame(rodando); cena.fim(); cena = null; };
    corpo(); atualizar();
  }
  function irPara(alvo, dur = 700) { cancelAnimationFrame(rodando); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { pos = alvo; return andar(); } const de = pos, t0 = performance.now(); const q = t => { const k = Math.min(1, Math.max(0, (t - t0) / dur)); pos = de + (alvo - de) * (k * k * (3 - 2 * k)); if (!cena) return; andar(); if (k < 1) rodando = requestAnimationFrame(q); }; rodando = requestAnimationFrame(q); }
  let conta = null;
  function andar() {
    if (!cena) return; cena.ir(pos); const r = $('#viaja'); r.value = pos; const et = Math.round(pos), qtd = Math.max(1, op.quantidade);
    // o número cresce junto com os contêineres da etapa
    const v = conta.parcelas.reduce((s, p) => s + p.valor * (p.etapa === 0 ? 1 : Math.min(1, Math.max(0, (pos - p.etapa + .62) / .6))), 0) / qtd;
    $('#grande').innerHTML = `R$ ${f(v)}<small>por ${un1()}</small>`; r.setAttribute('aria-valuetext', `${PARADAS[op.modal][et]}, ${rs(v)} por ${un1()}`);
    const x = conta.fabrica ? v / conta.fabrica : 0, meu = pos >= conta.incoterm.risco - .05;
    $('#sub').textContent = !conta.fabrica ? 'Escreva o preço do fornecedor, em Dados.' : (x < 1.05 ? 'É o preço do vendedor.' : `${f(x)} vezes o preço de fábrica.`) + (meu ? ' Se a carga se perder aqui, o prejuízo é seu.' : ' Se a carga se perder aqui, o prejuízo é do vendedor.');
    $$('[data-parada]').forEach((b, i) => (i === et ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }
  function cuidados(r) {
    const l = [], add = (t, p, a, b) => l.push({ t, p, a, b });
    if (!op.ncm) add('Sem NCM, os impostos são suposição', 'NCM é o código de 8 números que diz quanto o produto paga.', 'ncm', 'Achar o código');
    const outra = C.importar({ ...op, chegada: r.regra2027 ? C.VELHA : C.NOVA }), d = outra.unidadeLiquida - r.unidadeLiquida, dc = outra.unidade - r.unidade;
    if (!C.INCOTERMS[op.incoterm].tributos && r.fabrica && Math.abs(dc) >= .005) add(r.regra2027 ? 'Chega já com o imposto novo, a CBS' : 'Chega antes do imposto novo, a CBS', `${r.regra2027 ? 'Até 28/02/2027 sairia' : 'A partir de 01/03/2027 sairia'} ${rs(outra.unidade)} por ${un1()}, ${rs(Math.abs(dc))} ${dc > 0 ? 'a mais' : 'a menos'}. Depois que o imposto volta como crédito, ${rs(Math.abs(d))} ${d > 0 ? 'a mais' : 'a menos'}.`, 'ano', r.regra2027 ? 'Ver a conta antiga' : 'Ver a conta com CBS');
    if (r.diasExtra && op.modal === 'mar') add(`Contêiner ${r.diasExtra} ${r.diasExtra > 1 ? 'dias' : 'dia'} além do prazo livre`, `Custa ${rs((r.parcelas.find(p => p.id === 'demurrage') || { valor: 0 }).valor)}. Prazo livre se negocia antes do embarque.`, 'livres', `Simular ${f(op.diasPorto, 0)} dias livres`);
    if (C.INCOTERMS[op.incoterm].navio && op.modal !== 'mar') add(`${op.incoterm} é só para navio`, `Para ${MODAL[op.modal].toLowerCase()} o equivalente é ${troca()}.`, 'incoterm', `Trocar por ${troca()}`);
    else if (['FOB', 'CFR', 'CIF'].includes(op.incoterm)) op.modal === 'mar' && add(`Em contêiner, prefere ${troca()} a ${op.incoterm}`, `O contêiner fica no terminal uns dias antes de subir no navio. Em ${op.incoterm}, ninguém sabe bem de quem é o prejuízo nesse intervalo. Em ${troca()} fica claro.`, 'incoterm', `Trocar por ${troca()}`);
    if (op.incoterm === 'DDP') add('DDP é raro no Brasil', 'O vendedor teria que pagar imposto e despachar aqui. Confira se ele consegue mesmo.', 'dap', 'Trocar por DAP');
    const usd = op.moeda === 'USD' ? r.vaUsd : r.va / ((guarda.ptax && guarda.ptax.USD) || 5.66);
    if (usd > 50000) add(`A empresa precisa de licença para ${us(usd, 0)}`, `RADAR é a autorização da Receita para importar, com limite por semestre. ${usd > 150000 ? 'Esta compra passa do limite de US$ 150 mil: só a modalidade Ilimitada ou a Expressa serve.' : 'Esta compra passa do limite menor, de US$ 50 mil.'}`, 'radar', 'Ver as modalidades');
    if (r.fabrica) add('E se o dólar subir 10%?', `Encarece esta compra em ${rs(C.importar({ ...op, cambio: op.cambio * 1.1 }).total - r.total)}.`, 'cambio', 'Simular proteção');
    return l;
  }
  const troca = () => ({ FAS: 'FCA', FOB: 'FCA', CFR: 'CPT', CIF: 'CIP' }[op.incoterm]);
  function explica(p) {
    const t = T.parcelas[p.id], r = conta, tr = r.tributos, al = { ii: `${rs(r.va)} × ${mostra(op.ii)}%`, ipi: `(${rs(r.va)} + ${rs(tr.ii)}) × ${mostra(op.ipi)}%`, icms: `${rs(tr.baseIcms)} × ${mostra(op.icms)}%`, pis: `${rs(r.va)} × ${mostra(Math.round((op.pis + op.cofins) * 1000) / 1000)}%`, demurrage: `${r.diasExtra} dias × US$ ${mostra(op.demurrage)} × ${mostra(op.conteineres)}`, dinheiro: `${r.diasDinheiro} dias a ${mostra(op.juros)}% ao mês`, mercadoria: `${mostra(op.preco)} × ${mostra(op.quantidade)} × ${mostra(op.cambio)}` }[p.id];
    return `<div class="det ler">${al ? `<b class="num" style="font-size:19px">${al}</b>` : ''}<p>${t.e}</p><p><b>Como se calcula:</b> ${t.como}</p><p><b>Para baixar:</b> ${t.baixa}</p><p class="de">${t.de}</p></div>`;
  }
  const abertos = new Set(['compra']);
  const grupo = (k, t, sub, c) => `<details class="dob largo" data-grupo="${k}" ${abertos.has(k) ? 'open' : ''}><summary><span><b>${t}</b><small>${sub}</small></span>${ico('baixo')}</summary><div class="campos">${c}</div></details>`;
  document.addEventListener('toggle', e => { const g = e.target.dataset?.grupo; if (g) e.target.open ? abertos.add(g) : abertos.delete(g); }, true);
  const ate = m => { const [a, b] = m.split('-'); return `${['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][b - 1]} de ${a}`; };
  // o que é dado do governo e o que é chute, dito antes dos campos
  function origemDados() {
    const o = op.fonte; if (!o) return op.exemplo ? '<p class="veio largo">Exemplo para treinar, com preço e frete inventados. Para usar um produto real, ache ele em Mercado.</p>' : '';
    const p = o.pais ? `Preço${op.frete ? ' e frete são' : ' é'} a média do que o Brasil pagou em 12 meses, até ${ate(o.ate)}. Quem mais vendeu: ${esc(o.pais)}, com ${f(o.parte * 100, 0)}%.` : 'O Brasil quase não importou este produto em 12 meses: escreva o preço do seu fornecedor.';
    return `<div class="veio largo"><b>${esc(o.oficial)}</b><p>${p}</p><p>${o.livre ? `Vem do Mercosul: não paga Imposto de Importação se tiver certificado de origem. De outro país seria ${mostra(o.ii)}%.` : 'Imposto de Importação, IPI, PIS e Cofins são os deste código.'}</p><p class="fraca">Quantidade, custos no Brasil, ICMS e prazos são suposição. Troque pelos seus.</p></div>`;
  }
  const vende = () => { const i = C.INCOTERMS[op.incoterm]; return i.tributos ? 'O vendedor paga tudo, até o imposto daqui.' : i.entrega ? 'O vendedor paga até a sua cidade. Você paga os impostos.' : i.frete ? `O vendedor paga a viagem${i.seguro ? ' e o seguro' : ''}, mas se a carga se perder no caminho o prejuízo é seu.` : i.origem ? 'O vendedor paga até embarcar. A viagem, o seguro e o risco são seus.' : 'O vendedor só entrega na porta dele. O resto é com você.'; };
  function painelDados() {
    const m = op.moeda === 'EUR' ? '€' : 'US$', mar = op.modal === 'mar';
    return `<div class="campos">${origemDados()}${campo('Produto', 'nome', '', { texto: 1, largo: 1 })}${campo('Código (NCM)', 'ncm', '', { texto: 1 })}${campo('Chega em', 'chegada', '', { tipo: 'date' })}
      ${grupo('compra', 'Compra', 'Quanto custa e quem paga o quê', `${campo(`Preço por ${un1()}`, 'preco', '', { antes: m })}${campo(`Quantos ${un2()}`.replace(/^Quantos (?=unidades|toneladas|dúzias|gramas)/, 'Quantas '), 'quantidade')}${escolha('Moeda', 'moeda', { USD: 'Dólar', EUR: 'Euro' })}${campo(op.moeda === 'EUR' ? 'Valor do euro' : 'Valor do dólar', 'cambio', '', { antes: 'R$' })}<p class="largo fraca" id="ptax" style="font-size:14px"></p>${escolha('Até onde o vendedor paga (Incoterm)', 'incoterm', incoterms(), `<span id="vende">${vende()}</span>`)}`)}
      ${grupo('caminho', 'Viagem', 'Transporte, frete e seguro', `${escolha('Transporte', 'modal', MODAL)}${campo('Frete total', 'frete', '', { antes: m })}${campo(mar ? 'Da fábrica ao porto de lá' : 'Da fábrica até embarcar', 'origem', '', { antes: m })}${campo('Seguro', 'seguro', '% do valor')}${campo('Dias de viagem', 'transito')}`)}
      ${grupo('impostos', 'Impostos', 'O que se paga para entrar no Brasil', `${campo('Imposto de Importação', 'ii', '%', { dica: 'Para o produto entrar no país.' })}${campo('IPI', 'ipi', '%', { dica: 'Sobre produto industrializado.' })}${campo('PIS', 'pis', '%', { dica: 'Acaba em março de 2027.' })}${campo('Cofins', 'cofins', '%', { dica: 'Acaba em março de 2027.' })}${campo('ICMS', 'icms', '%', { largo: 1, dica: 'Imposto do estado. 17% é a regra geral do RS. Alimento pode pagar menos: confirma com o contador.' })}`)}
      ${grupo('chegada', 'Chegada', mar ? 'Porto, caminhão e contêiner' : 'Liberação e entrega', `${campo(mar ? 'Porto e despachante' : 'Liberação e despachante', 'porto', '', { antes: 'R$', dica: 'Despachante cuida da papelada.' })}${campo('Caminhão até a porta', 'entrega', '', { antes: 'R$' })}${mar ? `${campo('Dias até devolver o contêiner', 'diasPorto')}${campo('Dias sem multa', 'livres')}${campo('Multa por dia de atraso', 'demurrage', '', { antes: m })}${campo('Contêineres', 'conteineres')}` : campo('Dias até liberar', 'diasPorto')}`)}
      ${grupo('dinheiro', 'Tempo e dinheiro', 'O custo de esperar para vender', `${campo('Dias até vender', 'estoque')}${campo('Prazo para pagar o vendedor', 'prazo', 'dias')}${campo('Juros da empresa', 'juros', '% ao mês')}`)}
      ${grupo('finos', 'Ajustes finos', 'Só se o seu caso pedir', `${campo(`Taxa antidumping por ${un1()}`, 'antidumping', '', { antes: m, dica: 'Contra preço baixo demais.' })}${campo('Taxa Siscomex', 'siscomex', '', { antes: 'R$', dica: 'Registro da importação.' })}${escolha('Como a empresa paga imposto', 'regime', { real: 'Lucro real', presumido: 'Lucro presumido', simples: 'Simples' }, 'Define quanto imposto volta como crédito.')}${chave('Somar a CBS na conta do ICMS. O estado diz que sim, e a Justiça ainda discute', 'cbsNoIcms')}${chave('Este produto continua pagando IPI depois de março de 2027', 'mantemIpi')}`)}</div>`;
  }
  function corpo() {
    if (!$('#corpo')) return; $$('[data-painel]').forEach(b => b.setAttribute('aria-pressed', b.dataset.painel === painel)); if (cena) cena.marcar(aberta);
    $('#corpo').innerHTML = painel === 'conta' ? '<div id="lista"></div>' : painelDados();
    atualizar();
  }
  const naoPaga = () => { if (C.INCOTERMS[op.incoterm].tributos) return ''; const l = [[op.ii, 'Imposto de Importação'], [conta.regra2027 || op.ipi, 'IPI'], [conta.regra2027 || op.pis + op.cofins, 'PIS e Cofins'], [!conta.regra2027 || (op.cbs ?? 10.4), 'CBS']].filter(x => !x[0]).map(x => x[1]); return l.length ? `<p class="veio" style="margin-top:16px"><b>Não paga:</b> ${l.join(', ')}.</p>` : ''; };
  function pintaViagem() {
    conta = C.importar(op); if (!cena) return; const cada = cena.carregar(conta.parcelas); $('#risco').style.left = Math.min(100, conta.incoterm.risco * 25) + '%'; andar();
    if ($('#vende')) $('#vende').textContent = vende(); const p = $('#ptax'); if (p) p.innerHTML = guarda.ptax ? (op.cambioAuto ? `Banco Central, ${guarda.ptax.data}` : `<button class="pil" data-a="ptax">Usar o do Banco Central: ${mostra(guarda.ptax[op.moeda])} (${guarda.ptax.data})</button>`) : 'Sem cotação do Banco Central agora. Vale o valor digitado.';
    const l = $('#lista'); if (!l) return; const T0 = conta.total || 1;
    l.innerHTML = `<div class="total"><div><b>Total na porta</b><span class="val">${rs(conta.total)}</span></div>${conta.credito ? `<div><span>Volta como crédito de imposto</span><span class="val" style="font-size:20px">−${rs(conta.credito)}</span></div><div><b>Custo por ${un1()} depois do crédito</b><span class="val">${rs(conta.unidadeLiquida)}</span></div>` : ''}<p class="fraca" style="font-size:14px">Cada bloco do desenho vale ${rs(cada, 0)}.</p></div>
      ${conta.parcelas.map(q => `<div class="linha"><button data-parcela="${q.id}" aria-expanded="${aberta === q.id}"><i style="--c:${COR[q.grupo]}"></i><span>${q.nome}</span><span class="val">${rs(q.valor)}<small>${f(q.valor / T0 * 100, 1)}%</small></span></button>${aberta === q.id ? explica(q) : ''}</div>`).join('')}
      ${naoPaga()}
      <h3 style="margin-top:28px">Antes de fechar</h3>${cuidados(conta).map(c => `<div class="cuida"><div><b>${c.t}</b><p>${c.p}</p></div><button class="pil" data-cuida="${c.a}">${c.b}</button></div>`).join('')}`;
  }
  const ACAO = {
    ncm() { ir('hoje'); }, ano() { mudar({ chegada: conta.regra2027 ? C.VELHA : C.NOVA }, 'Data de chegada trocada'); }, livres() { mudar({ livres: op.diasPorto }, 'Dias livres trocados'); },
    incoterm() { mudar({ incoterm: troca() }, 'Incoterm trocado'); }, dap() { mudar({ incoterm: 'DAP' }, 'Incoterm trocado'); }, radar() { sentido = 'importar'; passoAberto = 0; ir('passos'); }, cambio() { op.hed.lado = 'compra'; ir('cambio'); },
  };
  function mudar(novo, txt) { const antes = JSON.parse(JSON.stringify(op)), id = op.id; Object.assign(op, novo); salvar(); corpo(); avisar(txt, () => { if (op.id !== id) trocar(id); Object.keys(op).forEach(k => delete op[k]); Object.assign(op, antes); salvar(); desenhar(); }); }

  /* ---------- cotações ---------- */
  const contaDe = q => C.importar({ ...op, ...q, notas: undefined, nome: undefined });
  let editando = -1;
  function telaCotacoes() {
    $('#tela').innerHTML = `<div class="pg"><header><h2>Cotações</h2>${seletor()}</header><div id="cots"></div><button class="pil cheia" data-a="cotar">${ico('mais')}Adicionar cotação</button></div>`; pintaCotacoes();
  }
  function pintaCotacoes() {
    const l = op.cotacoes.map((q, i) => ({ q, i, r: contaDe(q), nota: C.nota(q.notas) })).sort((a, b) => a.r.unidadeLiquida - b.r.unidadeLiquida), max = Math.max(...l.map(o => o.r.unidade), 1);
    const barata = [...l].sort((a, b) => a.q.preco - b.q.preco)[0], m = l[0], simb = op.moeda === 'EUR' ? '€' : 'US$';
    $('#cots').innerHTML = (l.length > 1 ? `<p class="frase">${barata !== m ? `${esc(barata.q.nome)} tem a menor fatura, mas ${esc(m.q.nome)} chega ${rs(barata.r.unidadeLiquida - m.r.unidadeLiquida)} mais barato por ${un1()}.` : `${esc(m.q.nome)} ganha na fatura e na porta, ${rs(l[1].r.unidadeLiquida - m.r.unidadeLiquida)} abaixo do segundo.`}</p>` : '') + (l.length ? `<div style="margin:14px 0 18px">${legenda()}</div>` : '') +
      l.map(({ q, i, r, nota }) => { const g = {}; r.parcelas.forEach(p => (g[p.grupo] = (g[p.grupo] || 0) + p.valor)); return `<article class="cot"><div class="cab"><h3>${esc(q.nome)}</h3><span class="val">${rs(r.unidade)}</span></div>
        <div class="barrinha" style="width:${Math.max(4, r.unidade / max * 100)}%" role="img" aria-label="${Object.entries(g).map(([k, v]) => `${GRUPO[k]} ${rs(v / op.quantidade)}`).join(', ')}">${Object.entries(g).map(([k, v]) => `<i title="${GRUPO[k]}: ${rs(v / op.quantidade)}" style="--c:${COR[k]};flex:${v}"></i>`).join('')}</div>
        <div class="selos"><span>Fatura ${simb} ${mostra(q.preco)} ${q.incoterm}</span><span>${rs(r.unidadeLiquida)} depois do crédito</span><span>Nota ${f(nota, 0)} de 100</span>${q.notas.prova < 5 ? '<b>Falta prova de que o fornecedor existe</b>' : ''}</div>
        <div class="acoes"><button class="pil" data-usar="${i}">Usar no simulador</button><button class="pil" data-editar="${i}" aria-expanded="${editando === i}">${editando === i ? 'Fechar' : 'Editar'}</button><button class="pil" data-tirar="${i}">Excluir</button></div><div data-ed="${i}">${editando === i ? editor(i) : ''}</div></article>`; }).join('');
  }
  const editor = i => { const k = `cotacoes.${i}.`, s = op.moeda === 'EUR' ? '€' : 'US$'; return `<div class="campos" style="max-width:640px">${campo('Fornecedor', k + 'nome', '', { texto: 1, largo: 1 })}${campo(`Preço por ${un1()}`, k + 'preco', '', { antes: s })}${escolha('Incoterm', k + 'incoterm', incoterms())}${escolha('Transporte', k + 'modal', MODAL)}${campo('Frete total', k + 'frete', '', { antes: s })}${campo('Custo até o porto de lá', k + 'origem', '', { antes: s })}${campo('Imposto de Importação', k + 'ii', '%')}${campo(`Antidumping por ${un1()}`, k + 'antidumping', '', { antes: s })}${campo('Dias de viagem', k + 'transito')}${campo('Prazo para pagar', k + 'prazo', 'dias')}
    <h3>Nota, de 0 a 10</h3>${Object.entries(T.nota).map(([c, t]) => campo(`${t}, peso ${C.PESOS[c]}`, k + 'notas.' + c)).join('')}</div>`; };

  /* ---------- exportar ---------- */
  function telaExportar() {
    $('#tela').innerHTML = `<div class="pg"><header><h2>Preço de exportação</h2>${seletor()}</header><div class="duas"><div class="campos" style="padding-top:0;align-content:start"><h3>Mercado interno</h3>${campo(`Preço por ${un1()}`, 'exp.precoInterno', '', { antes: 'R$' })}${campo('Quantidade', 'exp.quantidade')}${campo('ICMS', 'exp.icms', '%')}${campo('PIS', 'exp.pis', '%')}${campo('Cofins', 'exp.cofins', '%')}${campo('Lucro interno', 'exp.lucroInterno', '%')}${campo(`Embalagem por ${un1()}`, 'exp.embalagemInterna', '', { antes: 'R$' })}
      <h3>Exportação</h3>${campo(`Embalagem por ${un1()}`, 'exp.embalagemExport', '', { antes: 'R$' })}${campo('Despesas de embarque', 'exp.embarque', '', { antes: 'R$' })}${campo('Margem', 'exp.margem', '%')}${campo('Frete internacional', 'exp.frete', '', { antes: 'US$' })}${campo('Seguro', 'exp.seguro', '%')}</div><div id="sai"></div></div></div>`; pintaExportar();
  }
  const dolar = () => (op.moeda === 'USD' && op.cambio) || (guarda.ptax && guarda.ptax.USD) || 5.66;
  function pintaExportar() {
    const e = op.exp, r = C.exportar({ ...e, cambio: dolar() }), q = Math.max(1, e.quantidade), max = Math.max(r.interno, r.total, 1); if (!e.precoInterno) { $('#sai').innerHTML = '<p class="frase">Falta o preço do mercado interno.</p>'; return; }
    let a = r.interno; const tira = (n, v, c) => { a -= v; return deg(n, a, v, c, '−'); }, soma = (n, v, c) => { a += v; return deg(n, a - v, v, c, '+'); };
    const deg = (n, de, v, c, s) => `<div class="degrau"><span>${n}</span><div class="tr"><i style="left:${Math.max(0, de) / max * 100}%;width:${v / max * 100}%;--c:${c}"></i></div><span class="val">${s} ${f(v / q)}</span></div>`;
    const cheio = (n, v, c) => `<div class="degrau soma"><span>${n}</span><div class="tr"><i style="left:0;width:${v / max * 100}%;--c:${c}"></i></div><span class="val">${f(v / q)}</span></div>`;
    const dif = r.unidade - r.unidadeInterna;
    $('#sai').innerHTML = `<div class="num grande">US$ ${f(r.usd)}<small>FOB</small></div><p class="frase" style="margin:10px 0 18px">${rs(r.unidade)} por ${un1()}, ${rs(Math.abs(dif))} ${dif < 0 ? 'abaixo' : 'acima'} do preço interno${dif < 0 && e.margem >= e.lucroInterno ? ' e com margem maior' : ''}. ${r.dolarMinimo ? `Com esse preço em dólar, a margem some se o câmbio cair a ${rs(r.dolarMinimo)}.` : ''}</p>
      <p class="fraca" style="font-size:14px">Reais por ${un1()}</p>${cheio('Preço interno', r.interno, COR.mercadoria)}${tira('Tributos que não incidem', r.tributos, COR.tributos)}${tira('Lucro do mercado interno', r.lucro, COR.chegada)}${tira('Embalagem interna', r.embalagem, COR.caminho)}${soma('Embalagem de exportação', r.caixas, COR.caminho)}${soma('Despesas de embarque', r.embarque, COR.caminho)}${soma('Margem de exportação', r.margem, COR.chegada)}${cheio('Preço de exportação', r.total, COR.mercadoria)}
      <div class="total" style="max-width:420px"><div><span>FOB</span><span class="val">${us(r.usd)}</span></div><div><span>CFR, com frete</span><span class="val">${us(r.cfr)}</span></div><div><span>CIF, com frete e seguro</span><span class="val">${us(r.cif)}</span></div></div><button class="pil" data-a="protegeexp">Proteger este recebimento</button><p class="fraca" style="font-size:14px;margin-top:16px">Método de Damião, em Logística Internacional.</p>`;
  }

  /* ---------- câmbio ---------- */
  const CI = { sem: 'var(--tinta)', ndf: 'var(--caminho)', futuro: 'var(--tributos)', opcao: 'var(--chegada)' };
  function valorHedge() { if (op.hed.lado === 'compra') { const r = C.importar(op); return r.vaUsd && op.moeda === 'USD' ? r.vaUsd : r.va / dolar(); } const e = C.exportar({ ...op.exp, cambio: dolar() }); return e.usd * Math.max(1, op.exp.quantidade); }
  function dadosHedge() { const h = op.hed, d = dolar(), r2 = v => Math.round(v * 100) / 100; if (!h.ndf) { h.ndf = r2(d * 1.02); h.futuro = r2(d * 1.02); h.strike = r2(d * 1.02); } if (!h.S) h.S = r2(d * 1.08); return { ...h, valor: valorHedge() }; }
  function telaCambio() {
    dadosHedge();
    $('#tela').innerHTML = `<div class="pg"><header><h2>Proteger o câmbio</h2>${seletor()}</header><div class="duas"><div><div class="campos" style="padding-top:0">${escolha('Quem sou nesta operação', 'hed.lado', { compra: 'Importador, medo de o dólar subir', vende: 'Exportador, medo de o dólar cair' }, 1)}${campo('Taxa do NDF', 'hed.ndf', '', { antes: 'R$' })}${campo('Dólar futuro', 'hed.futuro', '', { antes: 'R$' })}${campo('Preço de exercício da opção', 'hed.strike', '', { antes: 'R$' })}${campo('Prêmio por dólar', 'hed.premio', '', { antes: 'R$' })}</div><p class="fraca" style="font-size:14px">As taxas são suposição, 2% acima do dólar de hoje. Troque pelas do banco.</p></div><div id="sai"></div></div></div>`; pintaCambio(true);
  }
  function pintaCambio(tudo) {
    const h = dadosHedge(), N = h.valor, d = dolar(), min = d * .8, max = d * 1.2, cel = innerWidth < 900, W = cel ? 360 : 720, H = cel ? 250 : 300, m = { e: 58, d: 8, t: 14, b: 30 }; h.S = Math.min(max, Math.max(min, h.S));
    const pts = [...Array(61)].map((_, i) => min + (max - min) * i / 60), ks = ['sem', 'ndf', 'futuro', 'opcao'], serie = pts.map(s => C.hedge(h, s)), vs = serie.flatMap(o => ks.map(k => o[k].total)), a = Math.min(...vs), b = Math.max(...vs), X = s => m.e + (s - min) / (max - min) * (W - m.e - m.d), Y = v => m.t + (b - v) / (b - a || 1) * (H - m.t - m.b);
    const r = C.hedge(h, h.S), c = h.lado === 'compra', ord = [...ks].sort((p, q) => (c ? 1 : -1) * (r[p].total - r[q].total)), mil = v => (b >= 1e6 ? f(v / 1e6, 2) + ' mi' : f(v / 1000, 0) + ' mil');
    const curva = k => `<polyline fill="none" stroke="${CI[k]}" stroke-width="2.500" ${k === 'futuro' ? 'stroke-dasharray="7 5"' : ''} points="${pts.map((s, i) => X(s).toFixed(1) + ',' + Y(serie[i][k].total).toFixed(1)).join(' ')}"/>`;
    const graf = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${c ? 'Quanto se paga' : 'Quanto se recebe'} em reais conforme o dólar do dia">${[0, .5, 1].map(k => { const v = a + (b - a) * k; return `<line x1="${m.e}" x2="${W - m.d}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--fio)"/><text x="${m.e - 8}" y="${Y(v) + 5}" text-anchor="end">${mil(v)}</text>`; }).join('')}${[min, d, max].map((s, i) => `<text x="${X(s)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}">R$ ${f(s)}</text>`).join('')}${ks.map(curva).join('')}<line x1="${X(h.S)}" x2="${X(h.S)}" y1="${m.t}" y2="${H - m.b}" stroke="var(--tinta)" stroke-width="1.500"/>${ks.map(k => `<circle cx="${X(h.S)}" cy="${Y(r[k].total)}" r="5.500" fill="${CI[k]}" stroke="var(--fundo)" stroke-width="2"/>`).join('')}</svg>`;
    if (tudo || !$('#graf')) { $('#sai').innerHTML = `<p class="frase" id="fr"></p><p class="fraca" style="font-size:14px;margin:12px 0 4px">${c ? 'Total pago em reais, conforme o dólar no dia do pagamento' : 'Total recebido em reais, conforme o dólar no dia do recebimento'}</p><div class="graf" id="graf"></div><input type="range" class="puxa" id="S" min="${min}" max="${max}" step="0.01" value="${h.S}" aria-label="Dólar no dia"><div id="ins"></div>`; $('#S').oninput = e => { op.hed.S = +e.target.value; pintaCambio(); salvar(); };
      const g = $('#graf'), mv = e => { const q = g.getBoundingClientRect(); op.hed.S = Math.min(max, Math.max(min, min + ((e.clientX - q.left) / q.width * W - m.e) / (W - m.e - m.d) * (max - min))); pintaCambio(); }; g.onpointerdown = e => { g.setPointerCapture(e.pointerId); mv(e); }; g.onpointermove = e => { if (e.buttons) mv(e); }; g.onpointerup = salvar; }
    $('#graf').innerHTML = graf; $('#S').value = h.S; const pior = c ? max : min, rp = C.hedge(h, pior);
    $('#fr').innerHTML = N ? `Com o dólar a <span class="num" style="font-size:24px">R$ ${f(h.S)}</span>, ${T.instrumentos[ord[0]][0]} ${c ? 'sai mais barato' : 'rende mais'} para ${us(N, 0)}. Proteger serve para travar a margem, não para ganhar.` : 'Falta o valor da operação.';
    $('#ins').innerHTML = ks.map(k => { const [n, t] = T.instrumentos[k]; let ex = `No pior caso daqui, ${rs(rp[k].total)}.`; if (k === 'futuro') { const contra = C.hedge(h, c ? min : max).futuro.ajuste; ex = `${r.contratos} ${r.contratos === 1 ? 'contrato' : 'contratos'}, ${us(r.coberto, 0)}.${r.coberto > N * 1.001 ? ' Passa do valor da operação, e o excesso é aposta.' : r.coberto < N * .999 ? ` Ficam ${us(N - r.coberto, 0)} sem proteção.` : ''} Se o dólar for contra, saem até ${rs(Math.abs(Math.min(0, contra)))} do caixa antes do fim.`; } if (k === 'opcao') ex = `Prêmio de ${rs(h.premio * N)}. ${r.exerce ? 'Neste dólar, exerce.' : 'Neste dólar, não exerce.'} ` + ex; return `<div class="inst"><div class="cab"><h3><i style="--c:${CI[k]}"></i>${n}</h3><span class="val">${rs(r[k].total)}</span></div><p>R$ ${f(r[k].taxa)} por dólar. ${t} ${ex}</p></div>`; }).join('') + '<p class="fraca" style="font-size:14px;margin-top:12px">Para dívida longa em dólar existe o swap, que troca a variação do câmbio por uma taxa fixa. Finanças Internacionais.</p>';
  }

  /* ---------- carga ---------- */
  function telaCarga() {
    $('#tela').innerHTML = `<div class="pg"><header><h2>Carga</h2>${seletor()}</header><div class="duas"><div class="campos" style="padding-top:0;align-content:start"><h3>Caixa</h3>${campo('Comprimento', 'cx.c', 'cm')}${campo('Largura', 'cx.l', 'cm')}${campo('Altura', 'cx.a', 'cm')}${campo('Peso', 'cx.kg', 'kg')}${campo('Unidades por caixa', 'cx.un')}${escolha('Contêiner', 'cx.tipo', Object.fromEntries(Object.entries(C.CONTEINERES).map(([k, v]) => [k, v.nome])))}${escolha('Pode virar a caixa', 'cx.virar', { nao: 'Não', base: 'Só girar na base', tudo: 'Em qualquer lado' }, 1)}<h3>Avião</h3>${campo('Tarifa por quilo', 'cx.aereo', '', { antes: 'US$' })}${campo('Dias de viagem', 'cx.diasAr')}</div><div id="sai"></div></div></div>`; pintaCarga();
  }
  function desenhoCaixas(r) {
    const k = C.CONTEINERES[op.cx.tipo], [nc, nl, na] = r.eixo, [c, l, a] = r.medida, e = 600 / (k.c + k.l * .5), P = (x, y, z) => [(x + y * .5) * e + 20, (k.a - z + (k.l - y) * 0 + (k.l * .32) - y * .32) * e + 20], poli = (p, cor, op2 = 1) => `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join()).join(' ')}" fill="${cor}" fill-opacity="${op2}"/>`; let s = '', n = 0; const cheias = r.caixas;
    // de trás para a frente: só o que aparece (frente, topo e lado)
    const porCamada = nc * nl, camadas = Math.ceil(cheias / porCamada) || 0;
    for (let z = 0; z < Math.min(na, camadas); z++) for (let y = nl - 1; y >= 0; y--) for (let x = 0; x < nc; x++) { const ultima = z === camadas - 1, i = z * porCamada + (nl - 1 - y) * nc + x; if (i >= cheias) continue; if (y !== 0 && !ultima && x !== nc - 1 && !(z === camadas - 2)) continue; if (n++ > 2600) continue; const X = x * c, Y = y * l, Z = z * a, g = Math.min(1.2, c * .04), t = .85 + ((x * 7 + z * 13 + y * 5) % 5) * .05, cor = q => `rgb(${230 * t * q | 0},${220 * t * q | 0},${200 * t * q | 0})`; s += poli([P(X, Y, Z + a - g), P(X + c - g, Y, Z + a - g), P(X + c - g, Y + l - g, Z + a - g), P(X, Y + l - g, Z + a - g)], cor(1)) + poli([P(X + c - g, Y, Z), P(X + c - g, Y + l - g, Z), P(X + c - g, Y + l - g, Z + a - g), P(X + c - g, Y, Z + a - g)], cor(.42)) + poli([P(X, Y, Z), P(X + c - g, Y, Z), P(X + c - g, Y, Z + a - g), P(X, Y, Z + a - g)], cor(.7)); }
    const q = (...p) => `<polyline fill="none" stroke="var(--caminho)" stroke-width="2" points="${p.map(v => P(...v).join()).join(' ')}"/>`, alt = (k.a + k.l * .32) * e + 40;
    const [C0, L0, A0] = [k.c, k.l, k.a]; return `<svg viewBox="0 0 640 ${alt.toFixed(0)}" role="img" aria-label="${r.caixas} caixas no contêiner de ${k.nome}">${q([0, L0, 0], [0, L0, A0], [C0, L0, A0]) + q([0, 0, 0], [0, L0, 0], [C0, L0, 0], [C0, L0, A0])}${s}${q([0, 0, 0], [C0, 0, 0], [C0, 0, A0], [0, 0, A0], [0, 0, 0]) + q([0, 0, A0], [0, L0, A0]) + q([C0, 0, A0], [C0, L0, A0]) + q([C0, 0, 0], [C0, L0, 0])}</svg>`;
  }
  function pintaCarga() {
    const b = op.cx, r = C.encher(b, b.tipo, b.virar); if (!r || !r.caixas) { $('#sai').innerHTML = `<p class="frase">${r ? 'Essa caixa não cabe neste contêiner.' : 'Faltam as medidas da caixa.'}</p>`; return; }
    const un = Math.max(1, b.un), precisa = Math.ceil(op.quantidade / un), cont = Math.ceil(precisa / r.caixas), ar = C.pesoAereo(b), melhor = C.encher(b, b.tipo, 'tudo');
    const navio = C.importar({ ...op, modal: 'mar', conteineres: Math.max(op.conteineres, 1) }), aviao = C.importar({ ...op, modal: 'ar', incoterm: C.INCOTERMS[op.incoterm].frete ? 'FCA' : op.incoterm, frete: ar.cobra * precisa * b.aereo * (op.moeda === 'EUR' ? dolar() / op.cambio : 1), transito: b.diasAr, diasPorto: Math.min(5, op.diasPorto) });
    const linha = (n, o) => { const p = i => o.parcelas.filter(q => i.includes(q.id)).reduce((s, q) => s + q.valor, 0) / Math.max(1, op.quantidade); return `<tr><th scope="row">${n}</th><td>${f(p(['frete']))}</td><td>${f(o.somaTributos / Math.max(1, op.quantidade))}</td><td>${f(p(['dinheiro']))}</td><td>${f(o.unidade)}</td></tr>`; }, embutido = C.INCOTERMS[op.incoterm].frete;
    $('#sai').innerHTML = `<div class="num grande">${f(r.caixas, 0)}<small>caixas, ${f(r.caixas * un, 0)} ${un2()}</small></div><p class="frase" style="margin:8px 0 14px">${r.eixo.join(' × ')} caixas, ${f(r.ocupacao * 100, 0)}% do espaço. ${r.limite === 'peso' ? 'O peso acaba antes do espaço.' : `Pelo volume caberiam ${f(r.porVolume, 0)}, mas caixa não se corta.`}</p>
      ${melhor.caixas > r.caixas ? `<button class="pil" data-a="virar" style="margin-bottom:12px">Virar a caixa e levar ${f(melhor.caixas - r.caixas, 0)} a mais</button>` : ''}<div class="caixa">${desenhoCaixas(r)}</div>
      <p style="margin:14px 0 26px">${esc(op.nome)}: ${f(op.quantidade, 0)} ${un2()} são ${f(precisa, 0)} caixas e ${cont} ${cont > 1 ? 'contêineres' : 'contêiner'}. O frete dá ${us(op.frete / Math.max(1, op.quantidade))} por ${un1()}.${cont > op.conteineres ? ` <button class="pil" data-a="contar" style="margin-top:8px">Usar ${cont} contêineres no simulador</button>` : ''}</p>
      <h3>Navio ou avião, na porta</h3><p style="margin:6px 0 10px">No avião cada caixa é cobrada por ${f(ar.cobra, 1)} kg${ar.cubado > b.kg ? `, porque o volume conta mais que os ${mostra(b.kg)} kg reais` : ''}. ${embutido ? 'O frete do navio já está no preço do fornecedor; para o avião a conta usa FCA com o mesmo preço, então serve só de ideia.' : navio.unidade <= aviao.unidade ? `O navio sai ${rs(aviao.unidade - navio.unidade)} mais barato por ${un1()}.` : `O avião sai ${rs(navio.unidade - aviao.unidade)} mais barato por ${un1()}.`}</p>
      <table class="tab"><thead><tr><th>R$ por ${un1()}</th><th>Frete</th><th>Tributos</th><th>Dinheiro parado</th><th>Na porta</th></tr></thead><tbody>${linha('Navio', navio)}${linha('Avião', aviao)}</tbody></table><p class="fraca" style="font-size:14px;margin-top:14px">Regra dos múltiplos e fator de 6.000 cm³ por quilo, em Logística Internacional.</p>`;
  }

  /* ---------- passos ---------- */
  function telaPassos() {
    const l = T.passos[sentido], feitos = l.filter((_, i) => op.passos[sentido + i]).length;
    $('#tela').innerHTML = `<div class="pg" style="max-width:820px"><header><h2>Passo a passo</h2>${seletor()}</header><div class="seg" style="margin:0;padding:0"><button data-sentido="importar" aria-pressed="${sentido === 'importar'}">Importar</button><button data-sentido="exportar" aria-pressed="${sentido === 'exportar'}">Exportar</button></div>
      <div class="cab" style="align-items:center;min-height:60px"><span>${feitos} de ${l.length} prontos</span>${feitos ? '<button class="pil" data-a="zerar">Zerar</button>' : ''}</div>
      ${l.map((p, i) => `<section class="passo ${passoAberto === i ? 'on' : ''}"><div class="cb"><button class="ok" role="checkbox" aria-checked="${!!op.passos[sentido + i]}" aria-label="${p[0]} pronto" data-ok="${i}"></button><button class="nm" data-passo="${i}" aria-expanded="${passoAberto === i}">${p[0]}<small>${p[1]}</small></button>${ico('baixo')}</div>${passoAberto === i ? `<div class="det ler"><p>${p[2]}</p>${p[4] ? `<p><a href="${p[4]}" ${p[4][0] === '#' ? '' : 'target="_blank" rel="noopener"'}>${p[5]}</a></p>` : ''}<p class="de">${p[3]}</p></div>` : ''}</section>`).join('')}</div>`;
  }

  /* ---------- operações ---------- */
  // claro, escuro ou igual ao aparelho. Quem aplica é window.Tela, no index.html, antes de a página aparecer
  // menu pequeno no canto, como no X: abre ao lado do ícone e some ao escolher ou tocar fora
  const icoTela = () => ico(document.documentElement.classList.contains('claro') ? 'sol' : 'lua');
  function fechaTela(e) { const m = $('#mtela'); if (!m || (e && (m.contains(e.target) || e.target.closest?.('.apa')))) return; m.remove(); $('.apa')?.setAttribute('aria-expanded', 'false'); }
  function aparencia() {
    if ($('#mtela')) return fechaTela(); const v = window.Tela(), b = $('.apa'); if (!b) return; b.setAttribute('aria-expanded', 'true');
    b.insertAdjacentHTML('afterend', `<div id="mtela" role="menu" aria-label="Aparência">${[['escuro', 'lua', 'Escuro'], ['claro', 'sol', 'Claro'], ['auto', 'aparelho', 'Automático']].map(([k, i, n]) => `<button role="menuitemradio" data-tema="${k}" aria-checked="${v === k}">${ico(i)}<span>${n}</span>${v === k ? ico('certo') : ''}</button>`).join('')}</div>`); $('#mtela [aria-checked=true]').focus({ preventScroll: true });
  }
  document.addEventListener('pointerdown', fechaTela); document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#mtela')) { fechaTela(); $('.apa')?.focus(); } });
  function folha() {
    const d = $('#folha'); d.setAttribute('aria-label', 'Operações'); d.innerHTML = `<div class="cab"><h3>Operações</h3><button data-a="fechar" aria-label="Fechar" style="width:44px;height:44px;display:grid;place-items:center">${ico('x')}</button></div>${guarda.ops.map(o => `<div class="lin" aria-current="${o.id === op.id}"><button data-op="${o.id}">${esc(o.nome)}</button><button data-apaga="${o.id}" aria-label="Excluir ${esc(o.nome)}">${ico('x')}</button></div>`).join('')}<div class="acoes"><button class="pil cheia" data-a="nova">Nova operação</button><button class="pil" data-a="copiar">Duplicar esta</button></div>`; if (!d.open) d.showModal();
  }
  function trocar(id) { op = guarda.ops.find(o => o.id === id) || guarda.ops[0]; salvar(); }

  /* ---------- navegação ---------- */
  const raiz = () => (ABAS[aba] ? 'praticar' : aba === 'p' && /^(metodo|dia)/.test(arg) ? 'estudar' : { t: 'estudar', p: 'praticar' }[aba] || aba);
  // a marca: o C é o cais visto de cima, com o navio saindo
  const LOGO = `<button class="logo" data-ir="hoje" aria-label="Cais, ir para o Mercado"><svg viewBox="5 5 23 22" aria-hidden="true"><path d="M5 5h20v4.600H9.600v12.800H25V27H5zM15 13.700h9.600L28 16l-3.400 2.300H15z"/></svg><b>CAIS</b></button>`;
  function barra() { $('#barra').innerHTML = `<div class="so marca">${LOGO}<button data-a="encolher" aria-label="Encolher a barra">${ico('encolher')}</button></div>` + Object.entries(MENU).map(([k, t]) => `<button class="it" data-ir="${k}" aria-label="${t}" ${k === raiz() ? 'aria-current="page"' : ''}>${ico(k)}<span>${t}</span></button>`).join('') + (raiz() === 'praticar' ? `<div class="so subs">${Object.entries(ABAS).map(([k, t]) => `<button class="it" data-ir="${k}" aria-label="${t}" ${k === aba ? 'aria-current="page"' : ''}>${ico(k)}<span>${t}</span></button>`).join('')}</div>` : ''); }
  function atualizar() { if (aba === 'viagem') pintaViagem(); else if (aba === 'exportar') pintaExportar(); else if (aba === 'cambio') pintaCambio(true); else if (aba === 'carga') pintaCarga(); }
  function desenhar() { limpar(); limpar = () => {}; barra(); const sim = { viagem: telaViagem, cotacoes: telaCotacoes, exportar: telaExportar, cambio: telaCambio, carga: telaCarga, passos: telaPassos }[aba]; if (sim) { sim(); const v = `<button class="volta" data-ir="praticar" aria-label="Voltar para Praticar">${ico('volta')}</button>`, h = $('.pg > header h2'); if (h) h.outerHTML = `<div class="cz">${v}${h.outerHTML}</div>`; else $('.topo').insertAdjacentHTML('afterbegin', v); } else limpar = estudo.abrir(aba, arg) || (() => {}); $('#tela').insertAdjacentHTML('afterbegin', `${MENU[aba] && !(arg && aba !== 'noticias') ? LOGO : ''}<button class="engr atz ${MENU[aba] && !(arg && aba !== 'noticias') ? '' : 'dentro'}" data-e="atualizar" aria-label="Atualizar tudo" title="Atualizar tudo" ${estudo.ocupado() ? 'aria-busy="true"' : ''}>${ico('rever')}</button><button class="engr apa ${MENU[aba] && !(arg && aba !== 'noticias') ? '' : 'dentro'}" data-a="aparencia" aria-label="Aparência" aria-haspopup="menu" aria-expanded="false">${icoTela()}</button>`); centra(); $('#tela').scrollTop = 0; }
  // aba escolhida fica à vista quando a fileira é maior que a tela
  const centra = () => $$('#tela .seg [aria-pressed=true], #tela .partes [aria-pressed=true]').forEach(b => { const p = b.parentElement; if (p.scrollWidth > p.clientWidth) p.scrollLeft = b.offsetLeft - (p.clientWidth - b.offsetWidth) / 2; });
  // endereço: #tela ou #tela/assunto. t = tópico, p = prática
  let arg = '';
  function ler_endereco() { const [a, ...r] = decodeURIComponent(location.hash.slice(1)).split('/'); if (ABAS[a] || MENU[a] || ((a === 't' || a === 'p') && r[0])) { aba = a; arg = r.join('/'); } else { aba = 'hoje'; arg = ''; } }
  function ir(k) { if (location.hash !== '#' + k) location.hash = k; else { ler_endereco(); desenhar(); } }
  addEventListener('hashchange', () => { ler_endereco(); desenhar(); });
  // o simulador nasce do produto: operação própria, com nome, preço, frete, origem e impostos dele. Nada sobra da anterior
  const MERCOSUL = /^(Argentina|Paraguai|Uruguai)$/, CARGA = { terra: 27000, mar: 25000, ar: 500 };
  function daCompra(p, k, cheio) { const cada = p.kg / p.est, peso = p.modal === 'mar' && p.fob / p.kg > 5 ? 8000 : CARGA[p.modal], q0 = peso / cada, casa = 10 ** Math.max(0, Math.floor(Math.log10(q0)) - 1), quantidade = Math.max(1, Math.round(q0 / casa) * casa), v = p.fob / p.est, casas = v < 10 ? 3 : 2, livre = MERCOSUL.test(p.nome) && !/^(1701|870[1-8])/.test(k);
    return { livre, preco: +v.toFixed(casas), quantidade, frete: Math.round(p.fr / p.est * quantidade), modal: p.modal, incoterm: p.modal === 'mar' ? 'FOB' : 'FCA', ii: livre ? 0 : cheio, transito: { terra: 5, mar: 35, ar: 5 }[p.modal], origem: 0, antidumping: 0, prazo: 0 }; }
  async function simularProduto(k, usar) {
    k = window.NCM.so(k); const tem = !usar && guarda.ops.find(o => o.fonte?.k === k), antes = op.id;
    if (tem) { trocar(tem.id); painel = 'dados'; aberta = ''; pos = 4; ir('viagem'); avisar(`${tem.nome}: abri a que já tinha`); return; }
    avisar('Buscando o preço real no Comex Stat.'); await window.NCM.carregar(); const N = window.NCM, a = N.aliquota(k, hoje()); if (!a || !N.uma(k)) { avisar('Esse código não existe na tabela'); return; }
    let real = null; try { real = await N.compras(k); } catch { /* sem resposta: segue sem preço e diz */ }
    const p = real?.paises[0], c = p && daCompra(p, k, a.hoje), chegada = maisDias(60), ipi = N.ipi(k), base = { ncm: N.ponto(k), un: N.unidade(k), ii: a.hoje, ipi: +ipi || 0, ...federais(k, chegada), chegada, porto: 5200, entrega: 2600 };
    if (c) { const { livre, ...x } = c; Object.assign(base, x, { porto: x.modal === 'mar' ? 5200 : 2500, diasPorto: x.modal === 'mar' ? 10 : 2, cotacoes: real.paises.map(q => { const { livre: _, quantidade, ...y } = daCompra(q, k, a.hoje); return { nome: q.nome, ...y, frete: Math.round(q.fr / q.est * x.quantidade), notas: { produto: 5, capacidade: 5, condicoes: 5, prova: 5 } }; }) }); }
    const kg = p ? p.kg / p.est : 1, porCaixa = Math.max(1, Math.round((kg === 1 ? 30 : 12) / kg)), o = nova(N.nome(k), { ...base, fonte: { k, oficial: N.oficial(k), ii: a.hoje, ...(p ? { pais: p.nome, parte: p.parte, ate: real.ate, livre: c.livre } : {}) }, cx: { c: 60, l: 40, a: 30, kg: +(porCaixa * kg).toFixed(1), un: porCaixa, tipo: '20', virar: 'nao', aereo: 5, diasAr: 5 } });
    o.exp.quantidade = o.quantidade; if (usar) { const v = JSON.parse(JSON.stringify(op)); o.id = op.id; Object.keys(op).forEach(q => delete op[q]); Object.assign(op, o); salvar(); painel = 'dados'; pos = 4; desenhar(); avisar(`${o.nome} no simulador`, () => { if (op.id === v.id) { Object.keys(op).forEach(q => delete op[q]); Object.assign(op, v); salvar(); desenhar(); } }); return; }
    op = o; salvar(); painel = 'dados'; aberta = ''; pos = 4; location.hash === '#viagem' ? desenhar() : ir('viagem');
    avisar(p ? `${o.nome} no simulador` : real ? 'Sem importação recente: falta o preço' : 'O Comex Stat não respondeu: falta o preço', () => { const d = lerDisco() || guarda; d.ops = d.ops.filter(q => q.id !== o.id); guarda = d; gravar(d); trocar(antes); desenhar(); });
  }
  let ncmAntes = '';
  document.addEventListener('focusin', e => { if (e.target.dataset?.k === 'ncm') ncmAntes = op.ncm; });
  // código trocado à mão muda o produto inteiro: a operação que já tem preço fica guardada e nasce outra
  document.addEventListener('change', e => { if (e.target.dataset?.k !== 'ncm') return; const k = window.NCM.so(op.ncm); if (k.length !== 8 || k === window.NCM.so(ncmAntes)) return; const vazia = !op.preco; if (!vazia) { op.ncm = ncmAntes; salvar(); } simularProduto(k, vazia); });

  const estudo = window.Estudo({ $, $$, esc, f, rs, us, ler, ico, avisar, ir, barra, mostra, ptax: () => guarda.ptax, dolar: buscarDolar, simular: k => simularProduto(k), fechaLado, abreLado, abreBarra: () => AO.lado(), redesenha() { const y = $('#tela').scrollTop; desenhar(); $('#tela').scrollTop = y; }, produtoAtual: () => op.fonte?.k });

  const AO = {
    ops: folha, aparencia, fechar() { $('#folha').close(); },
    nova() { op = nova('Nova operação'); salvar(); $('#folha').close(); painel = 'dados'; aberta = ''; pos = 4; aba = 'viagem'; history.replaceState(null, '', '#viagem'); desenhar(); const i = $('[data-k="nome"]'); i.focus(); i.select(); },
    copiar() { op = { ...JSON.parse(JSON.stringify(op)), id: nova('').id, nome: op.nome + ', cópia' }; salvar(); $('#folha').close(); desenhar(); avisar('Operação duplicada'); },
    encolher() { guarda.larga = !document.documentElement.classList.contains('larga'); document.documentElement.classList.toggle('larga', guarda.larga); salvar(); },
    lado() { guarda.semLado = document.documentElement.classList.toggle('semlado'); salvar(); },
    ptax() { op.cambioAuto = true; op.cambio = guarda.ptax[op.moeda]; salvar(); corpo(); },
    cotar() { op.cotacoes.push({ nome: 'Fornecedor ' + (op.cotacoes.length + 1), preco: op.preco, incoterm: op.incoterm, modal: op.modal, frete: op.frete, origem: op.origem, transito: op.transito, prazo: op.prazo, ii: op.ii, antidumping: op.antidumping, notas: { produto: 5, capacidade: 5, condicoes: 5, prova: 5 } }); editando = op.cotacoes.length - 1; salvar(); pintaCotacoes(); $(`[data-ed="${editando}"]`).scrollIntoView({ block: 'center' }); },
    protegeexp() { op.hed.lado = 'vende'; salvar(); ir('cambio'); }, virar() { op.cx.virar = 'tudo'; salvar(); telaCarga(); }, contar() { op.conteineres = Math.ceil(Math.ceil(op.quantidade / Math.max(1, op.cx.un)) / C.encher(op.cx, op.cx.tipo, op.cx.virar).caixas); salvar(); pintaCarga(); avisar('Contêineres atualizados no simulador'); },
    zerar() { const antes = { ...op.passos }; l0(); function l0() { Object.keys(op.passos).forEach(k => { if (k.startsWith(sentido)) delete op.passos[k]; }); } salvar(); telaPassos(); avisar('Passos zerados', () => { op.passos = antes; salvar(); desenhar(); }); },
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.e) estudo.toque(d.e, b); else if (d.ir) ir(d.ir); else if (d.a) AO[d.a](); else if (d.parada) irPara(+d.parada); else if (d.painel) { painel = d.painel; corpo(); }
    else if (d.parcela) { aberta = aberta === d.parcela ? '' : d.parcela; const y = $('.painel').scrollTop; corpo(); $('.painel').scrollTop = y; } else if (d.cuida) ACAO[d.cuida]();
    else if (d.editar) { editando = editando === +d.editar ? -1 : +d.editar; pintaCotacoes(); }
    else if (d.usar) { const q = op.cotacoes[+d.usar], { notas, nome, ...resto } = q; painel = 'conta'; const antes = JSON.parse(JSON.stringify(op)); Object.assign(op, resto); salvar(); pos = 0; ir('viagem'); setTimeout(() => irPara(4, 3600), 300); avisar(`Simulador com a cotação de ${nome}`, () => { Object.assign(op, antes); salvar(); desenhar(); }); }
    else if (d.tirar) { const i = +d.tirar, q = op.cotacoes.splice(i, 1)[0]; editando = -1; salvar(); pintaCotacoes(); avisar(`${q.nome} excluído`, () => { op.cotacoes.splice(i, 0, q); salvar(); desenhar(); }); }
    else if (d.sentido) { sentido = d.sentido; passoAberto = -1; telaPassos(); } else if (d.passo) { passoAberto = passoAberto === +d.passo ? -1 : +d.passo; const y = $('#tela').scrollTop; telaPassos(); $('#tela').scrollTop = y; } else if (d.ok) { const k = sentido + d.ok; op.passos[k] = !op.passos[k]; salvar(); const y = $('#tela').scrollTop; telaPassos(); $('#tela').scrollTop = y; }
    else if (d.tema) { window.Tela(d.tema); fechaTela(); const b = $('.apa'); if (b) { b.innerHTML = icoTela(); b.focus({ preventScroll: true }); } if (cena) cena.ir(pos); }
    else if (d.op) { trocar(d.op); $('#folha').close(); aberta = ''; desenhar(); }
    else if (d.apaga) { const i = guarda.ops.findIndex(o => o.id === d.apaga), o = guarda.ops.splice(i, 1)[0]; if (!guarda.ops.length) guarda.ops.push(nova('Nova operação')); if (op.id === o.id) op = guarda.ops[0]; guarda.atual = op.id; gravar(guarda); folha(); desenhar(); $('#folha').close(); avisar(`${o.nome} excluída`, () => { guarda.ops.splice(i, 0, o); op = o; guarda.atual = o.id; gravar(guarda); desenhar(); }); }
  });
  $('#folha').addEventListener('click', e => { if (e.target.id === 'folha') e.target.close(); });
  document.addEventListener('input', e => {
    const i = e.target, k = i.dataset.k; if (i.dataset.escreve) return estudo.escreve(i); if (!k) return; poe(k, i.type === 'checkbox' ? i.checked : 'n' in i.dataset ? ler(i.value) : i.value);
    if (k === 'cambio') op.cambioAuto = false; if (k === 'moeda') { op.cambio = guarda.ptax ? guarda.ptax[op.moeda] : op.cambio; op.cambioAuto = !!guarda.ptax; }
    if (k === 'nome') { const s = $('.op span'); if (s) s.textContent = i.value; } salvar();
    if (k === 'modal') { if (op.modal !== 'mar' && C.INCOTERMS[op.incoterm].navio) op.incoterm = troca(); salvar(); return aba === 'viagem' ? desenhar() : undefined; } if (k === 'moeda') return corpo(); if (k === 'hed.lado') return telaCambio(); if (k.startsWith('cotacoes.')) return; atualizar();
  });
  // cotação só reordena ao sair do campo, para a lista não pular enquanto digita
  document.addEventListener('change', e => { const k = e.target.dataset.k; if (k && k.startsWith('cotacoes.')) { const y = $('#tela').scrollTop; setTimeout(() => { const f2 = document.activeElement?.dataset?.k; pintaCotacoes(); $('#tela').scrollTop = y; if (f2) $(`[data-k="${f2}"]`)?.focus(); }, 0); } });
  document.addEventListener('focusin', e => { if ('n' in (e.target.dataset || {})) setTimeout(() => e.target.select?.(), 0); });

  abrirDados(); document.documentElement.classList.toggle('larga', guarda.larga !== false); document.documentElement.classList.toggle('semlado', !!guarda.semLado); ler_endereco();
  const anima = aba === 'viagem' && !matchMedia('(prefers-reduced-motion:reduce)').matches; pos = anima ? 0 : 4; desenhar(); if (anima) setTimeout(() => irPara(4, 5200), 500); buscarDolar();

  // usado pelo verificador: percorre todas as telas e devolve o que quebrou
  // espaço: o texto abaixo de um título fica a 8 px ou mais, e texto de duas linhas não encosta na borda do botão com fundo
  const letras = e => { const w = document.createTreeWalker(e, 4), l = []; let n; while ((n = w.nextNode())) if (n.data.trim() && n.parentElement.checkVisibility() && !n.parentElement.closest('.oculto')) { const r = document.createRange(); r.selectNodeContents(n); l.push(...[...r.getClientRects()].filter(b => b.width > 1)); } return l.length ? { t: Math.min(...l.map(b => b.top)), b: Math.max(...l.map(b => b.bottom)) } : null; };
  const colados = k => [...$$('#tela h2,#tela h3,#tela h4')].flatMap(h => { const p = h.nextElementSibling, a = !h.closest('button,summary') && h.checkVisibility() && p && p.checkVisibility() && letras(h), b = a && letras(p); return b && b.t >= a.b - 6 && b.t - a.b < 6 ? [`${k}: título colado, "${h.textContent.slice(0, 24)}" a ${Math.round(b.t - a.b)} px`] : []; })
    .concat([...$$('#tela .vki')].flatMap(b => { const r = b.getBoundingClientRect(), l = r.height && letras(b); return l && Math.min(l.t - r.top, r.bottom - l.b) < 6 ? [`${k}: texto encosta na borda, "${b.textContent.slice(0, 20)}"`] : []; }));
  window.__autoteste = async () => {
    estudo.quieto(true); const erros = [], espera = ms => new Promise(r => setTimeout(r, ms)), antes = localStorage.getItem(CHAVE);
    for (const k of [...Object.keys(ABAS), ...estudo.rotas()]) { [aba, arg] = [k.split('/')[0], k.split('/').slice(1).join('/')]; desenhar(); await espera(k.includes('/') ? 12 : 60); const t = $('#tela').innerText; for (const q of ['.apa', '.atz']) { const b = $(q), r = b.getBoundingClientRect(); if (r.width && !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) erros.push(`${k}: ${q} não recebe o clique`); } erros.push(...colados(k)); if (/NaN|undefined|Infinity|\[object/.test(t)) erros.push(k + ': texto quebrado'); if (document.documentElement.scrollWidth > innerWidth + 1) erros.push(k + ': rola para o lado'); $$('#tela *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.right > innerWidth + 1 && !el.closest('svg, .seg, .corre')) erros.push(k + ': sai da tela ' + el.tagName + ' ' + (el.className || el.textContent.slice(0, 20))); }); }
    aba = 'viagem'; const guardada = op; op = nova('Vazia', { quantidade: 0, cambio: 0 }); for (const k of Object.keys(ABAS)) { aba = k; desenhar(); await espera(20); if (/NaN|undefined|Infinity/.test($('#tela').innerText)) erros.push(k + ' vazia: texto quebrado'); }
    op = guardada; if (antes) localStorage.setItem(CHAVE, antes); abrirDados(); aba = 'viagem'; desenhar(); pos = 4; andar(); await espera(1500); const c = cena.conta(); if (c.blocos !== c.aBordo) erros.push(`navio: ${c.aBordo} de ${c.blocos} contêineres a bordo`); if (c.misturado || !c.grupos) erros.push('navio: pilhas de custo misturadas'); erros.push(...await estudo.teste(espera)); estudo.quieto(false); ler_endereco(); desenhar(); return erros;
  };
})();
