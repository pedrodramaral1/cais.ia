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
  const entender = h => `<details class="ent"><summary>Entender${ico('baixo')}</summary><h5>O que aconteceu</h5><p>${esc(h.q)}</p><h5>Como funciona</h5><p>${esc(h.como)}</p><h5>O que veio antes</h5><p>${esc(h.ctx)}</p><h5>Quem sente</h5><p>${esc(h.imp)}</p><h5>Para usar com o comprador</h5>${ingles(h.en)}<div class="filtros">${h.g.filter(k => EC.itens[k]).map(k => `<button class="pil" data-ir="noticias/${lado}/estudo/${k}">Estudar ${esc(EC.itens[k].t)}</button>`).join('')}</div></details>`;
  const ingles = ([en, pt]) => `<div class="fr"><p class="en" lang="en">${esc(en)}</p><p class="fraca">${esc(pt)}</p>${falar(en)}</div>`;

  /* ---------- hoje ---------- */
  function hoje() {
    const e = E(), velha = Math.round((new Date(dia()) - new Date(e.d)) / 864e5);
    return `<section class="destaque"><p class="meta0">${velha > 0 ? `Edição de ${data(e.d)}` : `Hoje, ${quando(e.d)}`}</p><h3>${esc(e.topo[0])}</h3><p>${esc(e.topo[1])}</p>${fontes(e.topo[2])}</section>
      <h3 class="tit">O que aconteceu</h3>${e.houve.map(h => `<article class="cartao"><p class="meta0">${P.assuntos[h.a] || ''}</p><h4>${esc(h.t)}</h4>${h.como ? '' : `<p>${esc(h.q)}</p>`}<p class="ti"><b>Para o seu trabalho</b>${esc(h.p)}</p>${h.como ? entender(h) : ingles(h.en)}${fontes(h.f)}</article>`).join('')}
      <div id="pnots"></div>
      <h3 class="tit">O que vem pela frente</h3>${e.vem.filter(v => v[0] >= dia()).map(([d, t, p]) => `<div class="vem"><time datetime="${d}"><b class="num">${+d.slice(8)}</b>${MES[+d.slice(5, 7) - 1]}</time><div><h4>${esc(t)}</h4><p>${esc(p)}</p></div></div>`).join('')}`;
  }
  function manchetes() { const c = $('#pnots'); if (!c) return; const l = (D().nots || []).filter(n => (n.l || 'br') === LADO[lado]).slice(0, 6); c.innerHTML = l.length ? `<h3 class="tit">Últimas manchetes</h3>${l.map(n => `<a class="pr nt" href="${esc(n.u)}" target="_blank" rel="noopener"><span><b>${esc(n.t)}</b><small>${esc(n.f)}, ${hora(n.q)}</small></span></a>`).join('')}` : ''; }

  /* ---------- o ano: um número que conta a história, e os fatos presos nele ---------- */
  const doLado = () => P.linha.filter(x => x.l === LADO[lado]), filtrada = () => doLado().filter(x => (!assunto || x.a === assunto) && (!mes || x.d.slice(0, 7) === mes));
  // a frase de cima diz a conclusão; no desenho só ficam escritos o mais alto, o mais baixo e o mês escolhido
  function grafico() {
    const g = E().graf, u = g.v.length - 1, W = 340, H = 212, x0 = 16, x1 = W - 16, y0 = 56, y1 = H - 52, mn = Math.min(...g.v), mx = Math.max(...g.v), X = i => x0 + (x1 - x0) * i / u, Y = v => y1 - (v - mn) / (mx - mn) * (y1 - y0), diz = v => g.un + f(v, g.cd);
    const i = mes ? g.m.indexOf(mes) : u, d = g.v.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(v).toFixed(1)}`), alto = g.v.indexOf(mx), baixo = g.v.indexOf(mn), dif = g.v[u] - g.v[0], quem = g.n.split(',')[0], pct = Math.abs(dif / g.v[0] * 100);
    const conclusao = pct < 1 ? `${quem} termina o ano perto de onde começou` : `${quem} ${dif > 0 ? 'subiu' : 'caiu'} ${f(pct, 0)}% em um ano`;
    const nota = (k, cima, on) => { const t = diz(g.v[k]), px = Math.min(W - 58, Math.max(58, X(k))), y = Y(g.v[k]); return `<text class="nota ${on ? 'on' : ''}" x="${px}" y="${cima ? y - 30 : y + 24}" text-anchor="middle">${t}</text><text x="${px}" y="${cima ? y - 14 : y + 39}" text-anchor="middle">${MES[+g.m[k].slice(5) - 1]}${on ? '' : cima ? ', o mais alto' : ', o mais baixo'}</text>`; };
    const perto = (a, b) => Math.abs(a - b) < 4, solto = i !== alto && i !== baixo, viz = [g.v[i - 1], g.v[i + 1]].filter(v => v !== undefined), sobe = Math.max(...viz) <= g.v[i] || (Math.min(...viz) < g.v[i] && Y(g.v[i]) > y1 - 40);
    return `<figure class="fio"><figcaption><strong>${esc(conclusao)}</strong><span>${mes ? nMes(g.m[i])[0].toUpperCase() + nMes(g.m[i]).slice(1) : 'Agora'}</span><b class="num">${diz(g.v[i])}</b>${i === u ? `<small>${esc(g.ult[0].toUpperCase() + g.ult.slice(1))}</small>` : ''}</figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(g.n)}. Mais alto: ${diz(mx)}, ${nMes(g.m[alto])}. Mais baixo: ${diz(mn)}, ${nMes(g.m[baixo])}"><path class="area" d="${d.join('')}L${X(u)} ${y1}L${x0} ${y1}Z"/><path class="risco" d="${d.slice(0, -1).join('')}"/><path class="risco parcial" d="M${d[u - 1].slice(1)}${d[u]}"/>${solto ? `<line class="guia" x1="${X(i)}" x2="${X(i)}" y1="${y0 - 8}" y2="${y1}"/>` : ''}${[...new Set([alto, baixo, i])].map(k => `<circle class="pt ${k === i ? 'on' : ''}" cx="${X(k)}" cy="${Y(g.v[k])}" r="${k === i ? 8 : 5}"/>`).join('')}${solto && sobe && perto(i, alto) ? '' : nota(alto, true)}${solto && !sobe && perto(i, baixo) ? '' : nota(baixo, false)}${solto ? nota(i, sobe, 1) : ''}</svg>
      <input type="range" class="dedo" min="0" max="${u}" value="${i}" data-panmes aria-label="Escolher o mês" aria-valuetext="${nMes(g.m[i])}, ${diz(g.v[i])}"><div class="pontas"><span>${nMes(g.m[0])}</span><span>${nMes(g.m[u])}</span></div>${fontes([g.f])}</figure>`;
  }
  function lista() {
    const l = filtrada(), por = new Map(); l.forEach(x => { const m = x.d.slice(0, 7); por.set(m, [...(por.get(m) || []), x]); });
    return `${mes ? `<div class="limpa"><button class="pil" data-e="pantudo">Ver o ano todo</button></div>` : ''}${l.length ? [...por].map(([m, xs]) => `<section class="mes"><h3>${nMes(m)[0].toUpperCase() + nMes(m).slice(1)}</h3><ol class="ltempo">${xs.map(x => `<li class="a-${x.a}"><p class="meta0">${quando(x.d)}<span>${P.assuntos[x.a]}</span></p><h4>${esc(x.t)}</h4><p>${esc(x.p)}</p>${fontes(x.f)}</li>`).join('')}</ol></section>`).join('') : `<p class="fraca" style="padding:16px 0">Nenhum fato guardado neste mês${assunto ? ` sobre ${P.assuntos[assunto].toLowerCase()}` : ''}.</p>`}`;
  }
  const filtros = () => { const tem = [...new Set(doLado().map(x => x.a))]; return `<div class="filtros corre" role="group" aria-label="Assunto">${[['', 'Tudo'], ...Object.entries(P.assuntos).filter(([k]) => tem.includes(k))].map(([k, n]) => `<button class="pil" data-e="panassunto:${k}" aria-pressed="${assunto === k}">${n}</button>`).join('')}</div>`; };
  const ano = () => `<div id="pgraf">${grafico()}</div><div id="pfil">${filtros()}</div><div id="plin" aria-live="polite">${lista()}</div>`;
  function repinta() { $('#pgraf').innerHTML = grafico(); const y = $('#pfil .corre')?.scrollLeft || 0; $('#pfil').innerHTML = filtros(); $('#pfil .corre').scrollLeft = y; $('#plin').innerHTML = lista(); }
  // arrastar no gráfico troca o mês sem trocar o gráfico inteiro: o dedo não pode perder o controle deslizante
  function arrasta(i) { const g = E().graf, k = +i.value; mes = g.m[k]; const novo = document.createElement('div'); novo.innerHTML = grafico(); $('#pgraf svg').replaceWith($('svg', novo)); $('#pgraf figcaption').replaceWith($('figcaption', novo)); i.setAttribute('aria-valuetext', $('.dedo', novo).getAttribute('aria-valuetext')); $('#plin').innerHTML = lista(); }

  /* ---------- números ---------- */
  const SETA = { sobe: 'M12 19V6M6 12l6-6 6 6', desce: 'M12 5v13M6 12l6 6 6-6', igual: 'M5 12h14' }, DIZ = { sobe: 'Subiu', desce: 'Caiu', igual: 'Quase igual' };
  // antes e agora em duas barras, quando os dois números estão na mesma medida
  const so = t => { const m = String(t).match(/[−-]?\+?\d+(?:[.,]\d+)?/); return m ? +m[0].replace('−', '-').replace('+', '').replace(',', '.') : NaN; };
  const duas = (agora, ant) => { const a = so(ant), b = so(agora), mede = t => (/%/.test(t) ? '%' : /US\$/.test(t) ? 'us' : /R\$/.test(t) ? 'rs' : 'n'); if (!(a > 0 && b > 0) || mede(ant) !== mede(agora) || !/^(era|pico|a média)/.test(ant) || / a /.test(agora)) return ''; const mx = Math.max(a, b), q = (/(?:R\$ |US\$ )?\d+(?:,\d+)?%?/.exec(ant) || [''])[0]; return `<div class="duas-b" aria-hidden="true"><div><span>Antes</span><i style="width:${a / mx * 100}%"></i><b>${esc(q)}</b></div><div class="on"><span>Agora</span><i style="width:${b / mx * 100}%"></i><b>${esc(agora.replace(' pontos', ''))}</b></div></div>`; };
  const TEMA = { ipca: 'inflacao', selic: 'selic', usd: 'cambio', pib: 'pib', desemprego: 'desemprego', saldo: 'balanca', brent: 'petroleo', fed: 'fed', bce: 'juros', china: 'pib', mundo: 'pib', fao: 'inflacao' };
  const numeros = () => { const V = D().pan || {}; return `<div class="placar">${E().num.map(n => { const v = V[n.k], novo = v && v.t !== n.v, k = TEMA[n.k], b2 = duas(n.v, n.ant), m = b2 && so(n.v) / so(n.ant) - 1, s = b2 ? (Math.abs(m) < .01 ? 'igual' : m > 0 ? 'sobe' : 'desce') : n.s; return `<article class="cartao" data-num="${n.k}"><h4>${esc(n.n)}</h4><p class="num valor">${esc(novo ? v.t : n.v)}</p><p class="meta0"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${SETA[s]}"/></svg>${novo ? `Banco Central, ${esc(v.d)}` : `<span class="sel-n">${DIZ[s]}</span> ${esc(n.ant)}`}</p>${novo ? '' : b2}<p>${esc(n.l)}</p>${k ? `<button class="pil" data-ir="noticias/${lado}/estudo/${k}">Entender ${esc(EC.itens[k].t)}</button>` : ''}${fontes([n.f])}</article>`; }).join('')}</div>`; };

  /* ---------- estudo ---------- */
  // uma frase, um desenho e os dois lados. O texto completo fica dobrado, para quem quiser ir fundo
  const desenho = d => {
    if (d.conta) { const mx = Math.max(...d.conta.map(x => x[1])); return `<div class="des barr">${d.conta.map(([n, v, t]) => `<div><span>${esc(n)}</span><b class="num">${esc(t)}</b><i style="width:${v / mx * 100}%"></i></div>`).join('')}</div>`; }
    if (d.soma) return `<ul class="des soma">${d.soma.map(([s, n]) => `<li><b aria-hidden="${!s}">${s}</b>${esc(n)}</li>`).join('')}</ul>`;
    return `<ol class="des passos-d ${d.lista ? 'soltos' : ''}">${d.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>`;
  };
  const lados = l => (l ? `<div class="lados"><div><b>${esc(l[0])}</b><p>${esc(l[1])}</p></div><div><b>${esc(l[2])}</b><p>${esc(l[3])}</p></div></div>` : '');
  const dobra = (t, c) => `<details class="dob"><summary><span><b>${esc(t)}</b></span>${ico('baixo')}</summary>${c}</details>`, numDe = k => { const l = LADO[lado], n = P[l].num.find(n => TEMA[n.k] === k) || P.br.num.find(n => TEMA[n.k] === k); return n ? `<p class="num-e"><span>${esc(n.n)}</span><b class="num">${esc((D().pan || {})[n.k]?.t || n.v)}</b></p>` : ''; };
  const ficha = k => { const i = EC.itens[k], d = i.d; return `<article class="mat"><button class="volta" data-ir="noticias/${lado}/estudo" aria-label="Voltar aos assuntos">${ico('volta')}</button><h3>${esc(i.t)}</h3><p class="lide">${esc(i.s)}</p>${desenho(d)}${lados(d.l)}<p class="ti"><b>Na exportação</b>${esc(i.p)}</p>${numDe(k)}${d.m ? '<h4>No mapa</h4><div class="mapa-e"></div>' : ''}<div class="fundo-e">${dobra('Explicação completa', `<p class="rsp">${esc(i.x)}</p>`)}${i.q.map(([q, r]) => dobra(q, `<p class="rsp">${esc(r)}</p>`)).join('')}</div>${fontes(i.f)}<h4>Assuntos ligados</h4><div class="filtros">${i.v.map(v => `<button class="pil" data-ir="noticias/${lado}/estudo/${v}">${esc(EC.itens[v].t)}</button>`).join('')}</div></article>`; };
  const doGrupo = g => Object.entries(EC.itens).filter(x => x[1].g === g), botao = ([k, i], frase) => `<button data-ir="noticias/${lado}/estudo/${k}" aria-current="${k === materia}">${esc(i.t)}${frase ? `<small>${esc(i.s)}</small>` : ''}</button>`;
  // no celular só os essenciais ficam abertos; no computador a lista inteira cabe ao lado
  const estudo = () => { const larga = matchMedia('(min-width:900px)').matches; return `<nav class="assuntos" aria-label="Assuntos"><button data-ir="noticias/${lado}/estudo/dia" aria-current="${materia === 'dia' || (larga && !materia)}">Lição de hoje<small>${esc(E().tema.t)}</small></button>${Object.entries(EC.grupos).map(([g, n]) => (g === 'base' ? `<h3>${n}</h3>${doGrupo(g).map(x => botao(x, 1)).join('')}` : `<details class="gru" ${larga ? 'open' : ''}><summary>${n}<small>${doGrupo(g).map(x => x[1].t).slice(0, 3).join(' · ')}</small>${ico('baixo')}</summary>${doGrupo(g).map(x => botao(x)).join('')}</details>`)).join('')}</nav><div class="aula-e">${EC.itens[materia] ? ficha(materia) : `<button class="volta" data-ir="noticias/${lado}/estudo" aria-label="Voltar aos assuntos">${ico('volta')}</button>${doDia()}`}</div>`; };
  function doDia() {
    const e = E(), t = e.tema, c = e.conceito, mx = t.barras && t.barras[0][1];
    return `<section class="cartao"><p class="meta0">Tema do dia</p><h3>${esc(t.t)}</h3>${t.x.map(p => `<p>${esc(p)}</p>`).join('')}${t.tab ? K.tabela(t.tab) : ''}${t.barras ? `<div class="barras">${t.barras.map(([n, v, s]) => `<div><span>${esc(n)}</span><i style="width:${v / mx * 100}%"></i><b class="num">${esc(s)}</b></div>`).join('')}</div>` : ''}${fontes(t.f)}</section>
      <section class="cartao"><p class="meta0">Conceito do dia</p><h3>${esc(c.t)}</h3><p>${esc(c.x)}</p><p class="ti"><b>No comércio exterior</b>${esc(c.l)}</p>${ingles(c.en)}${c.ir ? `<button class="pil" data-ir="${c.ir[0]}">${esc(c.ir[1])}</button>` : ''}${fontes(c.f)}</section>
      <h3 class="tit">Responda antes de abrir</h3>${e.teste.map(([q, r]) => `<details class="dob"><summary><span><b>${esc(q)}</b></span>${ico('baixo')}</summary><p class="rsp">${esc(r)}</p></details>`).join('')}`;
  }

  // aberto pelo arquivo, no computador: a edição do dia vem do site, porque a pasta não se atualiza sozinha
  async function doSite() {
    const web = location.protocol === 'https:', s = web ? '' : window.CaisLocal?.site; if (K.mudo() || (!web && (!s || location.protocol !== 'file:'))) return 0; let mudou = 0;
    await Promise.all(Object.values(LADO).map(async l => { try { const t = await (await fetch(`${s}edicoes/${l}.js`, { cache: 'no-cache' })).text(), e = JSON.parse(t.slice(t.indexOf('{', t.indexOf(').' + l)), t.lastIndexOf('}') + 1)); if (e.d > P[l].d) { P.usa(l, e); mudou = 1; } } catch { /* sem internet fica a edição da pasta */ } })); return mudou;
  }
  const pronto = doSite().then(m => { if (m && $('.pan')) abrir([lado, parte, materia].filter(Boolean).join('/')); });

  const CORPO = { hoje, ano, numeros, estudo };
  function abrir(arg) {
    const [a, b, c] = (arg || '').split('/'), novo = LADO[a] ? a : 'brasil'; if (novo !== lado) { assunto = ''; mes = ''; } lado = novo; parte = PARTE[b] ? b : 'hoje'; materia = parte === 'estudo' && (EC.itens[c] || c === 'dia') ? c : '';
    tela(`<div class="pg pan"><header><h2>Notícias</h2></header><div class="seg abas dupla" role="group" aria-label="Lugar">${Object.keys(LADO).map(k => `<button data-ir="noticias/${k}/${parte}" aria-pressed="${k === lado}">${P[LADO[k]].nome}</button>`).join('')}</div><div class="partes" role="group" aria-label="Partes">${Object.entries(PARTE).map(([k, n]) => `<button data-ir="noticias/${lado}/${k}" aria-pressed="${k === parte}">${n}</button>`).join('')}</div><div class="corpo p-${parte}${materia ? ' aberta' : ''}">${CORPO[parte]()}</div></div>`);
    if (parte === 'hoje') { manchetes(); K.buscaNots().then(manchetes).catch(() => {}); } if (parte === 'numeros') vivos(); const g = $('.mapa-e'); if (g) window.Rotas.mapa(g, '', f, () => '', EC.itens[materia].d.m);
  }
  // os números que o Banco Central deixa ler se atualizam sozinhos, uma vez por dia
  async function vivos(ja) {
    if (K.mudo() || indo || (!ja && (lado !== 'brasil' || D().panDia === dia()))) return; indo = 1;
    const r = await Promise.allSettled(Object.entries(P.vivo).map(async ([k, [s, m]]) => { const o = await fetchBC(s); return [k, { t: m(o.v), d: o.d }]; })), ok = r.filter(x => x.status === 'fulfilled').map(x => x.value); indo = '';
    if (!ok.length) return; salvaD(d => { d.pan = { ...d.pan, ...Object.fromEntries(ok) }; if (ok.length === r.length) d.panDia = dia(); }); if (parte === 'numeros' && $('.p-numeros')) $('.p-numeros').innerHTML = numeros();
  }
  // o botão Atualizar: edição do dia e números, sem esperar o dia virar
  const tudo = async () => { const [m] = await Promise.all([doSite(), vivos(1)]); return m; };
  const A = { pantudo() { mes = ''; repinta(); }, panassunto(k) { assunto = k; repinta(); } };
  document.addEventListener('input', e => { if ('panmes' in e.target.dataset) arrasta(e.target); });
  const rotas = () => ['noticias', ...Object.keys(LADO).flatMap(l => Object.keys(PARTE).map(p => `noticias/${l}/${p}`)), ...Object.keys(EC.itens).map(k => `noticias/brasil/estudo/${k}`), 'noticias/mundo/estudo/dia'];
  function teste(ve) {
    for (const l in LADO) { abrir(l + '/ano'); const i = $('.dedo'), n = $$('.ltempo li').length; ve('linha do tempo cheia: ' + l, n > 12); i.value = 3; arrasta(i); ve('arrastar filtra o mês: ' + l, $$('.ltempo li').length < n && $('.dedo') === i); A.pantudo(); ve('volta ao ano todo: ' + l, $$('.ltempo li').length === n); A.panassunto('juros'); ve('filtra por assunto: ' + l, $$('.ltempo li').length > 0 && $$('.ltempo li').every(x => x.className === 'a-juros')); assunto = ''; { const M = new Set(doLado().map(x => x.d.slice(0, 7))); ve('todo mês do ano tem fato: ' + l, E().graf.m.slice(1, -1).every(m => M.has(m))); } abrir(l + '/hoje'); ve('toda notícia tem Entender: ' + l, $$('.p-hoje .ent').length === E().houve.length); ve('toda notícia tem fonte à vista: ' + l, $$('.cartao, .destaque').every(c => c.querySelector('.fo a')?.getClientRects().length)); }
    for (const k in EC.itens) { abrir('brasil/estudo/' + k); ve('assunto com desenho: ' + k, !!$('.des') && !/undefined|NaN/.test($('.mat').innerText)); }
  }
  return { abrir, A, rotas, teste, manchetes, pronto, tudo };
};
