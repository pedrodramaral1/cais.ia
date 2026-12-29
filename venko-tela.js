// Telas da etapa Venko. À esquerda, a lista com a hora de cada país; à direita, o assunto aberto. Conteúdo em venko.js, números em dados/venko.js.
window.TelaVenko = function (K) {
  'use strict';
  const { $, $$, f, ico, esc, tela, item, tabela, data, dia, opcoes, dolar, D } = K, V = window.Venko, M = window.VenkoMais, R = window.Rotas, N = window.NCM, TEM = 'speechSynthesis' in window;
  const PARTES = { trabalho: 'O trabalho', produtos: 'Produtos', venda: 'A venda', rotas: 'Rotas do navio', mesa: 'Treinar na mesa' }, ABAS = { cultura: 'Cultura', pessoa: 'Pessoa', mercado: 'Mercado', venda: 'Venda', lembrar: 'Lembrar' }, NIVEL = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' }, CU = window.VenkoCultura, SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  for (const k in M) V.paises[k].folga = M[k].folga;
  const vendas = () => D().vk || window.VenkoVendas, meses = () => { const a = vendas().ate; return `janeiro a ${['', 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][+a.slice(5)]} de ${a.slice(0, 4)}`; };
  const vendeu = (cap, cx) => (vendas().l[cap] || []).find(x => x[0] === cx), dol = m => (m >= 1000 ? `US$ ${f(m / 1000, 1)} bilhões` : `US$ ${f(m, m < 10 ? 1 : 0)} milhões`), ton = t => (t >= 1000 ? `${f(t / 1000, 1)} milhões de toneladas` : `${f(t, 0)} mil toneladas`);
  const link = ([n, u]) => `<div class="ft"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a><small>${esc(window.Selo(u))}</small></div>`, fontes = l => `<section class="fts"><h3>Fontes</h3>${[...new Map(l.map(x => [x[1], x])).values()].map(link).join('')}</section>`;
  const falar = (t, l = 'en-US') => (TEM ? `<button class="pil" data-e="fala" data-l="${l}" data-fala="${esc(t)}">${ico('som')}Ouvir</button>` : ''), linhas = l => `<dl class="modo">${l.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
  const pronto = l => `<ul class="ponto">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  let id = 'trabalho', aba = 'cultura', nivel = 'facil', ordem = '', listaY = 0, prodPais = '', conta = null, relogioT = 0;

  /* ---------- a lista, com o relógio de cada país ---------- */
  // quem está aberto vem primeiro, do horário mais perto do seu ao mais longe; depois os fechados, por quem abre antes
  const fila = () => { const l = Object.keys(V.paises).map(k => [k, V.relogio(V.paises[k])]); return [l.filter(x => x[1].aberto).sort((a, b) => Math.abs(a[1].dif) - Math.abs(b[1].dif)), l.filter(x => !x[1].aberto).sort((a, b) => a[1].falta - b[1].falta)]; };
  const quando = r => (r.aberto ? 'aberto' : r.falta < 60 ? `abre em ${r.falta}\u00a0min` : r.falta < 1440 ? `abre em ${Math.round(r.falta / 60)}\u00a0h` : `abre ${r.abre}`);
  const paisesHtml = () => fila().map((l, i) => (l.length ? `<h3>${i ? 'Fechados agora' : 'Abertos agora'}</h3>${l.map(([k]) => `<button class="vki" data-ir="venko/${k}" ${k === id ? 'aria-current="page"' : ''}><b>${V.paises[k].n}</b><span data-rel="${k}"></span></button>`).join('')}` : '')).join('');
  const lista = () => `<nav class="vkl" aria-label="Partes da etapa Venko"><h2>Venko</h2><div id="vkp">${paisesHtml()}</div><h3>Trabalho e vendas</h3>${Object.entries(PARTES).map(([k, n]) => `<button class="vki" data-ir="venko/${k}" ${k === id ? 'aria-current="page"' : ''}><b>${n}</b></button>`).join('')}</nav>`;
  const chave = () => fila().map(l => l.map(x => x[0]).join()).join('|');
  function bate() {
    const c = chave(), cx = $('#vkp'); if (cx && c !== ordem) { const foco = cx.contains(document.activeElement) && document.activeElement.dataset.ir; ordem = c; cx.innerHTML = paisesHtml(); if (foco) $(`#vkp [data-ir="${foco}"]`).focus({ preventScroll: true }); }
    $$('[data-rel]').forEach(e => { const r = V.relogio(V.paises[e.dataset.rel]); e.className = r.aberto ? 'aberto' : ''; e.innerHTML = `<em>${quando(r)}</em><i class="num">${r.hora}</i>`; });
    const p = V.paises[id]; if (p && $('#agora')) { const r = V.relogio(p); $('#agora').innerHTML = `<b class="num">${r.hora}</b><span>${SEM[r.dia]} em ${esc(p.cid)}<small>${r.aberto ? 'Aberto agora' : r.folga ? 'Feriado hoje' : `Fechado agora, ${quando(r)}`}. No seu relógio, ligue entre ${r.de} e ${r.ate}${p.sexta ? '. Na sexta, fecha ao meio-dia de lá' : ''}.</small></span>`; $('#agora').className = 'agora' + (r.aberto ? ' aberto' : ''); }
  }

  /* ---------- cena: o que ele diz, o que quer dizer, o que você responde ---------- */
  const cena = (k, sorteio) => { const p = V.paises[k], c = p.cena; return `<section class="bloco cena"><p class="fraca">${sorteio ? `Comprador: ${esc(p.n)}` : 'O comprador diz'}</p><p class="en" lang="en">${esc(c[0])}</p><div class="acoes">${falar(c[0])}</div><p><b>O que você responde?</b></p>${K.mistura(c[2].map((o, i) => [o, i])).map(([o, i]) => `<button class="opc" lang="en" data-e="vkcena:${k}:${i}">${esc(o)}</button>`).join('')}<div class="volta-r"></div></section>`; };
  function responde(k, i, b) { const c = V.paises[k].cena; if (+i === c[3]) b.classList.add('boa'); opcoes(b, c[3], c[4]); $('.volta-r', b.closest('.bloco')).insertAdjacentHTML('beforeend', `<p class="serve"><b>O que ele quis dizer</b>${esc(c[1])}</p><div class="acoes">${falar(c[2][c[3]])}${id === 'mesa' ? '<button class="pil cheia" data-e="vkoutra">Outro comprador</button>' : ''}</div>`); }

  /* ---------- país ---------- */
  // sem data na tela; só avisa quando a regra ficou velha a ponto de poder ter mudado
  const velha = () => ((new Date(dia()) - new Date(V.em)) / 864e5 > 30 ? '<p class="fraca">Esta regra pode ter mudado. Confira antes de cotar.</p>' : '');
  function compra(k) {
    const p = V.paises[k], c0 = p.compras.find(x => x[0] === prodPais) || p.compras[0], n = M[k].regra[c0[0]], c = n ? [c0[0], c0[1], ...n] : c0, v = vendeu(c[0], p.cx);
    return `<div class="filtros" role="group" aria-label="Produto">${p.compras.map(x => `<button class="pil" data-e="vkprod:${k}:${x[0]}" aria-pressed="${x === c0}">${esc(V.CAP[x[0]])}</button>`).join('')}</div>
      <p>${v ? `O Brasil vendeu <b>${dol(v[1])}</b>, ${ton(v[2])}, de ${meses()}.` : `Quase nada vendido de ${meses()}.`}</p><p class="serve"><b>Pergunte primeiro</b>${esc(c[1])}</p>${c[2] ? `<div class="cuida"><p><b>Regra para entrar</b>${esc(c[2])}</p>${velha()}</div><div class="fts um">${link(c[3])}</div>` : '<p class="fraca">Não pesquisei regra de entrada deste produto. Pergunte ao importador o que ele precisa receber.</p>'}`;
  }
  // cinco partes por país; a parte aberta continua a mesma quando troca de país, para comparar um com o outro
  const perguntas = k => { const l = nivel === 'medio' ? M[k].lembrar : CU[k][nivel]; return `<div class="partes niveis" role="group" aria-label="Nível">${Object.entries(NIVEL).map(([n, t]) => `<button data-e="vknivel:${k}:${n}" aria-pressed="${n === nivel}">${t}</button>`).join('')}</div>${l.map(([q, a]) => `<details class="lemb"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}`; };
  const CADA = {
    cultura: (k, p, m) => `<p>${esc(m.logica)}</p><div class="ideias">${CU[k].ideias.map(([t, q, n]) => `<article class="cartao"><h3>${esc(t)}</h3><p>${esc(q)}</p><p class="ti"><b>Na negociação</b>${esc(n)}</p></article>`).join('')}</div>${fontes(CU[k].f)}<p class="fraca nota">Costume é tendência do lugar, não regra sobre cada pessoa.</p>`,
    mercado(k, p, m) {
      const l = p.compras.map(c => [c[0], vendeu(c[0], p.cx)]).filter(x => x[1]).sort((a, b) => b[1][1] - a[1][1]), mx = l[0]?.[1][1];
      return `${linhas(m.mercado)}<h3>O que compra do Brasil</h3>${l.map(([c, v]) => `<div class="comp"><span>${esc(V.CAP[c])}</span><div><i style="width:${Math.max(1, v[1] / mx * 100)}%"></i></div><span class="val">${dol(v[1])}</span></div>`).join('')}<p class="fraca nota">Exportação do Brasil, ${meses()}.</p><h3>Antes de marcar uma ligação</h3>${linhas(m.fatos)}${fontes([...m.fm, ...(p.compras[0][3] && !m.fm.length ? [p.compras[0][3]] : []), ...m.fv.filter(x => /feriado|ramad|festas/i.test(x[0])), COMEX])}`;
    },
    pessoa(k, p, m) {
      const g = 'en-US';
      return `<h3>Como se negocia</h3>${linhas(p.jeito)}<h3>Como cumprimentar</h3><p class="en">${esc(m.oi[0])}</p><p>${esc(m.oi[1])}</p>
        <h3>A primeira mensagem</h3><p class="en msg" lang="${g}">${esc(m.msg[0])}</p><div class="acoes">${falar(m.msg[0], g)}</div><p class="fraca nota">${esc(m.msg[1])}</p>
        <h3>O que você ouve e o que responder</h3><ul class="falas">${m.conversa.map(([a, b, c]) => `<li><p class="en" lang="${g}">${esc(a)}</p><p>${esc(b)}</p><p class="serve"><b>Você responde</b><span lang="${g}">${esc(c)}</span></p><div class="acoes">${falar(c.replace(/\s*\([^)]*\)/g, ''), g)}</div></li>`).join('')}</ul>
        <div class="erro"><b>${ico('x')}O erro que custa caro</b><p>${esc(p.erro)}</p></div><h3>O que evitar</h3>${pronto(m.nunca)}${fontes([...p.f.filter(x => !/paga|pagamento/i.test(x[0])), ...m.fc])}<p class="fraca nota">Costume é tendência do lugar, não regra sobre cada pessoa. As falas são exemplos.</p>`;
    },
    venda: (k, p, m) => `<h3>Regra de cada produto</h3><div id="compra">${compra(k)}</div><h3>O que perguntar</h3>${pronto(m.perguntas)}<h3>Da regra ao embarque</h3><ol class="vend">${m.passos.map(([a, b]) => `<li><b>${esc(a)}</b><p>${esc(b)}</p></li>`).join('')}</ol>
        <h3>Como você recebe</h3><p>${esc(m.paga || p.paga)}</p><div class="erro"><b>${ico('x')}${esc(m.risco[0])}</b><p>${esc(m.risco[1])}</p></div><h3>O que ainda não está confirmado</h3>${pronto(m.duvida)}${fontes([...p.f.filter(x => /paga/i.test(x[0])), ...m.fv, ...(k === 'eua' ? [window.Novidades.itens.eua.f] : [])])}`,
    lembrar: (k, p, m) => `<p class="frase">Responda em voz alta. Só depois toque para conferir.</p><div id="pergs">${perguntas(k)}</div><h3>Na mesa</h3>${cena(k)}`,
  };
  const COMEX = ['Exportação por país, Comex Stat', 'https://comexstat.mdic.gov.br/pt/geral'], MEDIDA = `<p class="fraca nota">Distância medida neste mapa, de porto a porto, com erro de até 3%. Dias a ${R.NOS} nós, sem contar paradas: com escala e troca de navio, leva mais.</p>`;
  function pais(k) {
    const p = V.paises[k], m = M[k]; if (!p.compras.some(x => x[0] === prodPais)) prodPais = p.compras[0][0]; const pausa = p.pausa && dia() <= p.pausa[0] ? p.pausa : null;
    const r = R.paises[k]; return `<div class="vktopo"><div id="rota"></div><div class="vkpais"><div id="agora"></div><p class="regra">${esc(p.regra)}</p><p class="lado"><b>Para que lado o navio vai</b>${esc(CU[k].lado)}</p><div><details class="lemb"><summary>${esc(r.q)}</summary>${r.a.map(x => `<p>${esc(x)}</p>`).join('')}</details>${r.f ? link(r.f) : ''}</div></div></div>${pausa ? `<p class="pausa">${esc(pausa[1])}</p>` : ''}<div class="seg abas" role="group" aria-label="Partes de ${esc(p.n)}">${Object.entries(ABAS).map(([a, n]) => `<button data-e="vkaba:${k}:${a}" aria-pressed="${a === aba}">${n}</button>`).join('')}</div><div class="aba">${CADA[aba](k, p, m)}</div>`;
  }

  /* ---------- rotas: todos os pontos no mundo e a distância de cada país ---------- */
  const rotasTela = () => { const l = Object.keys(V.paises).map(k => [k, R.milhas(R.paises[k].r[0][2]), R.paises[k].r[0][1]]).sort((a, b) => a[1] - b[1]), mx = l.at(-1)[1]; return `<p class="frase">Toque em um ponto para saber o que ele muda no negócio.</p><div id="rota"></div><h3>${esc(R.todas.q)}</h3>${R.todas.a.map(x => `<p>${esc(x)}</p>`).join('')}<h3>De Rio Grande até lá</h3>${l.map(([k, m, porto]) => `<div class="comp"><span><button data-ir="venko/${k}">${esc(V.paises[k].n)}</button><small>${esc(porto)}</small></span><div><i style="width:${m / mx * 100}%"></i></div><span class="val">${Math.round(R.dias(m))} dias</span></div>`).join('')}${MEDIDA}`; };

  /* ---------- produtos ---------- */
  function produto(k) {
    const p = V.produtos[k], cp = p.cap.map(c => [c, (vendas().l[c] || []).slice(0, 4)]);
    return `<div class="filtros" role="group" aria-label="Produto">${Object.entries(V.produtos).map(([q, x]) => `<button class="pil" data-ir="venko/produtos/${q}" aria-pressed="${q === k}">${esc(x.n)}</button>`).join('')}</div>
      <h3>Como nasce o preço</h3><p>${esc(p.preco)}</p>${p.conta ? `<p class="fraca">${esc(p.conta)}</p>` : ''}<h3>O que perguntar antes de cotar</h3>${pronto(p.pede)}<p class="en" lang="en">${esc(p.en)}</p><div class="acoes">${falar(p.en)}</div>
      <div class="erro"><b>${ico('x')}Cuidado</b><p>${esc(p.cuida)}</p></div><h3>Papéis, além da fatura e do conhecimento de embarque</h3><p>${esc(p.doc)}</p>
      <h3>NCM</h3><div id="vkncm">${p.ncm.map(c => `<button class="ncm" data-ir="hoje/${c}"><b class="num">${N.ponto(c)}</b><span data-nome="${c}">Ver o código</span></button>`).join('')}</div>
      ${cp.some(x => x[1].length) ? `<h3>Quem mais comprou</h3>${cp.map(([c, l]) => { const mx = l[0][1]; return `${cp.length > 1 ? `<p class="fraca capn">${V.CAP[c]}</p>` : ''}${l.map(x => { const q = Object.keys(V.paises).find(y => V.paises[y].cx === x[0]); return `<div class="comp"><span>${q ? `<button data-ir="venko/${q}">${esc(x[0])}</button>` : esc(x[0])}</span><div><i style="width:${Math.max(1, x[1] / mx * 100)}%"></i></div><span class="val">${dol(x[1])}</span></div>`; }).join('')}`; }).join('')}<p class="fraca nota">Exportação do Brasil, ${meses()}, pelo Comex Stat.</p>` : ''}
      <h3>Aulas</h3>${p.t.map(t => item(t)).join('')}${/acucar|lacteos/.test(k) ? fontes([V.trabalho.f.bolsa[k === 'acucar' ? 0 : 1]]) : ''}`;
  }

  /* ---------- a venda e a conta da tonelada ---------- */
  const CAMPOS = { compra: ['Compra, por tonelada', 'R$'], estrada: ['Caminhão até o porto', 'R$'], porto: ['Porto e papéis', 'R$'], dolar: ['Dólar', 'R$'], margem: ['Sua margem, por tonelada', 'US$'], mar: ['Frete do navio', 'US$'], ton: ['Toneladas', ''] };
  const contaR = () => { const c = V.tonelada(conta); if (!Object.values(c).every(Number.isFinite)) return '<p class="fraca">Preencha o dólar e a compra para ver a conta.</p>'; const d = x => 'US$ ' + f(x, 2); return `<dl class="modo"><dt>Custo no porto</dt><dd>${d(c.custo)}</dd><dt>Preço FOB</dt><dd><b>${d(c.fob)}</b></dd><dt>Preço CFR</dt><dd><b>${d(c.cfr)}</b></dd><dt>Você ganha</dt><dd>US$ ${f(c.ganho, 0)}</dd></dl><p class="serve"><b>Se o dólar cair 2% antes de receber</b>Somem US$ ${f(c.perde, 0)}${c.ganho > 0 ? `, ou ${f(c.parte, 0)}% do seu ganho. Com queda de ${f(c.zera, 1)}%, você trabalhou de graça` : ''}.</p>`; };
  const venda = () => `<p class="frase">Doze passos, do pedido ao próximo pedido. Diga a frase em voz alta.</p><ol class="vend">${V.venda.map(([t, q, en, pt, a]) => `<li><b>${esc(t)}</b><p>${esc(q)}</p><p class="en" lang="en">${esc(en)}</p><p class="fraca">${esc(pt)}</p><div class="acoes">${falar(en)}<button class="pil" data-ir="t/${a}">Aula</button></div></li>`).join('')}</ol>
      <h3>A conta de uma tonelada</h3><p>Mude os números e veja o quanto a margem é fina.</p><div class="campos">${Object.entries(CAMPOS).map(([k, [n, a]]) => `<label class="campo"><span>${n}</span><div>${a ? `<em>${a}</em>` : ''}<input data-escreve="vk:${k}" type="text" inputmode="decimal" value="${f(conta[k], k === 'dolar' ? 2 : 0)}" autocomplete="off"></div></label>`).join('')}</div><div id="tonr" aria-live="polite">${contaR()}</div><p class="fraca nota">Números de exemplo, menos o dólar. Falta o custo do dinheiro parado entre pagar e receber.</p>
      <h3>Sinais de golpe</h3>${pronto(V.trabalho.golpe)}${fontes(V.trabalho.f.golpe)}`;

  /* ---------- o trabalho ---------- */
  const trabalho = () => { const t = V.trabalho; return `<p class="frase">${esc(t.frase)}</p><h3>A empresa, pelo site dela</h3>${linhas(t.empresa)}<h3>O curso, na ordem da venda</h3><p>Uma parte por vez. Feche a tela e explique no caderno antes de passar para a próxima.</p><ol class="vend curso">${t.curso.map(([n, q, l]) => `<li><b>${esc(n)}</b><p>${esc(q)}</p>${l.map(x => item(x)).join('')}</li>`).join('')}</ol>
      <h3>Você está pronto quando consegue, sem olhar</h3>${pronto(t.pronto)}<h3>Quando a carga não passa pelo Brasil</h3><p>${esc(t.fora)}</p>${fontes([t.f.site, t.f.b2b, t.f.vaga])}<p class="fraca nota">Página de estudo, feita com o que é público. Não é da Venko nem fala por ela.</p>`; };
  const mesa = k => `<p class="frase">Um comprador por vez. Leia, responda em voz alta e só depois toque.</p><div id="mesa">${cena(k, true)}</div>`;
  let ultimo = ''; const sorteia = () => { const l = Object.keys(V.paises).filter(k => k !== ultimo); return (ultimo = l[Math.floor(Math.random() * l.length)]); };

  function abrir(arg) {
    clearInterval(relogioT); listaY = $('.vkl')?.scrollTop ?? listaY; const [a, b] = (arg || '').split('/'), raiz = !a; if (V.paises[a] && ABAS[b]) aba = b; ordem = chave(); id = PARTES[a] || V.paises[a] ? a : fila().flat()[0][0]; const p = V.paises[id], q = V.produtos[b] ? b : 'arroz';
    conta ||= { compra: 2300, estrada: 90, porto: 60, dolar: dolar() || 5.68, margem: 12, mar: 70, ton: 500 };
    tela(`<div class="pg vk ${raiz ? 'raiz' : ''}">${lista()}<article class="vkc"><header><div class="cz"><button class="volta" data-ir="venko" aria-label="Voltar para a lista">${ico('volta')}</button><h2>${id === 'produtos' ? esc(V.produtos[q].n) : p ? esc(p.n) : PARTES[id]}</h2></div></header>${p ? pais(id) : id === 'produtos' ? produto(q) : id === 'venda' ? venda() : id === 'mesa' ? mesa(sorteia()) : id === 'rotas' ? rotasTela() : trabalho()}</article></div>`);
    if ($('#rota')) R.mapa($('#rota'), p ? id : '', f, link); bate(); const nav = $('.vkl'), at = $('.vki[aria-current]'); if (!raiz) { nav.scrollTop = listaY; const n = nav.getBoundingClientRect(), i = at?.getBoundingClientRect(); if (i && (i.bottom > n.bottom - 8 || i.top < n.top)) nav.scrollTop += i.top - n.top - n.height / 2; } relogioT = setInterval(bate, 15000);
    if (id === 'produtos') N.carregar().then(() => $$('[data-nome]').forEach(e => { e.textContent = N.nome(e.dataset.nome); })).catch(() => {});
    return () => clearInterval(relogioT);
  }
  const A = {
    // troca a parte sem redesenhar o mapa; se a pessoa já desceu, volta ao começo da parte
    vkaba(k, a) { aba = a; history.replaceState(null, '', `#venko/${k}/${a}`); $$('.vkc .abas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === `vkaba:${k}:${a}`)); $('.vkc .aba').innerHTML = CADA[a](k, V.paises[k], M[k]); const t = $('#tela'), y = $('.vkc .aba').getBoundingClientRect().top - t.getBoundingClientRect().top - $('.vkc .abas').offsetHeight; if (y < 0) t.scrollTop += y; },
    vknivel(k, n) { nivel = n; $('#pergs').innerHTML = perguntas(k); $('#pergs [aria-pressed=true]').focus({ preventScroll: true }); },
    vkcena: responde, vkoutra() { $('#mesa').innerHTML = cena(sorteia(), true); $('#tela').scrollTop = 0; }, vkprod(k, c) { prodPais = c; $('#compra').innerHTML = compra(k); $('#compra [aria-pressed=true]').focus(); },
    fala(b) { if (!TEM) return; const v = speechSynthesis, u = new SpeechSynthesisUtterance(b.dataset.fala), l = b.dataset.l || 'en-US', z = v.getVoices(), m = z.find(x => x.lang.replace('_', '-') === l) || z.find(x => x.lang.slice(0, 2) === l.slice(0, 2)); u.lang = l; u.rate = K.RAPIDO; if (m) u.voice = m; v.cancel(); v.speak(u); },
  };
  function escreve(k, txt) { conta[k] = K.ler(txt); $('#tonr').innerHTML = contaR(); }
  const rotas = () => ['venko', ...Object.keys(PARTES).map(k => 'venko/' + k), ...Object.keys(V.produtos).map(k => 'venko/produtos/' + k), ...Object.keys(V.paises).flatMap(k => Object.keys(ABAS).map(a => `venko/${k}/${a}`))];
  function teste(ve) {
    const vis = () => $$('.fts a').length && $$('.fts a').every(a => !a.closest('details') && a.getClientRects().length), limpo = () => !/NaN|undefined|null/.test($('.vkc').innerText);
    for (const k in V.paises) {
      abrir(k + '/mercado'); ve('mercado: ' + k, vis() && limpo() && $$('.comp').length && /^\d\d:\d\d$/.test($('#agora .num').textContent));
      abrir(k + '/pessoa'); ve('pessoa: ' + k, vis() && limpo() && $$('.falas li').length >= 2);
      abrir(k + '/venda'); ve('venda: ' + k, vis() && limpo() && $$('.vend li').length >= 5);
      for (const x of V.paises[k].compras) { A.vkprod(k, x[0]); ve(`compra ${k} ${x[0]}`, limpo() && !!vendeu(x[0], V.paises[k].cx)); }
      abrir(k + '/cultura'); ve('cultura: ' + k, vis() && limpo() && $$('.ideias .cartao').length === 4); { const antes = $('#rota'); A.vkaba(k, 'pessoa'); ve('trocar de parte não refaz o mapa: ' + k, $('#rota') === antes && !!$('.falas')); } ve('abre no mapa: ' + k, !!$('#rota .quadro>svg') && $('#rota .modo-m button').dataset.m === 'mapa'); $('#rota [data-m="globo"]').click(); ve('globo: ' + k, !!$('#rota canvas') && $('#rota canvas').height > 100); $('#rota [data-m="mapa"]').click(); ve('rota: ' + k, limpo() && $('#rota .rota').getAttribute('d').length > 20); $$('#rota button[data-r]').forEach((_, i) => { $(`#rota button[data-r="${i}"]`).click(); ve(`rota ${k} ${i}`, $(`#rota button[data-r="${i}"]`).getAttribute('aria-pressed') === 'true' && +$('.medida .num').textContent.replace(/\D/g, '') > 3000); }); const pt = $('#rota button[data-p]'); if (pt) { pt.click(); ve('ponto explica: ' + k, !!$('.ponto-txt h3') && limpo()); }
      abrir(k + '/lembrar'); for (const n in NIVEL) { A.vknivel(k, n); ve(`lembrar ${n}: ${k}`, $$('#pergs .lemb').length === 4 && limpo()); } nivel = 'facil'; $(`.opc[data-e="vkcena:${k}:0"]`).click(); ve('resposta errada explica: ' + k, !!$('.cena .ruim') && !!$('.cena .boa') && !!$('.cena .serve'));
    }
    abrir('rotas'); for (const n in R.pontos) { $(`#rota button[data-p="${n}"]`).click(); ve('ponto: ' + n, $('.ponto-txt h3').textContent === R.pontos[n].n); }
    { const [x, y] = fila(); ve('abertos primeiro', $$('#vkp .vki').length === 12 && $$('#vkp .vki').every((e, i) => e.dataset.ir === 'venko/' + [...x, ...y][i][0])); } aba = 'cultura';
    abrir('mesa'); for (let i = 0; i < 5; i++) { const o = $('.cena .en').textContent; $('.opc').click(); $('[data-e="vkoutra"]').click(); ve('a mesa troca o comprador', $('.cena .en').textContent !== o); }
    abrir('venda'); escreve('margem', '0'); ve('margem zero', !/NaN|Infinity/.test($('#tonr').innerText)); escreve('dolar', ''); ve('campo vazio', !/NaN|Infinity/.test($('#tonr').innerText)); conta = null; clearInterval(relogioT);
  }
  return { abrir, A, escreve, rotas, teste };
};
