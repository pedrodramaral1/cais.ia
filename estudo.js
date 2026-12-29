// Estudo: matérias, tópico, prática e o retrato de hoje. O conteúdo mora em materias-*.js e pratica.js; os dados de NCM em ncm.js.
window.Estudo = function (K) {
  'use strict';
  // o espaço depois de R$ e US$ não quebra a linha
  const esc = s => K.esc(s).replace(/\$ (?=\d)/g, '$\u00a0');
  const { $, $$, f, ico, avisar, ir, mostra } = K, M = window.Materias, P = window.Pratica, TR = window.Trilha, B = window.Base, N = window.NCM, AU = window.Aula;
  const T = new Map(); M.forEach(m => m.topicos.forEach(t => T.set(t.id, { ...t, m })));
  const COR = { operacao: 'caminho', dinheiro: 'chegada', mundo: 'mercadoria', metodo: 'tributos' }, AREA = { operacao: 'Operação', dinheiro: 'Dinheiro', mundo: 'Mundo', metodo: 'Método' };
  const SIM = { viagem: 'Simular a importação', cotacoes: 'Comparar cotações', exportar: 'Calcular o preço', cambio: 'Travar o dólar', carga: 'Encher o contêiner', passos: 'Ver o passo a passo', hoje: 'Ver o dado de hoje' };
  // toda voz do site sai na velocidade fast do English Course: 1,2.
  const RAPIDO = 1.2;
  const dia = (k = 0) => { const d = new Date(); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const data = s => { const [a, m, d] = s.split('-'); return d ? `${d}/${m}/${a}` : `${m}/${a}`; };
  const cop = o => JSON.parse(JSON.stringify(o)), mistura = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  /* ---------- memória: só escolhas da pessoa. Progresso de estudo não se guarda, por decisão dela ---------- */
  const CH = 'cais-estudo-1', CD = 'cais-dados-1', novo = () => ({ op: {}, ncm: [], ini: '', emb: null });
  const disco = (k, p) => { try { return { ...p, ...JSON.parse(localStorage.getItem(k)) }; } catch { return p; } }, guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { avisar('Este navegador não deixou salvar'); } };
  let S = disco(CH, novo()), mudo = false;
  // relê antes de gravar: outra aba pode ter estudado também
  const muda = fn => { S = disco(CH, novo()); fn(S); guardar(CH, S); };
  addEventListener('storage', e => { if (e.key === CH) { S = disco(CH, novo()); K.barra(); } });
  // o histórico de mudanças começa no dia em que a pessoa abriu o Cais. Quem já usava antes disso vê tudo
  if (!S.ini) { const usou = ['n', 'tx', 'op', 'ncm', 'c'].some(k => Object.keys(S[k] || {}).length) || S.ult; muda(s => { s.ini = usou ? '2026-01-01' : dia(); }); }

  /* ---------- peças ---------- */
  const tela = h => { $('#tela').innerHTML = h; }, volta = (r, t) => `<button class="volta" data-ir="${r}" aria-label="Voltar para ${t}">${ico('volta')}</button>`;
  const cor = t => `--c:var(--${COR[t.m.area]})`, item = (id, extra = '') => { const t = T.get(id); return `<button class="top" data-ir="t/${id}"><i class="sei" style="${cor(t)}"></i><span>${esc(t.t)}${extra}</span></button>`; };
  const tabela = l => `<table class="tx"><thead><tr>${l[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${l.slice(1).map(r => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table>`;

  /* ---------- matérias ---------- */
  let cena = null, lado = 'base', aberto = new Set(), busca = '', sel = -1;
  // tela inicial: só o navio. Cada pilha é uma etapa e cada contêiner é uma aula, de baixo para cima
  // no computador a pilha tocada abre na barra da direita; no celular, na tela da lista (estudar/lista ou estudar/<etapa>)
  function telaMaterias(arg) {
    const i = TR[arg - 1] ? arg - 1 : -1; if (i >= 0) { sel = i; lado = 'base'; aberto = new Set(['e' + i]); }
    tela(`<div class="viagem casa ${arg ? 'lista' : ''}"><section class="mar et" aria-label="Navio com as aulas"><canvas aria-hidden="true"></canvas><button class="abre" data-e="lista" aria-label="Abrir a lista de aulas">${ico('lado')}</button></section>
      <section class="painel"><div class="lb"><button class="volta" data-ir="estudar" aria-label="Voltar ao navio">${ico('volta')}</button><label class="busca">${ico('busca')}<input data-escreve="busca" type="search" aria-label="Buscar em todas as aulas" placeholder="Buscar" value="${esc(busca)}" autocomplete="off"></label>${K.fechaLado()}</div><div id="mat"></div></section></div>`);
    cena = window.Cena($('.mar canvas'), escolher, { rotulo: i => TR[i].nome }); cena.etapas(TR.map(x => x.ids.map(id => ({ id, on: true })))); cena.escolher(sel); listar();
    return () => { cena.fim(); cena = null; };
  }
  function escolher(i) { if (innerWidth < 900) { ir('estudar/' + (i + 1)); return; } sel = i; busca = ''; const c = $('.busca input'); if (c) c.value = ''; lado = 'base'; aberto = new Set(['e' + i]); cena.escolher(i); listar(); if (document.documentElement.classList.contains('semlado')) K.abreBarra(); $(`[data-e="grupo:e${i}"]`)?.scrollIntoView({ block: 'nearest' }); }
  const limpo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function listar() {
    const q = limpo(busca).trim().split(/\s+/).filter(Boolean);
    // todos os arquivos do curso: só existe neste computador (acervo.py)
    const AC = window.Acervo || [], arq = ([n, tipo, u], onde = '') => `<a class="arq" href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(n)}<small>${esc(tipo)}${onde ? `, ${esc(onde)}` : ''}</small></span></a>`, semAno = n => n.replace(/^\d{4}-\d /, '');
    if (q.length) { const papeis = AC.flatMap(m => m.a.filter(a => q.every(w => limpo(a[0] + ' ' + m.n).includes(w))).map(a => arq(a, semAno(m.n)))), docs = papeis.length ? `<h3 class="achou">Arquivos do curso</h3>${papeis.slice(0, 60).join('')}` : ''; const acha = [...T.values()].map(t => { const a = limpo(t.t + ' ' + t.r), b = limpo([t.x.join(' '), t.e, t.a, t.p, t.s, (t.tab || []).flat().join(' '), t.m.nome].join(' ')); return { t, p: q.every(w => a.includes(w)) ? 2 : q.every(w => (a + b).includes(w)) ? 1 : 0 }; }).filter(o => o.p).sort((a, b) => b.p - a.p).slice(0, 30); $('#mat').innerHTML = acha.length ? acha.map(o => item(o.t.id, `<small>${esc(o.t.m.nome)}</small>`)).join('') + docs : docs || `<p class="frase" style="padding:18px 0">Nenhuma aula fala de “${esc(busca)}”.</p>`; return; }
    const grupo = (k, nome, sub, ids, corpo = ids.map(id => item(id)).join('')) => { const on = aberto.has(k); return `<section class="mt"><button class="mh" data-e="grupo:${k}" aria-expanded="${on}"><span><b>${esc(nome)}</b>${sub && on ? `<small>${esc(sub)}</small>` : ''}</span><span class="fraca">${ids.length} ${ids.length > 1 ? 'aulas' : 'aula'}</span></button>${on ? corpo : ''}</section>`; };
    const META = { ingles: 'Cada conversa ensina a frase e a regra de comércio por trás dela.', tudo: 'Abra quando a base não responder a sua dúvida, ou quando a faculdade cobrar. Não precisa ler em ordem.', material: `Os ${AC.reduce((a, m) => a + m.a.length, 0)} arquivos do curso. Servem para tirar dúvida: as aulas já trazem o que importa deles.` };
    const resto = l => l.map(k => M.find(m => m.id === k)).map(m => [m, m.topicos.map(t => t.id).filter(id => !B.includes(id))]).filter(([, ids]) => ids.length).map(([m, ids]) => grupo(m.id, m.nome, '', ids, ids.map(id => item(id)).join('') + baixar(ids, m.nome))).join('');
    const C = {
      base: () => `<div class="acoes baixa"><button class="pil cheia" data-ir="p/dia">Para aprender hoje</button></div>` + TR.map((e, i) => grupo('e' + i, `${i + 1}. ${e.nome}`, e.sei, e.ids)).join('') + '<div class="acoes baixa"><button class="pil" data-ir="p/metodo">Como estudar</button></div>',
      ingles: () => IN.lista() + '<h3 class="tit">Uma frase por aula</h3><p class="meta" style="padding:0 0 6px">Olhe o português, fale em inglês e só então toque para conferir.</p>' + TR.map((e, i) => `<h3 class="tit">${esc(e.nome)}</h3>${e.ids.map(id => `<details class="dob"><summary><span><b>${esc(AU[id][5])}</b></span>${ico('baixo')}</summary><p class="en" lang="en">${esc(AU[id][4])}</p><div class="acoes fimen">${ouvir(id)}<button class="pil" data-ir="t/${id}">Abrir a aula</button></div></details>`).join('')}`).join(''),
      tudo: () => `<h3 class="tit">Ajuda no trabalho</h3>${grupo('trb', 'Impostos', 'O que cada um é, quanto se paga e por que a exportação não paga.', [...M.find(m => m.id === 'trb').topicos.map(t => t.id), 'imp-va', 'imp-tributos', 'imp-2027'])}${resto(['log', 'imp', 'cam', 'fin', 'neg', 'reg', 'cen'])}<h3 class="tit">Quando a faculdade cobrar</h3>${resto(M.map(m => m.id).filter(k => !['bas', 'tra', 'log', 'imp', 'cam', 'fin', 'neg', 'reg', 'cen'].includes(k)))}`,
      material: () => AC.map((m, i) => { const on = aberto.has('m' + i); return `<section class="mt"><button class="mh" data-e="grupo:m${i}" aria-expanded="${on}"><span><b>${esc(semAno(m.n).replace(/\.pdf$/, ''))}</b></span><span class="fraca">${m.a.length}</span></button>${on ? `${m.a.map(a => arq(a)).join('')}<div class="acoes baixa"><a class="pil" href="${esc(m.u)}" target="_blank" rel="noopener">Abrir a pasta</a></div>` : ''}</section>`; }).join(''),
    };
    $('#mat').innerHTML = `<div class="seg">${[['base', 'Base'], ['ingles', 'Inglês'], ['tudo', 'Curso inteiro'], ...(AC.length ? [['material', 'Material']] : [])].map(([k, n]) => `<button data-e="lado:${k}" aria-pressed="${lado === k}">${n}</button>`).join('')}</div>${META[lado] ? `<p class="meta">${META[lado]}</p>` : ''}${C[lado]()}`;
  }

  /* ---------- tópico ---------- */
  let conta = null, visto = false, passo = 0, aula = '';
  // a aula é uma leitura só. Os exercícios ficam numa segunda tela, para quem quiser
  const temEx = t => !!(t.c || K0(t.id).q || t.ex || t.ir);
  const G = id => window.Guia[id] || [], K0 = id => window.Casos[id] || {}, video = ([n, q, m, a, v, l]) => `<div class="ft"><a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">${esc(n)}</a><small>${esc(q)}. ${m} min, ${a}</small><p>${esc(l)}</p></div>`;
  // o vídeo mais novo vem primeiro
  const ver = id => [...(window.Videos[id] || [])].sort((a, b) => b[3] - a[3]).map(video).join('');
  const palavras = t => { const txt = [t.r, ...t.x, t.e, t.a, ...(t.tab || []).flat(), ...(window.Resumo[t.id] || []).flat()].join(' '); return Object.keys(window.Palavras).filter(k => new RegExp(`(^|[^\\p{L}\\p{N}])${k}(?![\\p{L}\\p{N}])`, k === k.toLowerCase() ? 'iu' : 'u').test(txt)); };
  // material da UFPel: abre no leitor, na página e no trecho, quando as páginas existem neste computador
  const L = window.Leitor, ks = ids => ids.flatMap(id => window.Fontes(id).map(f => f[6]).filter(Boolean)), baixar = (ids, so) => { const b = L.baixar(ks(ids), so); return b && `<div class="acoes baixa">${b}</div>`; };
  // cada fonte tem o botão que abre, ali mesmo, o que interessa nela
  const fontes = t => window.Fontes(t.id).map(([n, o, u, l, , selo, k, pg], i) => `<div class="ft"><div class="fl"><${L.tem(k, pg) ? `button class="fa" data-e="fonte:${i}"` : u ? `a href="${esc(u)}" target="_blank" rel="noopener"` : 'span'}>${esc(n)}<small>${esc(selo)}${o ? `, ${esc(o)}` : ''}</small></${L.tem(k, pg) ? 'button' : u ? 'a' : 'span'}><button class="pil" data-e="oque:${i}" aria-expanded="false" aria-controls="oq${i}">O que ler</button></div><p id="oq${i}" hidden>${esc(l)}</p></div>`).join('');
  // o que tem prazo de validade nesta aula vem de novidades.js, com o dia em que foi conferido
  const NV = window.Novidades, itensDe = id => Object.values(NV.itens).filter(i => i.t.includes(id));
  const prazo = id => { const l = itensDe(id); return l.length ? `<details class="dob"><summary><span><b>Como está hoje</b><small>${esc(l.map(i => i.n).join(' · '))}</small></span>${ico('baixo')}</summary><div class="dentro">${l.map(i => `<p><b>${esc(i.n)}.</b> ${esc(i.v)}</p>`).join('')}</div></details>` : ''; };
  // foto real do assunto, com autor e licença à vista. O dono é imagens.js
  const foto = k => { const i = window.Imagens[k]; return i ? `<figure class="foto"><img src="imagens/${k}.jpg" alt="${esc(i.alt)}" loading="lazy" decoding="async"><figcaption>${esc(i.alt)}<small>Foto: <a href="${esc(i.pg)}" target="_blank" rel="noopener">${esc(i.au)}</a>, ${i.lu ? `<a href="${esc(i.lu)}" target="_blank" rel="noopener">${esc(i.lic)}</a>` : esc(i.lic)}</small></figcaption></figure>` : ''; }, fotoDe = id => foto(Object.keys(window.Imagens).find(k => window.Imagens[k].t?.includes(id)));
  // a matéria em texto, com os conceitos na ordem. O dono é resumos.js
  const resumo = id => window.Resumo[id] ? `<dl class="rs">${window.Resumo[id].map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : '';
  // a voz é a do próprio aparelho; sem voz, o botão não aparece
  const ouvir = id => ('speechSynthesis' in window ? `<button class="pil" data-e="ouvir:${id}">${ico('som')}Ouvir</button>` : '');
  const abre = (t, corpo) => (corpo ? `<details class="dob"><summary><span><b>${t}</b></span>${ico('baixo')}</summary><div class="dentro ler">${corpo}</div></details>` : '');
  const vizinhas = t => { const l = B.includes(t.id) ? B : t.m.topicos.map(x => x.id).filter(x => !B.includes(x)), i = l.indexOf(t.id); return [l[i - 1], l[i + 1]]; };
  function telaTopico(id) {
    const t = T.get(id); if (!t) { ir('estudar'); return; } if (aula !== id) { aula = id; passo = 0; } visto = false;
    const e = TR.findIndex(x => x.ids.includes(id)), a = AU[id], pr = passo && temEx(t), [ant, seg] = vizinhas(t);
    const pratica = () => `<p>${esc(t.e)}</p><h3>Erro comum</h3><p>${esc(t.a)}</p>`;
    const ler = () => `<div class="ler"><p class="serve"><b>Responda antes de ler</b>${esc(a ? a[0] : t.p)}</p></div>${fotoDe(id)}<section class="resumo"><h3>Em resumo</h3><ul><li>${esc(t.r)}</li>${a ? `<li>${esc(a[3])}</li>` : ''}</ul></section><div class="ler">${t.mapa ? '<div class="mapa"></div>' : ''}${G(id)[1] ? `<p><b>Comparando:</b> ${esc(G(id)[1])}</p>` : ''}${t.x.map(p => `<p>${esc(p)}</p>`).join('')}${t.tab ? tabela(t.tab) : ''}
      ${a ? `<h3>O mesmo caso, com dois finais</h3><p>${esc(a[0])}</p><div class="dois"><div class="mau"><b>${ico('x')}Deu errado</b><p>${esc(a[1])}</p></div><div><b>${ico('certo')}Deu certo</b><p>${esc(a[2])}</p></div></div>` : `<h3>Na prática</h3>${pratica()}`}${prazo(id)}
      ${a ? `<h3>Em inglês</h3><p class="en" lang="en">${esc(a[4])}</p><p class="fraca">${esc(a[5])}</p><div class="acoes">${ouvir(id)}</div>` : ''}</div>
      <section class="bloco caderno" id="lembra">${escrita(t)}</section>
      <div class="fundo"><h3>Para ir mais fundo</h3>${a ? abre('Outro exemplo e o erro comum', pratica()) : ''}${abre('Exemplo completo', K0(id).k && `<ol class="casoi">${K0(id).k.map(p => `<li>${esc(p)}</li>`).join('')}</ol><p class="fraca">Caso inventado para treinar.</p>`)}${abre('Resumo técnico', resumo(id))}${abre('Palavras desta aula', palavras(t).length && `<div class="pals"><div class="acoes">${palavras(t).map(k => `<button class="pil" data-e="palavra:${k}" aria-pressed="false">${esc(k)}</button>`).join('')}</div><div id="pal" role="status"></div></div>`)}</div>${ver(id) ? `<div class="fts"><h3>Vídeos</h3>${ver(id)}</div>` : ''}${fontes(t) ? `<div class="fts"><h3>Fontes</h3>${fontes(t)}${baixar([id])}</div>` : ''}
      <div class="acoes fimaula">${seg ? `<button class="pil cheia" data-ir="t/${seg}">${esc(T.get(seg).t)}${ico('frente')}</button>` : ''}${ant ? `<button class="pil" data-ir="t/${ant}">${ico('volta')}${esc(T.get(ant).t)}</button>` : ''}${temEx(t) ? '<button class="pil" data-e="passo:1">Exercícios</button>' : ''}</div>`;
    const treinar = () => `${[0, 1].filter(k => perg(t, k)).map(k => `<section class="bloco">${caso(t, k)}</section>`).join('')}${t.ex ? (perg(t, 0) || perg(t, 1) ? '<section id="conta"><button class="pil" data-e="abreconta">Fazer a conta</button></section>' : '<section class="bloco" id="conta"></section>') : ''}${t.ir ? `<button class="pil" data-ir="${t.ir}">${SIM[t.ir]}</button>` : ''}<div class="acoes fimaula"><button class="pil cheia" data-e="passo:0">${ico('volta')}Voltar para a aula</button></div>`;
    tela(`<article class="pg topico estreita"><header><div class="cz">${volta('estudar', 'Matérias')}<span class="fraca">${esc(e >= 0 ? `Etapa ${e + 1}: ${TR[e].nome.toLowerCase()}` : t.m.nome)}</span></div></header><h2>${esc(t.t)}</h2>${pr ? treinar() : ler()}</article>`);
    if (pr) { if (t.ex && !t.c && !K0(id).q) novaConta(t.ex); } else if (t.mapa) window.Mapa($('.mapa'), t.mapa);
  }
  // quando voltar à pergunta: amanhã, em uma semana e em um mês
  const voltas = () => [1, 7, 30].map(k => dia(k).split('-').slice(1).reverse().join('/'));
  const escrita = t => `<h3>Feche a tela e escreva no caderno</h3><p>${esc(t.p)}</p>${visto ? `<div class="resp"><b>Compare com a sua</b><p>${esc(t.s)}</p></div><p><b>Volte a esta pergunta em</b> ${voltas()[0]}, ${voltas()[1]} e ${voltas()[2]}, até acertar sem olhar.</p>${G(t.id)[2] ? `<p><b>Para a parede:</b> ${esc(G(t.id)[2])}</p>` : ''}${abre('Exemplo de página', K0(t.id).m && `<dl class="folha">${K0(t.id).m.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`)}` : `<button class="pil cheia" data-e="ver:${t.id}">Ver a resposta</button>`}`;
  // as opções mudam de lugar a cada vez, para ninguém decorar a posição
  // k 0 é a pergunta da aula, k 1 a difícil, de casos.js
  const perg = (t, k) => k ? K0(t.id).q : t.c;
  function caso(t, k) { const c = perg(t, k), o = mistura(c[1].map((txt, i) => ({ txt, i }))); return `<h3>${k && t.c ? 'Agora mais difícil' : 'O que você faria?'}</h3><p>${esc(c[0])}</p><div class="ops">${o.map(x => `<button class="opc" data-e="caso:${t.id}:${k}:${x.i}">${esc(x.txt)}</button>`).join('')}</div><div class="volta-r"></div>`; }
  function resolver(b, certa, texto) { const s = b.closest('.bloco'); $$('.opc', s).forEach(x => { x.disabled = true; if (+x.dataset.e.split(':').pop() === certa) x.classList.add('boa'); }); if (!b.classList.contains('boa')) b.classList.add('ruim'); $('.volta-r', s).innerHTML = `<p class="resp"><b>${b.classList.contains('boa') ? 'Certo.' : 'Não é essa.'}</b> ${esc(texto)}</p>`; }

  /* ---------- contas ---------- */
  function novaConta(k) { const c = P.contas[k]; conta = { k, c, v: c.s(Math.random), feita: false }; pintaConta(); }
  function pintaConta(r) {
    const { c, v, k } = conta, un = c.u && c.u !== 'R$' ? c.u : '';
    $('#conta').innerHTML = `<h3>${c.t}</h3><p>${esc(c.q(v))}</p>${c.op ? `<div class="ops">${c.op.map((o, i) => `<button class="opc" data-e="contaop:${i}" ${r ? 'disabled' : ''}>${o}</button>`).join('')}</div>` : `<form class="resolve" data-conta><label class="campo"><span class="oculto">Sua resposta</span><div>${c.u.startsWith('R$') ? '<em>R$</em>' : ''}<input id="rc" type="text" inputmode="${c.neg ? 'text' : 'decimal'}" autocomplete="off" aria-label="Sua resposta" value="${r ? esc(r.txt) : ''}">${un && un !== 'R$ mil' ? `<em>${un}</em>` : un ? '<em>mil</em>' : ''}</div></label><button type="button" class="pil cheia" data-e="conferir">Conferir</button></form>`}
      ${r ? `<div class="resp ler"><p><b>${r.ok === null ? 'A conta é esta.' : r.ok ? 'Certo.' : 'Não deu.'}</b> ${c.op ? c.op[c.r(v)] : `Resposta: ${certaTxt(c, v)}`}</p><ol>${c.k(v).map(p => `<li>${esc(p)}</li>`).join('')}</ol></div>` : ''}<div class="acoes">${r ? '' : '<button class="pil" data-e="passosconta">Ver os passos</button>'}<button class="pil" data-e="outra:${k}">Outros números</button></div>`;
  }
  const certaTxt = (c, v) => { const n = f(c.r(v), c.d ?? 2); return c.u === 'R$' ? 'R$ ' + n : c.u === 'R$ mil' ? `R$ ${n} mil` : n + (c.u === '%' ? '%' : c.u ? ' ' + c.u : ''); };
  // K.ler zera negativo; aqui o sinal importa
  const numero = s => { const neg = /^\s*[-−–]/.test(s) || /[-−–]\s*(R\$)?\s*\d/.test(s); return /\d/.test(s) ? (neg ? -1 : 1) * K.ler(s.replace(/[-−–]/g, '')) : NaN; };
  function conferir() { const i = $('#rc'), n = numero(i.value); if (!Number.isFinite(n)) return i.focus(); const ok = P.certa(conta.c, conta.v, n); pintaConta({ ok, txt: i.value }); }

  /* ---------- praticar ---------- */
  const PR = { embarque: 'Conduzir um embarque', operacao: 'Minha operação', documentos: 'Conferir documentos', classificar: 'Classificar produtos', casos: 'Situações do trabalho', contas: 'Contas' };
  function telaPraticar() {
    const feitos = P.operacao.filter(o => S.op[o[0]]?.ok).length;
    const l = (r, t, d, n) => `<button class="pr" data-ir="${r}"><span><b>${t}</b><small>${d}</small></span><span class="fraca">${n}</span>${ico('frente')}</button>`;
    tela(`<div class="pg"><header><h2>Praticar</h2></header><div class="duas meia"><div>${l('p/ingles', 'Inglês de negócio', 'Oito conversas com compradores. A voz é o cliente e você responde.', '')}${l('p/embarque', PR.embarque, 'Venda arroz para Dacar em nove decisões. O erro de hoje só aparece dias depois.', S.emb?.r.length ? (S.emb.r.length < EB.passos.length ? `Decisão ${S.emb.r.length + 1}` : dol(EB.conta(S.emb.d, S.emb.r).ganho)) : '')}${l('p/operacao', PR.operacao, 'Escolha um produto e faça a operação inteira. No fim, você tem um projeto para mostrar.', `${feitos} de ${P.operacao.length}`)}${l('p/documentos', PR.documentos, 'Compare a fatura, o packing list e o conhecimento, e ache o dado errado.', '')}${l('p/classificar', PR.classificar, 'Veja o produto e encontre o código dele na tabela oficial.', '')}${l('p/casos', PR.casos, 'Leia o problema, escolha o que faria e veja o resultado.', '')}${l('p/contas', PR.contas, `${Object.keys(P.contas).length} tipos, com números novos a cada vez.`, '')}</div>
      <div><h3 style="padding:14px 0 6px">Simulador</h3>${l('viagem', 'Custo da importação', 'Quanto custa trazer um produto, da fábrica até a sua porta.', '')}${l('cotacoes', 'Cotações', 'Compare fornecedores pelo custo final.', '')}${l('exportar', 'Preço de exportação', 'Transforme o preço no Brasil em preço em dólar.', '')}${l('cambio', 'Câmbio', 'Compare as formas de travar o dólar.', '')}${l('carga', 'Carga', 'Veja quantas caixas cabem no contêiner.', '')}${l('passos', 'Passo a passo', 'O que fazer em cada etapa, na ordem.', '')}</div></div></div>`);
  }
  let et = -1, docs = null, prod = null, dica = 0, filaP = [], filaC = [], tipo = '';
  const cabeca = (t, extra = '') => `<header><div class="cz">${volta('praticar', 'Praticar')}<h2>${t}</h2></div>${extra}</header>`;
  function telaOperacao() {
    const y = $('#tela').scrollTop; const tem = P.operacao.some(o => S.op[o[0]]);
    tela(`<div class="pg estreita">${cabeca(PR.operacao, tem ? '<div class="acoes" style="margin:0"><button class="pil" data-e="copiar">Copiar tudo</button><button class="pil" data-e="zeraop">Zerar</button></div>' : '')}${P.operacao.map((o, i) => { const s = S.op[o[0]] || {}, on = et === i; return `<section class="passo ${on ? 'on' : ''}"><div class="cb"><button class="ok" role="checkbox" aria-checked="${!!s.ok}" aria-label="${esc(o[1])} pronto" data-e="okop:${i}"></button><button class="nm" data-e="op:${i}" aria-expanded="${on}">${esc(o[1])}${s.txt && !on ? `<small>${esc(s.txt.slice(0, 90))}</small>` : ''}</button>${ico('baixo')}</div>${on ? `<div class="det"><p>${esc(o[2])}</p><textarea data-escreve="op:${o[0]}" rows="6" aria-label="${esc(o[1])}">${esc(s.txt || '')}</textarea><p><b>Está pronto quando tem:</b> ${esc(o[3])}</p><div class="acoes"><button class="pil" data-ir="t/${o[4]}">Estudar ${esc(T.get(o[4]).t)}</button>${o[5] ? (o[5][0] === '#' ? `<button class="pil" data-ir="${o[5].slice(1)}">Abrir ${{ hoje: 'Mercado', cotacoes: 'Cotações', carga: 'Carga', cambio: 'Câmbio' }[o[5].slice(1)]}</button>` : `<a class="pil" href="${o[5]}" target="_blank" rel="noopener">Abrir o Portal Único</a>`) : ''}</div></div>` : ''}</section>`; }).join('')}</div>`); $('#tela').scrollTop = y;
  }
  const textoOp = () => P.operacao.filter(o => S.op[o[0]]?.txt).map(o => `${o[1]}\n${S.op[o[0]].txt.trim()}`).join('\n\n');
  function telaDocumentos(r) {
    if (!docs) docs = P.documentos(Math.random, Math.random() < .2);
    const c = (d, k) => { const al = r && docs.erro && d === docs.onde && k === docs.erro, meu = r && r.d === d && r.k === k; return al ? 'boa' : meu ? 'ruim' : ''; };
    tela(`<div class="pg">${cabeca(PR.documentos)}<p class="frase">${r ? (r.ok ? 'Certo. ' : docs.erro ? `O problema era ${docs.nome}. ` : 'Não havia erro. ') + esc(docs.porque) : 'Compra em FOB, carga de Rio Grande. Toque no dado que está errado.'}</p><div class="acoes" style="margin-bottom:18px">${r ? '<button class="pil cheia" data-e="outrosdocs">Outros documentos</button><button class="pil" data-ir="t/log-documentos">Abrir a aula</button>' : '<button class="pil" data-e="limpo">Está tudo certo</button>'}</div>
      <div class="docs">${Object.entries(docs.d).map(([d, o]) => `<section class="doc"><h3>${o.nome}</h3>${Object.entries(o.l).map(([k, [n, v]]) => `<button class="cd ${c(d, k)}" data-e="campo:${d}:${k}" ${r ? 'disabled' : ''}><span>${n}</span><b>${esc(v)}</b></button>`).join('')}</section>`).join('')}</div></div>`);
  }
  // o mesmo erro aparece nos dois papéis que divergem: apontar qualquer um dos dois está certo
  const PAR = { qtd: ['fatura:qtd'], peso: ['packing:peso'], consig: ['fatura:consig'], data: ['fatura:data'], incoterm: ['fatura:incoterm'], ncm: ['fatura:produto'], total: ['fatura:qtd', 'fatura:preco'] };
  const acerto = (d, k) => docs.erro && ((d === docs.onde && k === docs.erro) || PAR[docs.erro].includes(d + ':' + k));
  let achou = '', achado = null;
  async function telaClassificar() {
    if (!prod) { if (!filaP.length) filaP = mistura(P.classificar); prod = filaP.pop(); dica = 0; achou = ''; achado = null; }
    tela(`<div class="pg estreita">${cabeca(PR.classificar)}${foto(Object.keys(window.Imagens).find(k => window.Imagens[k].ncm === prod[1]))}<p class="frase" style="margin-bottom:14px">${esc(prod[0])}</p><label class="busca">${ico('busca')}<input data-escreve="achar" type="search" aria-label="Buscar por nome ou código" placeholder="Nome ou código" value="${esc(achou)}" autocomplete="off"></label><div id="dicas"></div><div id="res"></div></div>`); pintaDicas();
    try { await N.carregar(); if ($('#res') && !achado) pintaAchados(); } catch { if ($('#res')) $('#res').innerHTML = semTabela; }
  }
  const semTabela = '<p class="frase" style="padding:14px 0">A tabela de códigos não carregou. Recarregue a página.</p>';
  const pintaDicas = () => { if ($('#dicas')) $('#dicas').innerHTML = `${dica ? `<ol class="dicas">${prod[2].slice(0, dica).map(d => `<li>${esc(d)}</li>`).join('')}</ol>` : ''}${!achado && dica < 3 ? `<button class="pil" style="margin:10px 0" data-e="dica">${dica ? 'Outra pista' : 'Uma pista'}</button>` : ''}`; };
  const linhaN = (x, e) => `<button class="ncm" data-e="${e}:${x.k}"><b class="num">${x.c}</b><span>${esc(N.nome(x.k))}<small>${esc(x.pais.slice(1).concat(x.n).map(limpaN).join(' › '))}</small></span></button>`;
  const limpaN = s => String(s).replace(/^[-\s]+/, '').replace(/<[^>]+>/g, '').replace(/[:.]\s*$/, '');
  function pintaAchados() { const l = achou.trim().length > 1 ? N.achar(achou, 30) : []; $('#res').innerHTML = l.map(x => linhaN(x, 'classe')).join('') || (achou.trim().length > 2 ? '<p class="fraca" style="padding:12px 0">A tabela usa nome técnico. Tente o material, ou os 2 primeiros números do capítulo.</p>' : ''); }
  function classificou(k) {
    const x = N.uma(k), alvo = N.so(prod[1]), ok = x.k.startsWith(alvo), par = ok ? 0 : [6, 4, 2].find(n => x.k.slice(0, n) === alvo.slice(0, n)) || 0; achado = x; const a = N.aliquota(x.c, dia()), c = N.achar(alvo.slice(0, 6), 1)[0];
    pintaDicas(); const viu = ok || par === 6; $('#res').innerHTML = `<div class="bloco"><p class="resp"><b>${ok ? 'Certo.' : par === 4 ? 'A posição está certa, o final não.' : par === 2 ? 'O capítulo está certo, a posição não.' : par === 6 ? 'Quase: só o final muda.' : 'O capítulo é outro.'}</b> ${viu ? esc(prod[3]) : `Escolheu ${x.c}, ${esc(limpaN(x.pais[0] || x.n).toLowerCase())}.`}</p>${viu ? linhaN(ok ? x : c, 'verncm') : ''}${ok && a ? `<p>Imposto de Importação hoje: <b>${mostra(a.hoje)}%</b></p>` : ''}<div class="acoes"><button class="pil cheia" data-e="outroprod">Outro produto</button>${viu ? '' : '<button class="pil" data-e="denovo">Tentar de novo</button><button class="pil" data-e="mostra">Ver a resposta</button>'}</div></div>`; $('#res').scrollIntoView({ block: 'nearest' });
  }
  function telaCasos() { if (!filaC.length) filaC = mistura([...T.values()].flatMap(t => [0, 1].filter(k => perg(t, k)).map(k => [t, k]))); const [t, k] = filaC.pop(); tela(`<div class="pg estreita">${cabeca(PR.casos)}${fotoDe(t.id)}<section class="bloco">${caso(t, k).replace(/<h3>[^<]*<\/h3>/, `<h3>${esc(t.m.nome)}</h3>`)}</section><div class="acoes"><button class="pil cheia" data-e="outrocaso">Outro caso</button><button class="pil" data-ir="t/${t.id}">Abrir a aula</button></div></div>`); }
  function telaContas(k) { tipo = P.contas[k] ? k : ''; const ks = Object.keys(P.contas); tela(`<div class="pg estreita">${cabeca(PR.contas)}<label class="campo" style="margin-bottom:6px"><span>Tipo</span><div><select data-escreve="tipo"><option value="">Misturado</option>${ks.map(c => `<option value="${c}" ${c === tipo ? 'selected' : ''}>${P.contas[c].t}</option>`).join('')}</select></div></label><section class="bloco" id="conta"></section><div class="acoes" id="estuda"></div></div>`); sorteia(); }
  function sorteia() { const ks = Object.keys(P.contas); novaConta(tipo || ks[Math.floor(Math.random() * ks.length)]); const t = [...T.values()].find(x => x.ex === conta.k); if ($('#estuda')) $('#estuda').innerHTML = `<button class="pil" data-ir="t/${t.id}">Abrir a aula</button>`; }

  /* ---------- como estudar ---------- */
  function telaMetodo() { const MT = window.Metodo, l = a => `<ol class="casoi metodo">${a.map(([n, q, fs]) => `<li><b>${esc(n)}</b><p>${esc(q)}</p>${fs.map(([f, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(f)}</a>`).join('')}</li>`).join('')}</ol>`; tela(`<div class="pg estreita"><header><div class="cz">${volta('estudar', 'Matérias')}<h2>Como estudar</h2></div></header><h3 class="tit">Comércio exterior</h3>${l(MT.comex)}<h3 class="tit">Inglês</h3>${l(MT.ingles)}<h3 class="tit">Um dia de estudo</h3>${tabela(MT.dia)}</div>`); }

  /* ---------- para aprender hoje ---------- */
  // o dia manda, e nada fica guardado: a partir de INI, uma aula por dia na ordem da base. A revisão são as aulas de 1, 7 e 30 dias antes
  const INI = '2026-12-28', TEMPO = window.Metodo.dia.slice(1).map(x => x[2]), meio = s => new Date(s + 'T12:00:00'), nDia = k => Math.round((meio(dia(k)) - meio(INI)) / 864e5);
  const doDia = n => ({ aula: B[((n % B.length) + B.length) % B.length], revisao: [1, 7, 30].filter(v => n - v >= 0).map(v => B[(n - v) % B.length]) });
  function telaDia(a) {
    const k = Math.max(Math.trunc(+a) || 0, -Math.max(nDia(0), 0)), n = nDia(k), d = doDia(n), t = T.get(d.aula), c = IN.doDia(n), nome = meio(dia(k)).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }), h = (x, m) => `<h3 class="tit">${x}<small class="fraca"> ${m}</small></h3>`;
    tela(`<div class="pg estreita diario"><header><div class="cz">${volta('estudar', 'Matérias')}<h2>${k ? 'Para aprender' : 'Para aprender hoje'}</h2></div></header><p class="frase">${esc(nome[0].toUpperCase() + nome.slice(1))}</p>
      ${d.revisao.length ? h('Responda de memória', TEMPO[0]) + d.revisao.map(id => `<details class="dob"><summary><span><b>${esc(T.get(id).p)}</b></span>${ico('baixo')}</summary><div class="dentro ler"><p>${esc(T.get(id).s)}</p><button class="pil" data-ir="t/${id}">Rever a aula</button></div></details>`).join('') : ''}
      ${h('Aula do dia', TEMPO[1])}<section class="bloco"><h3>${esc(t.t)}</h3><p>${esc(AU[t.id][0])}</p><button class="pil cheia" data-ir="t/${t.id}">Abrir a aula</button></section>
      ${h('Depois da aula, decida', '5 min')}<section class="bloco">${caso(t, 1).replace(/<h3>[^<]*<\/h3>/, '')}</section>
      ${h('Inglês', TEMPO[2])}<section class="bloco"><h3>${esc(c.t)}</h3><p>${esc(c.onde)}</p><button class="pil" data-ir="p/ingles/${c.id}">Abrir a conversa</button></section>
      <div class="acoes fimaula">${n > 0 ? `<button class="pil" data-ir="p/dia/${k - 1}">${ico('volta')}Dia anterior</button>` : ''}<button class="pil" data-ir="p/dia/${k + 1}">Dia seguinte${ico('frente')}</button>${k ? '<button class="pil" data-ir="p/dia">Hoje</button>' : ''}</div></div>`);
  }

  /* ---------- conduzir um embarque ---------- */
  // a história e a conta são de embarque.js. Aqui só se guarda o sorteio e as escolhas; a perda sobe no navio como contêiner vermelho
  const EB = window.Embarque, nEmb = () => ({ d: Math.random() < .5 ? 0 : 1, r: [] }), dol = v => `${v < 0 ? '−' : ''}US$ ${f(Math.abs(v), 0)}`, sinal = v => (v > 0 ? '+' : '') + dol(v);
  let cenaE = null; const topoE = () => { $('.painel').scrollTop = 0; $('#tela').scrollTop = 0; };
  function telaEmbarque() {
    if (!S.emb) muda(s => { s.emb = nEmb(); });
    tela(`<div class="viagem emb"><section class="mar" aria-label="O navio e o ganho da operação"><canvas aria-hidden="true"></canvas><div class="topo" id="placar" aria-live="polite"></div><div class="rodape legenda" id="legenda"></div></section><section class="painel" id="vez"></section></div>`);
    cenaE = window.Cena($('.mar canvas'), () => {}, {}); pintaEmbarque(); return () => { cenaE.fim(); cenaE = null; };
  }
  function pintaEmbarque() {
    const { d, r } = S.emb, c = EB.conta(d, r), n = r.length, p = EB.passos[n], ant = c.cada[n - 1];
    const un = cenaE.carregar([{ id: 'carga', grupo: 'mercadoria', etapa: 0, valor: 42 }, ...(c.perda ? [{ id: 'perda', grupo: 'tributos', etapa: 0, valor: c.perda / 250 }] : [])]) * 250; cenaE.ir(c.fim ? 3 : n < 4 ? 0 : n < 6 ? .9 : n < 8 ? 2 : 3);
    $('#placar').innerHTML = `<div class="cz">${volta('praticar', 'Praticar')}<span class="sub" style="margin:0">${c.fim ? 'Dia 52, a venda terminou' : `Dia ${p.dia}, decisão ${n + 1} de ${EB.passos.length}`}</span></div><div class="num grande">${dol(c.ganho)}</div><p class="sub">${c.fim ? `O plano era ganhar ${dol(EB.PLANO)}.` : 'É o ganho previsto agora.'}</p>`;
    $('#legenda').innerHTML = `<span><i style="--c:var(--mercadoria)"></i>Carga</span><span><i style="--c:var(--tributos)"></i>${dol(Math.round(un))} de custo extra</span>`;
    const chegou = c.fatos.map(x => `<div class="volta-e ${x.v < 0 ? 'mau' : ''}"><b>${sinal(x.v)}</b><p>${esc(x.t)}</p><small>Vem da sua decisão do dia ${EB.passos[x.i].dia}: ${esc(EB.passos[x.i].t[0].toLowerCase() + EB.passos[x.i].t.slice(1))}.</small></div>`).join(''), antes = ant ? `<p class="fraca">${esc(ant.agora)}</p>` : '', atras = n ? '<button class="pil" data-e="embvolta">Desfazer a última</button>' : '';
    $('#vez').innerHTML = c.fim ? fimEmbarque(c, antes + chegou) : `${antes}${chegou}<p class="quem">${esc(p.de)}</p><h2>${esc(p.t)}</h2>${p.m.map(x => `<p>${esc(x)}</p>`).join('')}${p.doc ? tabela(p.doc(d)) : ''}<h3>O que você faz?</h3><div class="ops">${p.o.map((o, i) => `<button class="opc" data-e="emb:${i}">${esc(EB.texto(o[0], d))}</button>`).join('')}</div>${atras ? `<div class="acoes">${atras}</div>` : '<p class="fraca">O Cais não diz na hora se foi certo. O resultado aparece nos próximos dias, como no trabalho. Os números são inventados.</p>'}`;
  }
  function fimEmbarque(c, chegou) {
    const boas = c.cada.filter(x => x.boa).length, linha = x => { const p = EB.passos[x.i], v = x.v + x.volta; return `<details class="dob" ${x.boa ? '' : 'data-ruim'}><summary><span><b>${esc(p.t)}</b><small>${x.boa ? 'Melhor escolha' : `Havia uma escolha melhor`}</small></span><span class="val">${v ? sinal(v) : '0'}</span></summary><div class="itn"><p><b>Você fez:</b> ${esc(x.txt)}.</p>${x.boa ? '' : `<p><b>O melhor era:</b> ${esc(EB.texto(p.o[p.b][0], S.emb.d))}.</p>`}<p>${esc(p.pq)}</p></div><button class="pil" style="margin:4px 0 16px" data-ir="t/${p.id}">Abrir a aula</button></details>`; };
    return `${chegou}<h2>${boas === c.cada.length ? 'Você conduziu como profissional' : boas > 5 ? 'A venda deu certo, com perdas' : c.ganho > 0 ? 'A venda quase não deu ganho' : 'A venda deu prejuízo'}</h2><p>${boas} de ${c.cada.length} decisões foram as melhores. Com todas certas, o ganho seria de ${dol(EB.melhor)}: um pouco abaixo do plano, porque prevenir também custa.</p><div class="acoes"><button class="pil cheia" data-e="embnovo">Conduzir de novo</button><button class="pil" data-e="embvolta">Desfazer a última</button></div><h3>De onde veio o resultado</h3><div>${c.cada.map(linha).join('')}</div>`;
  }

  /* ---------- hoje ---------- */
  let D = disco(CD, { com: {} }), procura = '', pedindo = '';
  const salvaD = fn => { D = disco(CD, { com: {} }); fn(D); guardar(CD, D); }, mil = v => (v >= 1e9 ? f(v / 1e9, 2) + ' bi' : v >= 1e6 ? f(v / 1e6, 1) + ' mi' : v >= 1e3 ? f(v / 1e3, 0) + ' mil' : f(v, 0)), hora = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const MUDA = NV.agenda;
  // âmbar é o que acabou de acontecer, verde é o que vem: cheio nos próximos 30 dias, só contorno depois
  const falta = d => Math.round((new Date(d) - new Date(dia())) / 864e5), quando = k => { const a = Math.abs(k), n = a < 45 ? `${a} ${a === 1 ? 'dia' : 'dias'}` : a < 700 ? `${Math.round(a / 30.4)} meses` : `${Math.round(a / 365)} anos`; return !k ? 'Hoje' : k === 1 ? 'Amanhã' : k === -1 ? 'Ontem' : k > 0 ? `Em ${n}` : `Há ${n}`; };
  const tempo = (t, l) => l.length ? `<h3 class="tit">${t}</h3>${l.map(m => { const k = falta(m[0]); return `<button class="pr" data-ir="t/${m[2]}"><span><em class="prazo ${k <= 0 ? 'foi' : k <= 30 ? 'perto' : 'longe'}">${quando(k)}</em><b>${esc(m[1])}</b><small>${data(m[0])}</small></span><span></span>${ico('frente')}</button>`; }).join('')}` : '';
  function telaHoje(c) {
    if (c === 'novidades') return telaNovidades(); if (c) return telaNcm(c);
    tela(`<div class="pg"><header><h2>Mercado</h2></header><div class="duas meia"><div><label class="busca">${ico('busca')}<input data-escreve="ncm" type="search" aria-label="NCM ou nome do produto" placeholder="Produto ou código" value="${esc(procura)}" autocomplete="off"></label><div id="res"></div><div id="guardadas"></div><div id="idade"></div>${tempo('Vai acontecer', MUDA.filter(m => m[0] > dia()))}</div><div><div id="ind"></div>${tempo('Aconteceu há pouco', MUDA.filter(m => m[0] <= dia() && m[0] >= dia(-45)).reverse())}</div></div><button class="discreto" data-ir="hoje/novidades">Histórico de mudanças</button></div>`);
    pintaInd(); if (!mudo && !(Date.now() - D.ind?.em < 6e5)) recarregar();
    N.carregar().then(() => { if (!$('#guardadas')) return; if (procura) pintaProcura(); pintaGuardadas(); }).catch(() => { if ($('#res')) $('#res').innerHTML = semTabela; });
  }
  function pintaProcura() { $('#res').innerHTML = procura.trim().length > 1 ? N.achar(procura, 30).map(x => linhaN(x, 'verncm')).join('') || '<p class="fraca" style="padding:12px 0">Nada com esse nome. Tente o material do produto, como algodão ou aço, ou o começo do código.</p>' : ''; }
  function pintaGuardadas() {
    const i = N.info(), velha = Math.floor((Date.now() - new Date(i.baixado)) / 864e5);
    $('#guardadas').innerHTML = S.ncm.length ? `<h3 style="margin:22px 0 4px">Acompanhando</h3>${S.ncm.map(o => { const x = N.uma(o.c), a = N.aliquota(o.c, dia()), u = o.h[o.h.length - 1]; return `<div class="gu"><button class="ncm" data-e="verncm:${N.so(o.c)}"><b class="num">${o.c}</b><span>${esc(x ? N.nome(x.k) : 'Saiu da tabela')}<small>${a && u.ii !== a.hoje ? `Mudou de ${mostra(u.ii)}% para ${mostra(a.hoje)}%` : `Sem mudança desde ${data(o.h[0].d)}`}</small></span><span class="val">${a ? mostra(a.hoje) + '%' : ''}</span></button><button class="tira" data-e="soltar:${o.c}" aria-label="Parar de acompanhar ${o.c}">${ico('x')}</button></div>`; }).join('')}` : procura ? '' : `<p class="fraca" style="margin:20px 0 10px">Exemplos</p><div class="acoes" style="margin:0">${['10063011', '10063021', '17019900', '07133399', '12019000'].map(k => `<button class="pil" data-e="verncm:${k}">${esc(N.nome(k))}</button>`).join('')}</div>`;
    $('#idade').innerHTML = velha > 30 ? `<p style="margin-top:18px;font-size:14px;color:var(--luz)">A tabela de tarifas tem ${velha} dias. Confira no site oficial antes de usar.</p>` : '';
  }
  const fecha = x => { const c = d => d.slice(0, 5); return `Banco Central, fechamento de ${c(x.d)}${x.av ? `. Em ${c(x.ad)} era R$ ${f(x.av, 4)}` : ''}`; };
  function pintaInd() {
    if (!$('#ind')) return; const i = D.ind || {}, a = new Date().getFullYear(), l = (n, v, d) => (v === undefined ? '' : `<div class="ind"><span>${n}<small>${d}</small></span><span class="val">${v}</span></div>`), F = i.focus?.r || {};
    $('#ind').innerHTML = l('Dólar no mercado', i.agora && 'R$ ' + f(i.agora.v, 4), i.agora && `Muda durante o dia. Valor de ${hora(i.agora.q)}`) + l('Dólar oficial', i.usd && 'R$ ' + f(i.usd.v, 4), i.usd && fecha(i.usd)) + l('Euro oficial', i.eur && 'R$ ' + f(i.eur.v, 4), i.eur && fecha(i.eur)) + l('Selic', i.selic && mostra(i.selic.v) + '% ao ano', 'Meta do Copom') + [a, a + 1].map(y => l(`Dólar esperado no fim de ${y}`, F['Câmbio' + y] && 'R$ ' + F['Câmbio' + y].toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }), i.focus && 'Focus, ' + data(i.focus.d)) + l(`Selic esperada em ${y}`, F['Selic' + y] && mostra(F['Selic' + y]) + '%', i.focus && 'Focus, ' + data(i.focus.d))).join('') + (i.bal ? l('Exportações do Brasil', 'US$ ' + mil(i.bal.exp), 'Comex Stat, ' + data(i.bal.ate)) + l('Importações do Brasil', 'US$ ' + mil(i.bal.imp), 'Comex Stat, ' + data(i.bal.ate)) : '') + `<p class="fraca" id="est" style="font-size:14px;margin-top:10px">${pedindo ? 'Buscando.' : i.em ? 'Buscado em ' + hora(i.em) : ''}${i.falhou && !pedindo ? ' Não respondeu: ' + esc(i.falhou) + '. Vale o último valor.' : ''}</p>`;
  }
  // quem pedir de novo no meio da busca espera a mesma busca, em vez de ficar sem resposta
  let indo = null, ocupado = false; const recarregar = () => (indo ||= buscarTudo().finally(() => { indo = null; }));
  async function buscarTudo() {
    pedindo = 'ind'; pintaInd(); K.dolar(); const a = new Date().getFullYear(), falhou = [], tenta = async (n, k, fn) => { try { const v = await fn(); salvaD(d => { (d.ind ||= {})[k] = v; }); } catch { falhou.push(n); } pintaInd(); };
    await Promise.all([tenta('dólar no mercado', 'agora', N.mercado), tenta('dólar oficial', 'usd', () => N.bc(1)), tenta('euro', 'eur', () => N.bc(21619)), tenta('Selic', 'selic', () => N.bc(432)), tenta('Focus', 'focus', () => N.focus([a, a + 1])), tenta('Comex Stat', 'bal', N.balanca), N.mundo(window.VenkoVendas).then(v => salvaD(d => { d.vk = v; })).catch(() => { falhou.push('vendas por país'); }), noticias().catch(() => { falhou.push('notícias'); })]);
    pedindo = ''; salvaD(d => { d.ind ||= {}; d.ind.em = Date.now(); d.ind.falhou = falhou.join(', '); }); pintaInd();
  }
  /* ---------- notícias: manchetes dos sites que deixam o navegador ler. Só o que toca comércio exterior; o texto fica no site deles ---------- */
  const FEEDS = [['Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/economia/feed.xml', 'br'], ['Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/internacional/feed.xml', 'mundo'], ['Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/politica/feed.xml', 'br'], ['Canal Rural', 'https://www.canalrural.com.br/feed/', 'br'], ['Deutsche Welle', 'https://rss.dw.com/xml/rss-br-all', 'mundo']];
  const INTERESSA = /\b(exporta(c|d|r)|importa(c|d|r)|comercio exterior|dolar|cambio|tarifas?\b|tarifaco|portos?\b(?! (alegre|belo|velho|seguro|feliz))|portuari|fretes?\b|arroz|acucar|soja|feijao|milho|trigo|mercosul|balanca comercial|camex|siscomex|navios?\b|conteiner|safra|acordo comercial|uniao europeia|china|selic|copom|inflacao|ipca|juros?\b|pib\b|desemprego|petroleo|ormuz|banco central|omc\b|fmi\b|sancoes|economia|combustiv|salario minimo|focus|congresso|senado|camara dos|stf\b|supremo|decreto|medida provisoria|lei\b|orcamento|reforma|presidente|governo|eleic|guerra|cessar.fogo|otan\b|onu\b|trump|putin|inteligencia artificial|chips?\b|clima|el nino|seca\b|enchente|energia|emprego|saude|vacina|bolsa familia|imposto|fazenda|industria|agro)/;
  const lerFeed = (nome, xml, l = 'br') => [...new DOMParser().parseFromString(xml, 'text/xml').querySelectorAll('item')].map(i => { const p = q => (i.querySelector(q)?.textContent || '').trim(); return { t: p('title'), u: p('link'), q: Date.parse(p('pubDate') || i.getElementsByTagName('dc:date')[0]?.textContent), f: nome, l }; }).filter(n => n.t && n.q && /^https:\/\/([\w-]+\.)*(ebc\.com\.br|canalrural\.com\.br|dw\.com)\//.test(n.u) && INTERESSA.test(limpo(n.t)));
  async function noticias() {
    const r = await Promise.allSettled(FEEDS.map(async ([n, u, l]) => { const x = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!x.ok) throw 0; return lerFeed(n, await x.text(), l); })), ok = r.filter(x => x.status === 'fulfilled'); if (!ok.length) throw 0;
    // os sites mandam só as dez últimas: junta com as que já estavam aqui, por 20 dias
    salvaD(d => { const visto = new Set(); d.nots = [...ok.flatMap(x => x.value), ...(d.nots || [])].filter(n => n.q > Date.now() - 1728e6 && !visto.has(n.u) && visto.add(n.u)).sort((a, b) => b.q - a.q).slice(0, 60); }); PN.manchetes();
  }

  /* ---------- novidades: o que mudou, o que não mudou e o que muda sempre ---------- */
  const R0 = () => NV.rodadas[0], minhas = () => NV.rodadas.filter(r => r.d > S.ini), desde = () => `Nada mudou desde que começou, em ${data(S.ini)}.`, antes = r => Object.keys(NV.itens).filter(k => !NV.itens[k].base && !r.igual.includes(k) && !r.mudou.some(m => m[0] === k)), dias = d => Math.max(0, Math.floor((new Date(dia()) - new Date(d)) / 864e5));
  const aulas = i => i.t.map(id => `<button class="pil" data-ir="t/${id}">${esc(T.get(id).t)}</button>`).join(''), fonteI = i => (i.f ? `<a href="${esc(i.f[1])}" target="_blank" rel="noopener">${esc(i.f[0])}</a> <span class="fraca">${window.Selo(i.f[1])}</span>` : '');
  // uma linha por assunto; o resto só abre se ele tocar
  let filtro = 'mudou';
  const FILTROS = { mudou: 'Mudou', igual: 'Igual', falta: 'Sem confirmar', ritmo: 'O que acompanhar' };
  function telaNovidades() {
    const abre = (t, sub, corpo) => `<details class="dob"><summary><span><b>${esc(t)}</b><small>${esc(sub)}</small></span>${ico('baixo')}</summary>${corpo}</details>`, linha = i => abre(i.n, i.base ? 'Conhecimento de base' : `Visto em ${data(i.em)}`, `<div class="itn"><p>${esc(i.v)}</p></div>${fonteI(i)}`);
    const mudou = ([k, era, agora, faz]) => { const i = NV.itens[k] || { n: k, t: [] }; return abre(i.n, agora, `<dl class="era"><dt>Era</dt><dd>${esc(era)}</dd><dt>Agora</dt><dd><b>${esc(agora)}</b></dd><dt>Para você</dt><dd>${esc(faz)}</dd></dl><div class="acoes">${aulas(i)}</div>${fonteI(i)}`); };
    const cada = fn => !minhas().length ? `<p class="frase" style="padding:18px 0">${desde()}</p>` : minhas().map(r => `<h3 class="tit">${data(r.d)}</h3>${fn(r) || '<p class="fraca" style="padding:10px 0">Nada desta vez.</p>'}`).join(''), fora = antes(R0());
    const C = { mudou: () => cada(r => r.mudou.map(mudou).join('')), igual: () => cada(r => r.igual.map(k => (NV.itens[k] ? linha(NV.itens[k]) : '')).join('')), falta: () => R0().falta.map(([n, p]) => abre(n, 'Sem confirmar', `<div class="itn"><p>${esc(p)}</p></div>`)).join('') + (fora.length ? `<h3 class="tit">Não pesquisado na última vez</h3>${fora.map(k => linha(NV.itens[k])).join('')}` : ''), ritmo: () => Object.entries(NV.ritmos).map(([k, [n, d]]) => { const l = Object.values(NV.itens).filter(i => i.r === k); return l.length ? abre(n, d, l.map(i => `<div class="itn"><b>${esc(i.n)}</b><p>${esc(i.v)}</p></div>`).join('')) : ''; }).join('') };
    tela(`<div class="pg estreita sobe"><header><div class="cz">${volta('hoje', 'Mercado')}<h2>Histórico de mudanças</h2></div></header><div class="filtros" role="group" aria-label="Filtrar">${Object.entries(FILTROS).map(([k, n]) => `<button class="pil" data-e="filtro:${k}" aria-pressed="${filtro === k}">${n}</button>`).join('')}</div><div>${C[filtro]()}</div></div>`);
  }
  // um botão só, em toda tela: moeda, juros, previsões, comércio, vendas por país, produtos acompanhados, manchetes, edição do dia e números. Fica na tela em que a pessoa está
  async function atualizar() {
    if (mudo || ocupado) return; ocupado = true; const gira = v => $('.atz')?.toggleAttribute('aria-busy', v); gira(true); avisar('Atualizando');
    let falhou = false; const [, nova] = await Promise.all([recarregar(), PN.tudo().catch(() => { falhou = true; }), ...S.ncm.map(o => guardaCom(N.so(o.c)).catch(() => { falhou = true; }))]); falhou ||= !!D.ind?.falhou; ocupado = false; gira(false);
    // só redesenha onde o dado aparece, e nunca por cima de quem está escrevendo
    if (/^#?(hoje|noticias|venko)/.test(location.hash) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !$('#tela details[open]')) K.redesenha();
    avisar(falhou ? 'Atualizado, menos o que não respondeu' : nova ? 'Tudo atualizado, com notícias novas' : 'Tudo atualizado');
  }
  // os outros impostos do produto, com o motivo em uma linha
  function impostos(k) {
    const m = window.Impostos.de(k, dia()), ip = N.ipi(k), l = (n, v, t) => `<div class="exc"><span class="val">${v}</span><p>${n}<small>${t}</small></p></div>`, pc = v => (v ? mostra(v) + '%' : 'Zero');
    return `<div style="margin:18px 0 4px">${l('IPI', ip === null ? 'Sem dado' : ip === 'NT' ? 'Zero' : pc(ip), ip === 'NT' ? 'A lei não cobra IPI deste produto.' : 'Imposto sobre produto que passou por fábrica.')}${l('PIS e Cofins, até fevereiro de 2027', pc(Math.round((m.pis + m.cofins) * 1000) / 1000), m.pqPis)}${l('CBS e IBS, de março de 2027 em diante', pc(Math.round((m.cbs + m.ibs) * 1000) / 1000), m.pqCbs)}${l('ICMS, no Rio Grande do Sul', '17%', 'Imposto do estado, regra geral. Alimento pode pagar menos: confirma com o contador.')}</div>`;
  }
  async function telaNcm(c) {
    tela(`<div class="pg"><header><div class="cz">${volta('hoje', 'Mercado')}<h2 class="num" id="tit">${N.ponto(c)}</h2></div></header><div id="ficha"></div></div>`);
    try { await N.carregar(); } catch { if ($('#ficha')) $('#ficha').innerHTML = semTabela; return; }
    const x = N.uma(c); if (!$('#ficha')) return; if (!x) { $('#ficha').innerHTML = '<p class="frase">Esse código não existe na tabela vigente. NCM tem 8 números.</p>'; return; }
    const a = N.aliquota(x.c, dia()), i = N.info(), g = S.ncm.find(o => o.c === x.c), pr = e => `${e.ini ? 'desde ' + data(e.ini) : ''}${e.fim ? ' até ' + data(e.fim) : ''}`.trim();
    $('#tit').textContent = N.nome(x.k);
    $('#ficha').innerHTML = `<div class="duas meia"><div><p class="frase">${esc(N.oficial(x.k))}</p><p class="fraca" style="margin-top:4px">Código ${x.c}, a NCM. Medido em ${N.unidade(x.k)[1]}.</p>
      ${a ? `<div class="num grande" style="margin-top:14px">${mostra(a.hoje)}%<small>hoje</small></div><p><b>Imposto de Importação</b>, o que se paga para entrar no Brasil. ${a.geral ? `Está diferente do normal ${pr(a.geral)}, por decisão do governo (${esc(a.geral.ato)}). O normal seria ${mostra(a.base)}%.` : a.tec !== a.base ? `No resto do Mercosul é ${mostra(a.tec)}%.` : 'É o mesmo em todo o Mercosul.'}${/^(1701|870[1-8])/.test(x.k) || !a.hoje ? '' : ' Vindo de Argentina, Paraguai ou Uruguai costuma ser zero, com certificado de origem.'}</p>${impostos(x.k)}
      <div class="acoes"><button class="pil cheia" data-e="simular:${x.k}">Usar no simulador</button><button class="pil" data-e="${g ? 'soltar' : 'seguir'}:${x.c}">${g ? 'Parar de acompanhar' : 'Acompanhar'}</button></div>
      ${a.condicionais.length ? `<h3 style="margin-top:26px">Só em alguns casos</h3>${a.condicionais.slice(0, 12).map(e => `<div class="exc"><span class="val">${mostra(e.al)}%</span><p>${esc(limpaN(e.desc || 'Mesma descrição do código'))}<small>${e.cota ? 'Só até uma quantidade limite (cota). ' : ''}${e.ex ? 'Ex ' + esc(e.ex) + '. ' : ''}${esc(e.lista)}, ${pr(e)}</small></p></div>`).join('')}${a.condicionais.length > 12 ? `<p class="fraca">E mais ${a.condicionais.length - 12} na planilha da Camex.</p>` : ''}` : ''}` : '<p class="frase">Sem tarifa na planilha da Camex.</p>'}
      <details class="dob" style="margin-top:22px"><summary><span><b>Onde ele fica na tabela oficial</b><small>Do grupo geral até o código</small></span>${ico('baixo')}</summary><ol class="cadeia">${x.pais.map(p => `<li>${esc(limpaN(p))}</li>`).join('')}<li><b>${esc(limpaN(x.n))}</b></li></ol></details>
      <p class="fraca" style="font-size:14px;margin-top:20px">Tarifas de ${data(i.tarifas)}. Licença de órgão do governo e taxa antidumping não estão aqui: confere antes de fechar negócio.</p><p><a href="https://portalunico.siscomex.gov.br/classif/#/sumario" target="_blank" rel="noopener">Conferir no Classif</a></p></div><div id="com"></div></div>`;
    pintaCom(x.k); const m = D.com[x.k]; if (!mudo && (!m || Date.now() - m.em > 6048e5)) buscarCom(x.k);
  }
  function pintaCom(k, st = '') {
    if (!$('#com')) return; const m = D.com[k];
    const lado2 = (t, o, c, ini) => { if (!o.fob) return `<h3>${t}</h3><p style="margin:6px 0 24px">Nada registrado em 12 meses.</p>`; const mx = o.paises[0].fob, d = o.antesFob ? (o.fob / o.antesFob - 1) * 100 : null; return `<h3>${t}</h3><p style="margin:4px 0 10px">US$ ${mil(o.fob)} em 12 meses${d === null ? '' : `, ${f(Math.abs(d), 0)}% ${d >= 0 ? 'acima' : 'abaixo'} dos 12 anteriores`}. ${o.kg ? `Média de US$ ${f(o.fob / o.kg)} por quilo.` : ''}</p>${o.paises.slice(0, 6).map(p => `<div class="pais"><span>${esc(p.nome)}</span><div><i style="width:${Math.max(1, p.fob / mx * 100)}%;--c:var(--${c})"></i></div><span class="val">${f(p.fob / o.fob * 100, 0)}%</span><span class="fraca">${p.kg ? 'US$ ' + f(p.fob / p.kg) + '/kg' : ''}</span></div>`).join('')}<div style="height:24px"></div>`; };
    $('#com').innerHTML = (m ? lado2('De onde o Brasil compra', m.imp, 'caminho') + lado2('Para onde o Brasil vende', m.exp, 'chegada') : '') + `<p class="fraca" style="font-size:14px">${st || (m ? `Comex Stat, 12 meses até ${data(m.ate)}. Buscado em ${hora(m.em)}.` : '')}</p>${st === 'Buscando no Comex Stat.' ? '' : `<div class="acoes"><button class="pil" data-e="com:${k}">${ico('rever')}Recarregar</button></div>`}`;
  }
  async function guardaCom(k) { const r = await N.comercio(k); r.em = Date.now(); [r.imp, r.exp].forEach(o => (o.paises = o.paises.slice(0, 10))); salvaD(d => { d.com[k] = r; const ks = Object.keys(d.com).sort((a, b) => d.com[b].em - d.com[a].em); ks.slice(30).forEach(q => delete d.com[q]); }); }
  async function buscarCom(k) { if (pedindo === k) return; pedindo = k; const aqui = () => location.hash.endsWith(k); pintaCom(k, 'Buscando no Comex Stat.'); let st = ''; try { await guardaCom(k); } catch { st = 'O Comex Stat não respondeu agora.' + (D.com[k] ? ' Vale a última busca.' : ''); } pedindo = ''; if (aqui()) pintaCom(k, st); }

  /* ---------- toques ---------- */
  const A = {
    lista() { if (innerWidth < 900) ir('estudar/lista'); else K.abreBarra(); },
    lado(k) { lado = k; listar(); }, passo(i) { passo = +i; telaTopico(aula); $('#tela').scrollTop = 0; }, abreconta() { $('#conta').className = 'bloco'; novaConta(T.get(aula).ex); },
    palavra(k, b) { $$('.pals .pil').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#pal').innerHTML = `<b>${esc(k)}</b>: ${esc(window.Palavras[k])}.${window.VideoPalavra[k] ? video(window.VideoPalavra[k]) : ''}`; }, grupo(k) { aberto.has(k) ? aberto.delete(k) : aberto.add(k); if (k[0] === 'e' && TR[k.slice(1)] && aberto.has(k)) { sel = +k.slice(1); cena?.escolher(sel); } const p = $('.painel'), y = p.scrollTop; listar(); p.scrollTop = y; },
    ver(id) { visto = true; const t = T.get(id); $('#lembra').innerHTML = escrita(t); },
    ouvir(id) { const v = speechSynthesis, u = new SpeechSynthesisUtterance(AU[id][4]); u.lang = 'en-US'; u.rate = RAPIDO; const m = v.getVoices().find(x => /^en[-_]US/i.test(x.lang)); if (m) u.voice = m; v.cancel(); v.speak(u); },
    
    caso(id, k, i, b) { const c = perg(T.get(id), +k), ok = +i === c[2]; if (ok) b.classList.add('boa'); resolver(b, c[2], c[3]); },
    fonte(i) { const [nome, o, u, ler, , , k, pg] = window.Fontes(aula)[i]; L.abrir({ a: aula, k, pg, nome, u, ler, slide: /^slide/.test(o) }); },
    oque(i, b) { const p = $('#oq' + i); p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); },
    conferir, passosconta() { pintaConta({ ok: null, txt: '' }); }, contaop(i) { const ok = P.certa(conta.c, conta.v, +i); pintaConta({ ok, txt: '' }); }, outra(k) { $('#estuda') ? sorteia() : novaConta(k); },
    emb(i) { muda(s => { s.emb.r.push(+i); }); pintaEmbarque(); topoE(); }, embvolta() { muda(s => { s.emb.r.pop(); }); pintaEmbarque(); topoE(); },
    embnovo() { const a = cop(S.emb); muda(s => { s.emb = nEmb(); }); pintaEmbarque(); topoE(); avisar('Embarque novo', () => { muda(s => { s.emb = a; }); ir('p/embarque'); if (cenaE) pintaEmbarque(); }); },
    op(i) { et = et === +i ? -1 : +i; telaOperacao(); }, okop(i) { const k = P.operacao[+i][0]; muda(s => { (s.op[k] ||= {}).ok = !s.op[k].ok; }); telaOperacao(); },
    zeraop() { const a = cop(S.op); muda(s => { s.op = {}; }); telaOperacao(); avisar('Operação zerada', () => { muda(s => { s.op = a; }); ir('p/operacao'); }); },
    async copiar() { try { await navigator.clipboard.writeText(textoOp()); avisar('Projeto copiado'); } catch { avisar('O navegador não deixou copiar'); } },
    campo(d, k) { const ok = !!acerto(d, k); telaDocumentos({ d, k, ok }); $('#tela').scrollTop = 0; }, limpo() { const ok = !docs.erro; telaDocumentos({ ok }); }, outrosdocs() { docs = null; telaDocumentos(); },
    dica() { dica++; pintaDicas(); }, classe: classificou, outroprod() { prod = null; telaClassificar(); }, mostra() { const c = N.achar(N.so(prod[1]).slice(0, 6), 1)[0]; $('#res').innerHTML = `<div class="bloco"><p class="resp">${esc(prod[3])}</p>${linhaN(c, 'verncm')}<div class="acoes"><button class="pil cheia" data-e="outroprod">Outro produto</button></div></div>`; }, denovo() { achado = null; pintaDicas(); pintaAchados(); }, outrocaso: telaCasos,
    verncm(k) { ir('hoje/' + k); }, atualizar, com: buscarCom, simular(k) { K.simular(k); }, filtro(k) { filtro = k; telaNovidades(); },
    seguir(c) { muda(s => { if (!s.ncm.some(o => o.c === c)) s.ncm.push({ c, h: [{ d: dia(), ii: N.aliquota(c, dia()).hoje }] }); }); avisar('Acompanhando ' + c); telaNcm(c); },
    soltar(c) { const i = S.ncm.findIndex(o => o.c === c), o = S.ncm[i]; muda(s => { s.ncm = s.ncm.filter(q => q.c !== c); }); const de = location.hash === '#hoje' ? pintaGuardadas : () => telaNcm(c); de(); avisar(c + ' saiu da lista', () => { muda(s => s.ncm.splice(i, 0, o)); if ($('#guardadas')) pintaGuardadas(); else if ($('#ficha')) telaNcm(c); }); },
  };
  function toque(e, b) { const [a, ...r] = e.split(':'); A[a](...r, b); }
  function escreve(i) { const [k, r] = i.dataset.escreve.split(':'); if (k === 'vk') VK.escreve(r, i.value); else if (k === 'busca') { busca = i.value; listar(); } else if (k === 'op') muda(s => { (s.op[r] ||= {}).txt = i.value; }); else if (k === 'achar') { achou = i.value; achado = null; if (N.info()) { pintaDicas(); pintaAchados(); } } else if (k === 'ncm') { procura = i.value; if (N.info()) { pintaProcura(); if ($('#guardadas')) pintaGuardadas(); } } else if (k === 'tipo') { tipo = i.value; sorteia(); } }
  document.addEventListener('submit', e => { if ('conta' in e.target.dataset) { e.preventDefault(); conferir(); } });

  const VK = window.TelaVenko({ $, $$, f, ico, esc, tela, item, tabela, data, dia, mistura, ler: K.ler, RAPIDO, D: () => D, dolar: () => K.ptax()?.USD, opcoes: resolver }); Object.assign(A, VK.A);
  const falar = t => ('speechSynthesis' in window ? `<button class="pil" data-e="fala" data-fala="${esc(t)}">${ico('som')}Ouvir</button>` : ''); let pedNots = 0;
  const PN = window.TelaPanorama({ $, $$, ico, esc, f, tela, tabela, data, dia, hora, falar, D: () => D, salvaD, mudo: () => mudo, fetchBC: s => N.bc(s), buscaNots: async () => { if (mudo || Date.now() - pedNots < 6e5) return; pedNots = Date.now(); await noticias(); } }); Object.assign(A, PN.A);
  const IN = window.TelaIngles({ $, $$, ico, esc, tela, ir, avisar, RAPIDO, opcoes: resolver, mistura, volta }); Object.assign(A, IN.A);
  const PRT = { embarque: telaEmbarque, operacao: telaOperacao, documentos: () => { docs = null; telaDocumentos(); }, classificar: telaClassificar, casos: telaCasos, contas: telaContas, metodo: telaMetodo, dia: telaDia, ingles: IN.abrir };
  function abrir(aba, arg) { window.speechSynthesis?.cancel(); if (aba === 't') return void telaTopico(arg); if (aba === 'p') { const [a, b] = arg.split('/'); const sai = (PRT[a] || telaPraticar)(b); return typeof sai === 'function' ? sai : undefined; } if (aba === 'praticar') return void telaPraticar(); if (aba === 'hoje') return void telaHoje(arg); if (aba === 'noticias') return void PN.abrir(arg); if (aba === 'venko') return VK.abrir(arg); return telaMaterias(arg); }

  async function teste(espera) {
    const erros = [], antes = [localStorage.getItem(CH), localStorage.getItem(CD)], ve = (n, c) => { if (!c) erros.push('estudo: ' + n); }; S = novo(); guardar(CH, S);
    ve('número negativo', numero('-1.234,50') === -1234.5 && numero('R$ 70.000') === 70000 && numero('-R$ 5') === -5 && Number.isNaN(numero('')));
    for (const t of T.values()) { [0, ...(temEx(t) ? [1] : [])].forEach(i => { aula = t.id; passo = i; telaTopico(t.id); $$('#tela details').forEach(d => { d.open = true; }); if (/NaN|undefined|\[object|>0</.test($('#tela').innerText)) erros.push(t.id + ' ' + i + ': texto quebrado'); if ($('#tela').scrollWidth > $('#tela').clientWidth + 1) erros.push(t.id + ' ' + i + ': rola para o lado'); }); if (!fontes(t).length && t.m.id !== 'eti') erros.push(t.id + ': sem fonte'); } passo = 0; aula = '';
    for (let i = 0; i < 40; i++) { docs = P.documentos(Math.random, i % 4 === 0); if (docs.erro) ve('erro plantado é aceito', acerto(docs.onde, docs.erro)); telaDocumentos({ ok: true }); }
    aula = ''; telaTopico('bas-mapa'); ve('a aula tem pergunta, dois negócios, regra e inglês', $$('.dois>div').length === 2 && $$('.topico .serve').length === 1 && $$('.resumo li').length === 2 && !!$('.en') && !!$('.rs')); A.ver('bas-mapa'); ve('a resposta aparece', !!$('#lembra .resp'));
    for (const id of B) { aula = ''; telaTopico(id); ve('vídeo e fonte à vista, sem gaveta: ' + id, $$('.fts a, .fts .fa').length > 0 && $$('.fts a, .fts .fa').every(x => !x.closest('details') && x.getClientRects().length)); }
    telaTopico('log-exportar'); for (const k of Object.keys(window.Palavras)) { A.palavra(k, null); ve('palavra com vídeo: ' + k, /youtube\.com\/watch\?v=[\w-]{11}$/.test($('#pal a')?.href || '')); } A.passo(1); ve('os exercícios abrem', !!$('.opc') && !$('#lembra')); A.passo(0); ve('volta para a aula', !!$('#lembra'));
    VK.teste(ve); PN.teste(ve); IN.teste(ve);
    ve('abrir aula não guarda progresso', localStorage.getItem(CH) === JSON.stringify(novo()));
    ve('nada abre o Claude', !document.documentElement.innerHTML.includes('claude:' + '//')); ve('notícia filtrada', lerFeed('x', '<rss><item><title>Exportações de arroz sobem</title><link>https://www.canalrural.com.br/a/</link><pubDate>Sat, 26 Dec 2026 10:00:00 +0000</pubDate></item><item><title>Incêndio em Porto Belo</title><link>https://www.canalrural.com.br/b/</link><pubDate>Sat, 26 Dec 2026 10:00:00 +0000</pubDate></item><item><title>Dólar cai</title><link>javascript:1</link><pubDate>Sat, 26 Dec 2026 10:00:00 +0000</pubDate></item></rss>').length === 1);
    // o embarque inteiro: a pior sequência, a melhor, e desfazer
    for (const melhor of [false, true]) for (const d of [0, 1]) { S.emb = { d, r: [] }; guardar(CH, S); const fecha = telaEmbarque(); EB.passos.forEach((p, i) => { A.emb(melhor ? p.b : (p.b + 1) % 3); if (/NaN|undefined|\[object|=>/.test($('#tela').innerText)) erros.push('embarque ' + i + ': texto quebrado'); if ($('#tela').scrollWidth > $('#tela').clientWidth + 1) erros.push('embarque ' + i + ': rola para o lado'); }); if (melhor) ve('embarque perfeito', EB.conta(d, S.emb.r).ganho === EB.melhor && /profissional/.test($('#vez').innerText)); A.embvolta(); ve('embarque desfaz', S.emb.r.length === 8 && $$('#vez .opc').length === 3); fecha(); } S = novo(); guardar(CH, S);
    // tocar numa pilha escolhe a etapa e nunca troca de tela
    location.hash = '#estudar'; const chega = async () => { for (let k = 0; k < 40 && !cena?.onde(0); k++) await espera(50); }; await espera(60); await chega(); const h0 = location.hash; for (let i = TR.length - 1; i >= 0; i--) { await chega(); const [px, py] = cena.onde(i), cv = $('.mar canvas'), r = cv.getBoundingClientRect(); cv.dispatchEvent(new MouseEvent('click', { clientX: r.left + px, clientY: r.top + py })); if (innerWidth < 900) { await espera(60); ve('pilha ' + (i + 1) + ' abre a lista', location.hash === '#estudar/' + (i + 1) && !!$('.casa.lista [data-e="grupo:e' + i + '"][aria-expanded=true]')); location.hash = h0; await espera(60); } else ve('pilha ' + (i + 1) + ' escolhe a etapa', sel === i && location.hash === h0 && aberto.has('e' + i)); } ve('tela inicial só com o navio', !$('.casa .mar').innerText.trim());
    // quem abre do zero não vê uso de outra pessoa
    S.ini = dia(); filtro = 'mudou'; telaNovidades(); ve('sem histórico antes de começar', !$$('#tela details').length && /Nada mudou desde/.test($('#tela').innerText)); S.ini = '2026-01-01'; telaNovidades(); ve('quem já usava vê o histórico', $$('#tela details').length > 5);
    docs = null; await N.carregar(); for (const p of P.classificar) ve('gabarito existe na tabela: ' + p[0], N.achar(N.so(p[1])).length > 0);
    for (const c of ['64041100', '72083700', '87034000', '22042100']) { await telaNcm(c); await espera(20); if (/NaN|undefined/.test($('#tela').innerText)) erros.push(c + ': texto quebrado'); if ($('#tela').scrollWidth > $('#tela').clientWidth + 1) erros.push(c + ': rola para o lado'); }
    [CH, CD].forEach((k, i) => (antes[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, antes[i]))); S = disco(CH, novo()); D = disco(CD, { com: {} }); return erros;
  }
  return { abrir, toque, escreve, teste, ocupado: () => ocupado, quieto: v => { mudo = v; }, rotas: () => [...VK.rotas(), ...PN.rotas(), ...IN.rotas(), 'estudar', 'praticar', 'hoje', 'hoje/novidades', ...[...Object.keys(PR), 'metodo', 'dia', 'dia/40'].map(k => 'p/' + k), ...Object.keys(P.contas).map(k => 'p/contas/' + k), ...T.keys()].map(k => (T.has(k) ? 't/' + k : k)) };
};
