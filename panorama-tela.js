// Tela Notícias: Brasil e Mundo, cada um com hoje, o ano em linha do tempo, números e estudo. Conteúdo em panorama.js.
window.TelaPanorama = function (K) {
  'use strict';
  const { $, $$, ico, esc, f, tela, data, dia, hora, D, salvaD, fetchBC, falar } = K, P = window.Panorama;
  const LADO = { brasil: 'br', mundo: 'mundo' }, PARTE = { hoje: 'Hoje', ano: 'O ano', numeros: 'Números', estudo: 'Estudo' }, MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  let lado = 'brasil', parte = 'hoje', assunto = '', mes = '', indo = '';
  const E = () => P[LADO[lado]], nMes = m => `${MESL[+m.slice(5, 7) - 1]} de ${m.slice(0, 4)}`, quando = d => (d.length > 7 ? `${+d.slice(8)} de ${MESL[+d.slice(5, 7) - 1]}` : `Em ${MESL[+d.slice(5, 7) - 1]}`);
  // fonte à vista, com link direto
  const fontes = l => `<div class="fo">${l.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>`;
  const EC = window.Economia; let materia = '';
  // Entender: do zero, no próprio cartão. Termina no assunto fixo do Estudo
  const entender = h => `<details class="ent"><summary>Entender${ico('baixo')}</summary><h5>Como funciona</h5><p>${esc(h.como)}</p><h5>O que veio antes</h5><p>${esc(h.ctx)}</p><h5>Quem sente</h5><p>${esc(h.imp)}</p><h5>Para usar com o comprador</h5>${ingles(h.en)}<div class="filtros">${h.g.filter(k => EC.itens[k]).map(k => `<button class="pil" data-ir="noticias/${lado}/estudo/${k}">Estudar ${esc(EC.itens[k].t)}</button>`).join('')}</div></details>`;
  const ingles = ([en, pt]) => `<div class="fr"><p class="en" lang="en">${esc(en)}</p><p class="fraca">${esc(pt)}</p>${falar(en)}</div>`;

  /* ---------- hoje ---------- */
  function hoje() {
    const e = E(), velha = Math.round((new Date(dia()) - new Date(e.d)) / 864e5);
    return `<section class="destaque"><p class="meta0">${velha > 0 ? `Edição de ${data(e.d)}` : `Hoje, ${quando(e.d)}`}</p><h3>${esc(e.topo[0])}</h3><p>${esc(e.topo[1])}</p>${fontes(e.topo[2])}</section>
      <h3 class="tit">O que aconteceu</h3>${e.houve.map(h => `<article class="cartao"><p class="meta0">${P.assuntos[h.a] || ''}</p><h4>${esc(h.t)}</h4><p>${esc(h.q)}</p><p class="ti"><b>Para o teu trabalho</b>${esc(h.p)}</p>${h.como ? entender(h) : ingles(h.en)}${fontes(h.f)}</article>`).join('')}
      <div id="pnots"></div>
      <h3 class="tit">O que vem pela frente</h3>${e.vem.filter(v => v[0] >= dia()).map(([d, t, p]) => `<div class="vem"><time datetime="${d}"><b class="num">${+d.slice(8)}</b>${MES[+d.slice(5, 7) - 1]}</time><div><h4>${esc(t)}</h4><p>${esc(p)}</p></div></div>`).join('')}`;
  }
  function manchetes() { const c = $('#pnots'); if (!c) return; const l = (D().nots || []).filter(n => (n.l || 'br') === LADO[lado]).slice(0, 6); c.innerHTML = l.length ? `<h3 class="tit">Últimas manchetes</h3>${l.map(n => `<a class="pr nt" href="${esc(n.u)}" target="_blank" rel="noopener"><span><b>${esc(n.t)}</b><small>${esc(n.f)}, ${hora(n.q)}</small></span></a>`).join('')}` : ''; }

  /* ---------- o ano: um número que conta a história, e os fatos presos nele ---------- */
  const doLado = () => P.linha.filter(x => x.l === LADO[lado]), filtrada = () => doLado().filter(x => (!assunto || x.a === assunto) && (!mes || x.d.slice(0, 7) === mes));
  function grafico() {
    const g = E().graf, W = 340, H = 168, x0 = 14, x1 = W - 14, y0 = 40, y1 = H - 30, mn = Math.min(...g.v), mx = Math.max(...g.v), X = i => x0 + (x1 - x0) * i / (g.v.length - 1), Y = v => y1 - (v - mn) / (mx - mn) * (y1 - y0), cheio = new Set(doLado().filter(x => !assunto || x.a === assunto).map(x => x.d.slice(0, 7)));
    const i = mes ? g.m.indexOf(mes) : g.v.length - 1, val = g.un + f(g.v[i], g.cd), d = g.v.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(v).toFixed(1)}`), px = Math.min(W - 40, Math.max(40, X(i)));
    return `<figure class="fio"><figcaption>${esc(g.n)}<b class="num">${val}</b><small>${i === g.v.length - 1 ? esc(g.ult) : nMes(g.m[i])}</small></figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(g.n)}. Toca num mês para ver os fatos dele"><path class="area" d="${d.join('')}L${X(g.v.length - 1)} ${y1}L${x0} ${y1}Z"/><path class="risco" d="${d.slice(0, -1).join('')}"/><path class="risco parcial" d="M${d[d.length - 2].slice(1)}${d[d.length - 1]}"/><line class="guia" x1="${X(i)}" x2="${X(i)}" y1="${Y(g.v[i])}" y2="${y1}"/>${g.v.map((v, k) => (cheio.has(g.m[k]) || k === i ? `<circle class="pt ${k === i ? 'on' : ''}" cx="${X(k)}" cy="${Y(v)}" r="${k === i ? 7 : 4.5}"/>` : '')).join('')}<text class="vl" x="${px}" y="${Y(g.v[i]) - 14}" text-anchor="middle">${val}</text>
      ${g.m.map((m, k) => (k % 3 === 0 || k === i ? '' : '') + (k % 3 === 0 ? `<text x="${X(k)}" y="${H - 8}" text-anchor="${k ? k === g.m.length - 1 ? 'end' : 'middle' : 'start'}">${MES[+m.slice(5) - 1]}</text>` : '')).join('')}</svg>
      <input type="range" class="dedo" min="0" max="${g.v.length - 1}" value="${i}" data-panmes aria-label="Mês" aria-valuetext="${nMes(g.m[i])}, ${val}">${fontes([g.f])}</figure>`;
  }
  function lista() {
    const l = filtrada(), por = new Map(); l.forEach(x => { const m = x.d.slice(0, 7); por.set(m, [...(por.get(m) || []), x]); });
    return `${mes ? `<div class="limpa"><b>${nMes(mes)}</b><button class="pil" data-e="pantudo">Ver o ano todo</button></div>` : ''}${l.length ? [...por].map(([m, xs]) => `<section class="mes"><h3>${nMes(m)[0].toUpperCase() + nMes(m).slice(1)}</h3><ol class="ltempo">${xs.map(x => `<li class="a-${x.a}"><p class="meta0">${quando(x.d)}<span>${P.assuntos[x.a]}</span></p><h4>${esc(x.t)}</h4><p>${esc(x.p)}</p>${fontes(x.f)}</li>`).join('')}</ol></section>`).join('') : `<p class="fraca" style="padding:16px 0">Nenhum fato guardado neste mês${assunto ? ` sobre ${P.assuntos[assunto].toLowerCase()}` : ''}.</p>`}`;
  }
  const filtros = () => { const tem = [...new Set(doLado().map(x => x.a))]; return `<div class="filtros corre" role="group" aria-label="Assunto">${[['', 'Tudo'], ...Object.entries(P.assuntos).filter(([k]) => tem.includes(k))].map(([k, n]) => `<button class="pil" data-e="panassunto:${k}" aria-pressed="${assunto === k}">${n}</button>`).join('')}</div>`; };
  const ano = () => `<div id="pgraf">${grafico()}</div><div id="pfil">${filtros()}</div><div id="plin" aria-live="polite">${lista()}</div>`;
  function repinta() { $('#pgraf').innerHTML = grafico(); const y = $('#pfil .corre')?.scrollLeft || 0; $('#pfil').innerHTML = filtros(); $('#pfil .corre').scrollLeft = y; $('#plin').innerHTML = lista(); }
  // arrastar no gráfico troca o mês sem trocar o gráfico inteiro: o dedo não pode perder o controle deslizante
  function arrasta(i) { const g = E().graf, k = +i.value; mes = g.m[k]; const novo = document.createElement('div'); novo.innerHTML = grafico(); $('#pgraf svg').replaceWith($('svg', novo)); $('#pgraf figcaption').replaceWith($('figcaption', novo)); i.setAttribute('aria-valuetext', $('.dedo', novo).getAttribute('aria-valuetext')); $('#plin').innerHTML = lista(); }

  /* ---------- números ---------- */
  const SETA = { sobe: 'M12 19V6M6 12l6-6 6 6', desce: 'M12 5v13M6 12l6 6 6-6', igual: 'M5 12h14' }, DIZ = { sobe: 'Subiu', desce: 'Caiu', igual: 'Quase igual' };
  const numeros = () => { const V = D().pan || {}; return `<div class="placar">${E().num.map(n => { const v = V[n.k], novo = v && v.t !== n.v; return `<article class="cartao" data-num="${n.k}"><h4>${esc(n.n)}</h4><p class="num valor">${esc(novo ? v.t : n.v)}</p><p class="meta0"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${SETA[n.s]}"/></svg>${novo ? `Banco Central, ${esc(v.d)}` : `<em class="oculto">${DIZ[n.s]}.</em>${esc(n.per[0].toUpperCase() + n.per.slice(1))}. ${esc(n.ant[0].toUpperCase() + n.ant.slice(1))}`}</p><p>${esc(n.l)}</p>${fontes([n.f])}</article>`; }).join('')}</div>`; };

  /* ---------- estudo ---------- */
  // escolher o assunto: lista por grupo de um lado, a explicação do outro. No celular, um de cada vez
  const ficha = k => { const i = EC.itens[k]; return `<article class="mat"><button class="volta" data-ir="noticias/${lado}/estudo" aria-label="Voltar aos assuntos">${ico('volta')}</button><h3>${esc(i.t)}</h3><p class="lide">${esc(i.s)}</p><h4>Como funciona</h4><p>${esc(i.x)}</p><p class="ti"><b>Na exportação</b>${esc(i.p)}</p><h4>Dúvidas de quem começa</h4>${i.q.map(([q, r]) => `<details class="dob"><summary><span><b>${esc(q)}</b></span>${ico('baixo')}</summary><p class="rsp">${esc(r)}</p></details>`).join('')}${fontes(i.f)}<h4>Estudar depois</h4><div class="filtros">${i.v.map(v => `<button class="pil" data-ir="noticias/${lado}/estudo/${v}">${esc(EC.itens[v].t)}</button>`).join('')}</div></article>`; };
  const estudo = () => `<nav class="assuntos" aria-label="Assuntos"><button data-ir="noticias/${lado}/estudo/dia" aria-current="${materia === 'dia' || !materia}">Lição de hoje</button>${Object.entries(EC.grupos).map(([g, n]) => `<h3>${n}</h3>${Object.entries(EC.itens).filter(x => x[1].g === g).map(([k, i]) => `<button data-ir="noticias/${lado}/estudo/${k}" aria-current="${k === materia}">${esc(i.t)}</button>`).join('')}`).join('')}</nav><div class="aula-e">${EC.itens[materia] ? ficha(materia) : `<button class="volta" data-ir="noticias/${lado}/estudo" aria-label="Voltar aos assuntos">${ico('volta')}</button>${doDia()}`}</div>`;
  function doDia() {
    const e = E(), t = e.tema, c = e.conceito, mx = t.barras && t.barras[0][1];
    return `<section class="cartao"><p class="meta0">Tema do dia</p><h3>${esc(t.t)}</h3>${t.x.map(p => `<p>${esc(p)}</p>`).join('')}${t.tab ? K.tabela(t.tab) : ''}${t.barras ? `<div class="barras">${t.barras.map(([n, v, s]) => `<div><span>${esc(n)}</span><i style="width:${v / mx * 100}%"></i><b class="num">${esc(s)}</b></div>`).join('')}</div>` : ''}${fontes(t.f)}</section>
      <section class="cartao"><p class="meta0">Conceito do dia</p><h3>${esc(c.t)}</h3><p>${esc(c.x)}</p><p class="ti"><b>No comércio exterior</b>${esc(c.l)}</p>${ingles(c.en)}${c.ir ? `<button class="pil" data-ir="${c.ir[0]}">${esc(c.ir[1])}</button>` : ''}${fontes(c.f)}</section>
      <h3 class="tit">Responde antes de abrir</h3>${e.teste.map(([q, r]) => `<details class="dob"><summary><span><b>${esc(q)}</b></span>${ico('baixo')}</summary><p class="rsp">${esc(r)}</p></details>`).join('')}`;
  }

  // aberto pelo arquivo, no computador: a edição do dia vem do site, porque a pasta não se atualiza sozinha
  async function doSite() {
    const s = window.CaisLocal?.site; if (!s || location.protocol !== 'file:' || K.mudo()) return 0; let mudou = 0;
    await Promise.all(Object.values(LADO).map(async l => { try { const t = await (await fetch(`${s}edicoes/${l}.js`, { cache: 'no-cache' })).text(), e = JSON.parse(t.slice(t.indexOf('{', t.indexOf(').' + l)), t.lastIndexOf('}') + 1)); if (e.d > P[l].d) { P.usa(l, e); mudou = 1; } } catch { /* sem internet fica a edição da pasta */ } })); return mudou;
  }
  const pronto = doSite().then(m => { if (m && $('.pan')) abrir([lado, parte, materia].filter(Boolean).join('/')); });

  const CORPO = { hoje, ano, numeros, estudo };
  function abrir(arg) {
    const [a, b, c] = (arg || '').split('/'), novo = LADO[a] ? a : 'brasil'; if (novo !== lado) { assunto = ''; mes = ''; } lado = novo; parte = PARTE[b] ? b : 'hoje'; materia = parte === 'estudo' && (EC.itens[c] || c === 'dia') ? c : '';
    tela(`<div class="pg pan"><header><h2>Notícias</h2></header><div class="seg abas dupla" role="group" aria-label="Lugar">${Object.keys(LADO).map(k => `<button data-ir="noticias/${k}/${parte}" aria-pressed="${k === lado}">${P[LADO[k]].nome}</button>`).join('')}</div><div class="partes" role="group" aria-label="Partes">${Object.entries(PARTE).map(([k, n]) => `<button data-ir="noticias/${lado}/${k}" aria-pressed="${k === parte}">${n}</button>`).join('')}</div><div class="corpo p-${parte}${materia ? ' aberta' : ''}">${CORPO[parte]()}</div></div>`);
    if (parte === 'hoje') { manchetes(); K.buscaNots().then(manchetes).catch(() => {}); } if (parte === 'numeros') vivos();
  }
  // os números que o Banco Central deixa ler se atualizam sozinhos, uma vez por dia
  async function vivos() {
    if (K.mudo() || indo || lado !== 'brasil' || D().panDia === dia()) return; indo = 1;
    const r = await Promise.allSettled(Object.entries(P.vivo).map(async ([k, [s, m]]) => { const o = await fetchBC(s); return [k, { t: m(o.v), d: o.d }]; })), ok = r.filter(x => x.status === 'fulfilled').map(x => x.value); indo = '';
    if (!ok.length) return; salvaD(d => { d.pan = { ...d.pan, ...Object.fromEntries(ok) }; if (ok.length === r.length) d.panDia = dia(); }); if (parte === 'numeros' && $('.p-numeros')) $('.p-numeros').innerHTML = numeros();
  }
  const A = { pantudo() { mes = ''; repinta(); }, panassunto(k) { assunto = k; repinta(); } };
  document.addEventListener('input', e => { if ('panmes' in e.target.dataset) arrasta(e.target); });
  const rotas = () => ['noticias', ...Object.keys(LADO).flatMap(l => Object.keys(PARTE).map(p => `noticias/${l}/${p}`)), ...Object.keys(EC.itens).map(k => `noticias/brasil/estudo/${k}`), 'noticias/mundo/estudo/dia'];
  function teste(ve) {
    for (const l in LADO) { abrir(l + '/ano'); const i = $('.dedo'), n = $$('.ltempo li').length; ve('linha do tempo cheia: ' + l, n > 12); i.value = 3; arrasta(i); ve('arrastar filtra o mês: ' + l, $$('.ltempo li').length < n && $('.dedo') === i); A.pantudo(); ve('volta ao ano todo: ' + l, $$('.ltempo li').length === n); A.panassunto('juros'); ve('filtra por assunto: ' + l, $$('.ltempo li').length > 0 && $$('.ltempo li').every(x => x.className === 'a-juros')); assunto = ''; abrir(l + '/hoje'); ve('toda notícia tem Entender: ' + l, $$('.p-hoje .ent').length === E().houve.length); ve('toda notícia tem fonte à vista: ' + l, $$('.cartao, .destaque').every(c => c.querySelector('.fo a')?.getClientRects().length)); }
  }
  return { abrir, A, rotas, teste, manchetes, pronto };
};
