// O navio, em dois usos. No simulador, cada pilha é um tipo de custo e cada contêiner vale a mesma quantia.
// Em Matérias, cada pilha é uma etapa e cada contêiner é uma aula, de baixo para cima.
// Olhar de fotos noturnas de porto (Felixstowe, Antuérpia): casco quase preto, luz de sódio e reflexo comprido na água.
window.Cena = function (cv, aoTocar, op) {
  'use strict';
  const x = cv.getContext('2d'), parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const COR = { mercadoria: [230, 220, 200], caminho: [31, 159, 176], tributos: [217, 54, 31], chegada: [196, 150, 16] };
  const COLS = 14, BASE = 42, VAO = .34, ORDEM = ['mercadoria', 'caminho', 'tributos', 'chegada']; // a mercadoria ocupa sempre 3 andares: o que passa disso é custo
  const acaso = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  let W = 0, H = 0, pos = 0, blocos = [], alturas = [], marcado = '', geo = null, quadro = 0, viva = true, tAnt = 0, modo = 'mar', grupos = [], etapas = null, sel = -1, passa = -1, trole = null, carga = 1;

  function medir() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); pedir(); }
  function carregar(parcelas) {
    const merc = parcelas.filter(p => p.grupo === 'mercadoria').reduce((s, p) => s + p.valor, 0), total = parcelas.reduce((s, p) => s + p.valor, 0);
    const cada = Math.max(merc / BASE, total / 100) || 1, livre = COLS - VAO * 3; blocos = []; let soma = 0;
    // na ordem da viagem dentro de cada tipo, para a pilha crescer de baixo para cima
    for (const g of ORDEM) for (const p of parcelas.filter(p => p.grupo === g).sort((a, b) => a.etapa - b.etapa)) { soma += p.valor; const ate = Math.round(soma / cada); while (blocos.length < ate) blocos.push({ id: p.id, grupo: g, etapa: p.etapa }); }
    const n = ORDEM.map(g => blocos.filter(b => b.grupo === g).length); let alto = 3; while (n.reduce((s, k) => s + Math.ceil(k / alto), 0) > livre && alto < 40) alto++;
    const cols = n.map(k => Math.ceil(k / alto)), usa = cols.reduce((s, k) => s + k, 0) + VAO * (cols.filter(Boolean).length - 1); let x0 = (COLS - usa) / 2, k = 0; grupos = [];
    ORDEM.forEach((g, i) => { if (!n[i]) return; for (let j = 0; j < n[i]; j++, k++) { blocos[k].col = x0 + j % cols[i]; blocos[k].lin = Math.floor(j / cols[i]); } grupos.push({ g, col: x0, larg: cols[i], alto: Math.ceil(n[i] / cols[i]) }); x0 += cols[i] + VAO; });
    while (alturas.length < blocos.length) alturas.push(0); alturas.length = blocos.length; pedir(); return cada;
  }
  // as etapas do estudo: lista de aulas por etapa, cada uma { id, on }. A que acabou de ser aprendida desce do guindaste
  function trilha(lista, chegou) { etapas = lista; pos = 1.08; alturas = []; lista.flat().forEach(a => alturas.push(a.on && a.id !== chegou ? 1 : 0)); pedir(); }
  // no modo claro a mesma cena acontece de dia: céu e água claros, sem lâmpada nem reflexo dela
  let dia = false;
  const rgb = (c, k, a = 1) => `rgba(${c.map(v => Math.min(255, v * k) | 0).join(',')},${a})`;
  function luz(px, py, r, a, c = '255,190,90') { if (dia) return; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  function reflexo(px, agua, a, t, larg = 3) { if (dia) return; const h = (H - agua) * .8; for (let i = 0; i < 9; i++) { const y = agua + 3 + i * h / 9, o = parado ? 0 : Math.sin(t * 1.3 + i * 1.7 + px) * (1 + i * .5); x.fillStyle = `rgba(255,186,84,${a * (1 - i / 10)})`; x.fillRect(px - larg / 2 + o - i * .4, y, larg + i * .8, h / 13); } }

  function guindaste(px, agua, h, t) {
    x.strokeStyle = dia ? '#8fa0ab' : '#4a3f2b'; x.lineWidth = 2; const w = h * .3, topo = agua - h, viga = topo + h * .28; x.beginPath();
    x.moveTo(px, agua); x.lineTo(px, viga); x.moveTo(px + w, agua); x.lineTo(px + w, viga); x.moveTo(px, agua - h * .3); x.lineTo(px + w, agua - h * .3); x.lineTo(px, viga); x.lineTo(px + w, viga);
    x.moveTo(px - h * .75, viga); x.lineTo(px + w + h * .3, viga); x.moveTo(px - h * .75, viga + 5); x.lineTo(px + w + h * .3, viga + 5);
    for (let i = 0; i < 12; i++) { const a = px - h * .75 + i * (h * 1.35) / 12; x.moveTo(a, viga + 5); x.lineTo(a + h * .056, viga); }
    x.moveTo(px + w * .5, topo); x.lineTo(px - h * .7, viga); x.moveTo(px + w * .5, topo); x.lineTo(px + w + h * .28, viga); x.moveTo(px + w * .5, topo); x.lineTo(px + w * .5, viga); x.stroke();
    [[px - h * .5, viga + 6], [px + w * .5, viga + 6], [px + w, agua - h * .3]].forEach(([a, b], i) => { luz(a, b, h * .2, .5); x.fillStyle = '#ffe2a6'; x.fillRect(a - 1.5, b - 1.5, 3, 3); if (i) reflexo(a, agua, .28, t); });
    x.fillStyle = '#e0402a'; x.fillRect(px + w * .5 - 1.5, topo - 2, 3, 3);
  }
  function terra(cx, larg, agua, sem, t) { // cidade ao longe, em pontos de luz
    x.fillStyle = dia ? '#b7c4cb' : '#0b0a08'; x.fillRect(cx - larg / 2, agua - 7, larg, 7); if (dia) { for (let i = 0; i < 46; i++) { const h = 6 + Math.pow(acaso(i * 3 + sem), 3) * H * .1; x.fillStyle = i % 2 ? '#c6d1d7' : '#bccad1'; x.fillRect(cx - larg / 2 + acaso(i + sem) * larg, agua - h, 8 + acaso(i * 7) * 16, h); } return; }
    for (let i = 0; i < 46; i++) { const a = cx - larg / 2 + acaso(i + sem) * larg, b = agua - 4 - Math.pow(acaso(i * 3 + sem), 3) * H * .13; x.fillStyle = `rgba(255,${190 + acaso(i) * 50 | 0},${110 + acaso(i * 7) * 90 | 0},${.35 + acaso(i * 5) * .6})`; x.fillRect(a, b, 2, 2); if (i % 6 === 0) reflexo(a, agua, .13, t, 2); }
  }
  function predio(cx, agua, w, h, aberta, t) {
    x.fillStyle = dia ? '#a9b8c0' : '#12100c'; x.fillRect(cx - w / 2, agua - h, w, h); x.strokeStyle = dia ? '#81929c' : '#5b4c30'; x.lineWidth = 1.5; x.beginPath();
    if (aberta) { x.moveTo(cx - w / 2, agua - h); x.lineTo(cx + w / 2, agua - h); x.stroke(); const pw = w * .34, ph = h * .62, g = x.createLinearGradient(0, agua - ph, 0, agua); g.addColorStop(0, '#ffdf9c'); g.addColorStop(1, '#b8741c'); luz(cx, agua - ph * .4, w * .6, .42); x.fillStyle = g; x.fillRect(cx - pw / 2, agua - ph, pw, ph); reflexo(cx, agua, .5, t, pw * .6); }
    else { const n = 5; for (let i = 0; i < n; i++) { const a = cx - w / 2 + i * w / n; x.moveTo(a, agua - h); x.lineTo(a, agua - h * 1.28); x.lineTo(a + w / n, agua - h); } x.stroke(); for (let i = 0; i < n * 2; i++) { x.fillStyle = i % 3 === 1 ? '#5d4720' : '#ffcf7d'; x.fillRect(cx - w / 2 + 8 + i * (w - 12) / (n * 2), agua - h * .62, (w / n) * .28, h * .2); } luz(cx, agua - h * .5, w * .55, .22); reflexo(cx - w * .25, agua, .25, t); reflexo(cx + w * .2, agua, .25, t); }
  }

  // caminhão à noite: a mesma pilha, em cima de uma carreta, com asfalto no lugar da água
  function estrada(agua, t) {
    const g = x.createLinearGradient(0, agua, 0, H); g.addColorStop(0, dia ? '#aab4ba' : '#17150f'); g.addColorStop(1, dia ? '#dfe5e8' : '#050504'); x.fillStyle = g; x.fillRect(0, agua, W, H - agua); x.fillStyle = 'rgba(255,205,130,.35)'; x.fillRect(0, agua, W, 1.2);
    const y = agua + (H - agua) * .3, vao = 90; for (let i = -1; i < W / vao + 2; i++) { x.fillStyle = 'rgba(246,226,180,.55)'; x.fillRect(i * vao - (pos * 700 + (parado ? 0 : t * 30)) % vao, y, 46, 3); }
  }
  function carreta(x0, L, agua, conves, ch, cw, px) {
    const fim = px + cw * COLS, r = ch * .62, chao = agua + r * .5, cx = fim + cw * .35, cl = L - (cx - x0) - 2, alt = ch * 3.5;
    x.fillStyle = '#26221b'; x.fillRect(px - 4, conves, fim - px + cw * .5, ch * .34); x.fillStyle = 'rgba(255,200,110,.6)'; x.fillRect(px - 4, conves, fim - px + cw * .5, 1.4);
    x.fillStyle = '#d8cbb0'; x.beginPath(); x.moveTo(cx, chao - r); x.lineTo(cx, chao - r - alt); x.lineTo(cx + cl * .55, chao - r - alt); x.lineTo(cx + cl * .82, chao - r - alt * .52); x.lineTo(cx + cl, chao - r - alt * .46); x.lineTo(cx + cl, chao - r); x.fill();
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(cx, chao - r - alt, cl * .14, alt); x.fillStyle = '#ffb83d'; x.beginPath(); x.moveTo(cx + cl * .32, chao - r - alt * .9); x.lineTo(cx + cl * .52, chao - r - alt * .9); x.lineTo(cx + cl * .74, chao - r - alt * .54); x.lineTo(cx + cl * .32, chao - r - alt * .54); x.fill();
    luz(cx + cl, chao - r * 1.5, ch * 3.4, .75, '255,225,160'); x.fillStyle = '#fff0c4'; x.fillRect(cx + cl - 4, chao - r * 1.7, 5, 6); luz(px - 4, conves + ch * .2, 16, .8, '255,70,50');
    [px + cw * .7, px + cw * 1.9, px + cw * 3.1, fim - cw * 1.7, fim - cw * .5, cx + cl * .72].forEach(a => { x.fillStyle = '#0a0a09'; x.beginPath(); x.arc(a, chao - r * .6, r, 0, 7); x.fill(); x.strokeStyle = '#6b5a38'; x.lineWidth = 1.4; x.stroke(); x.fillStyle = '#b5a98f'; x.beginPath(); x.arc(a, chao - r * .6, r * .34, 0, 7); x.fill(); });
  }
  function desenhar(ms) {
    quadro = 0; if (!viva || !W) return; const t = ms / 1000, dt = Math.min(.05, t - tAnt || .016); tAnt = t;
    const largo = W > 620, agua = H * (etapas && H > W * 1.1 ? .66 : largo ? .735 : .715), vao = Math.min(W * 1.15, 900), mundo = e => W / 2 + (e - pos) * vao;
    dia = document.documentElement.classList.contains('claro'); x.fillStyle = dia ? '#fff' : '#000'; x.fillRect(0, 0, W, H);
    const h = x.createLinearGradient(0, agua - H * .35, 0, agua); h.addColorStop(0, dia ? 'rgba(214,232,240,0)' : 'rgba(60,34,8,0)'); h.addColorStop(1, dia ? '#d6e8f0' : `rgba(74,42,10,${.75 - .45 * Math.max(0, 1 - Math.abs(pos - 2))})`); x.fillStyle = h; x.fillRect(0, agua - H * .35, W, H * .35);
    const g = x.createLinearGradient(0, agua, 0, H); g.addColorStop(0, dia ? '#a5c8d4' : '#0d1214'); g.addColorStop(1, dia ? '#fff' : '#000'); x.fillStyle = g; x.fillRect(0, agua, W, H - agua);
    const deCaminhao = modo === 'terra'; if (deCaminhao) estrada(agua, t);
    const noMar = Math.max(0, 1 - Math.abs(pos - 2) * 1.2); if (!dia) for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(235,240,240,${noMar * acaso(i) * .7})`; x.fillRect(acaso(i * 3) * W, acaso(i * 9) * agua * .8, 1.4, 1.4); }
    terra(mundo(.45), vao * 1.9, agua, 3, t); terra(mundo(3.55), vao * 1.9, agua, 90, t);
    const gh = Math.min(H * .46, 300);
    predio(mundo(0) - Math.min(W * .3, 330), agua, Math.min(W * .4, 270), H * .13, false, t);
    if (etapas) x.globalAlpha = .4; // o fundo recua para as pilhas aparecerem
    if (!deCaminhao) [.72, 1.08, 1.4].forEach(e => guindaste(mundo(e), agua, gh, t)); if (!deCaminhao) [2.75, 3.08, 3.42].forEach(e => guindaste(mundo(e), agua, gh, t));
    predio(mundo(4) + Math.min(W * .3, 330), agua, Math.min(W * .44, 320), H * .17, true, t);

    x.globalAlpha = 1;

    // navio
    const L = Math.min(W * .94, 900), cw = L * .745 / COLS, ch = cw * .46, bal = parado ? 0 : deCaminhao ? 0 : Math.sin(t * .9) * (1 + noMar * 3), x0 = (W - L) / 2, conves = agua - ch * 1.15 + bal, px = x0 + L * (deCaminhao ? .03 : .175);
    geo = { px, conves, cw, ch };
    if (deCaminhao) carreta(x0, L, agua, conves, ch, cw, px); else {
    const cg = x.createLinearGradient(0, conves, 0, agua + 8); cg.addColorStop(0, '#2a2620'); cg.addColorStop(.3, '#14120f'); cg.addColorStop(1, '#0a0908');
    x.fillStyle = cg; x.beginPath(); x.moveTo(x0 + L * .012, conves); x.lineTo(x0 + L * .925, conves); x.quadraticCurveTo(x0 + L * .95, conves - ch * .45, x0 + L, conves - ch * .62); x.quadraticCurveTo(x0 + L * .97, agua, x0 + L * .945, agua + 9); x.lineTo(x0 + L * .03, agua + 9); x.quadraticCurveTo(x0 + L * .008, agua - 2, x0 + L * .012, conves); x.fill();
    x.fillStyle = '#7d2216'; x.beginPath(); x.moveTo(x0 + L * .018, agua + 2); x.lineTo(x0 + L * .957, agua + 2); x.lineTo(x0 + L * .945, agua + 9); x.lineTo(x0 + L * .03, agua + 9); x.fill();
    x.strokeStyle = 'rgba(255,200,110,.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(x0 + L * .012, conves); x.lineTo(x0 + L * .925, conves); x.quadraticCurveTo(x0 + L * .95, conves - ch * .45, x0 + L, conves - ch * .62); x.stroke();
    // casa de comando
    const bw = L * .1, bh = ch * 6.6, bx = x0 + L * .045; luz(bx + bw / 2, conves - bh * .55, bh * .9, .2); x.fillStyle = '#d8cbb0'; x.fillRect(bx, conves - bh, bw, bh); x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(bx, conves - bh, bw * .22, bh); x.fillStyle = '#efe3c8'; x.fillRect(bx - bw * .16, conves - bh, bw * 1.32, bh * .1);
    for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) { x.fillStyle = acaso(a * 5 + b) > .3 ? '#ffb83d' : '#5a4a2c'; x.fillRect(bx + bw * (.14 + b * .21), conves - bh * (.84 - a * .14), bw * .12, bh * .055); }
    x.strokeStyle = '#b5a98f'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx + bw * .5, conves - bh); x.lineTo(bx + bw * .5, conves - bh * 1.2); x.stroke(); luz(bx + bw * .5, conves - bh * 1.2, 18, .9, '255,90,60'); x.fillStyle = '#ff6a4a'; x.fillRect(bx + bw * .5 - 2, conves - bh * 1.2 - 2, 4, 4);
    }

    let mexe = false; if (etapas) { pilhas(L, agua, conves, px, cw, bal, t, dt); if (!parado) pedir(); return; }
    // contêineres: sobem a bordo na parada em que o custo aparece
    const soma = {}; const porEt = {};
    blocos.forEach(b => { porEt[b.etapa] = (porEt[b.etapa] || 0) + 1; });
    blocos.forEach((b, i) => {
      const k = soma[b.etapa] = (soma[b.etapa] || 0) + 1, quando = b.etapa === 0 ? -1 : b.etapa - .62 + .6 * k / porEt[b.etapa], alvo = pos >= quando - .001 ? 1 : 0;
      const v = alturas[i]; if (v !== alvo) { alturas[i] = parado || Math.abs(alvo - v) < .004 ? alvo : v + (alvo - v) * Math.min(1, dt * (alvo ? 7 : 11)); mexe = true; }
      const a = alturas[i], { col, lin } = b; if (a < .01) return; const bx2 = px + col * cw, by = conves - (lin + 1) * ch - (1 - a) * H * .3, c = COR[b.grupo], tom = .8 + acaso(i * 13) * .28, apaga = marcado && marcado !== b.id ? .3 : 1;
      x.globalAlpha = Math.min(1, a * 1.6); x.fillStyle = rgb(c, tom * apaga); x.fillRect(bx2 + .75, by + .75, cw - 1.5, ch - 1.5);
      x.fillStyle = `rgba(0,0,0,${b.grupo === 'mercadoria' ? .16 : .26})`; const n = Math.max(4, cw / 6 | 0); for (let j = 1; j < n; j++) x.fillRect(bx2 + j * cw / n, by + 2.5, Math.max(1, cw / n * .35), ch - 5);
      x.fillStyle = `rgba(255,224,160,${.5 * apaga})`; x.fillRect(bx2 + .75, by + .75, cw - 1.5, 1.3); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(bx2 + .75, by + ch - 2.4, cw - 1.5, 1.6);
      if (lin < 3 && !deCaminhao) { x.globalAlpha = .16 * a * apaga; x.fillStyle = rgb(c, 1); x.fillRect(bx2 + 2 + (parado ? 0 : Math.sin(t * 1.5 + lin + col) * 2), agua + 14 + lin * (H - agua) * .1, cw - 4, (H - agua) * .045); }
      x.globalAlpha = 1;
    });
    nomes(px, conves, cw, ch, porEt);
    if (!deCaminhao) for (let i = 0; i < 26; i++) { const y = agua + 10 + acaso(i) * (H - agua), a = (acaso(i * 3) * W * 1.3 + (parado ? 0 : t * 5) - pos * vao * .5 % W + W * 3) % (W * 1.2) - W * .1; x.fillStyle = `rgba(${dia ? '255,255,255' : '255,205,130'},${(dia ? .3 : .05) + acaso(i * 11) * .08})`; x.fillRect(a, y, 18 + acaso(i * 7) * 46, 1); }
    if (!parado || mexe) pedir();
  }
  const letra = p => { x.font = `${p} ${W > 620 ? 15 : 14}px Texto, sans-serif`; };
  // o nome em cima de cada pilha; com uma parcela escolhida, só o nome e o valor dela
  function nomes(px, conves, cw, ch) {
    if (!op.nome) return; const alvo = marcado && blocos.find(b => b.id === marcado), postos = []; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const L = grupos.map(g => ({ ...g, ate: Math.max(0, ...blocos.map((b, i) => (b.grupo === g.g && alturas[i] > .5 ? b.lin + 1 : 0))), a: px + g.col * cw, b: px + (g.col + g.larg) * cw })).filter(g => g.ate);
    // o nome sobe até não cobrir nem pilha vizinha nem outro nome
    [...L].sort((p, q) => q.ate - p.ate).forEach(g => {
      if (alvo && alvo.grupo !== g.g) return; const [n, v] = op.nome(g.g, alvo ? alvo.id : ''), cheio = alvo || W > 620, h = cheio ? 36 : 18; letra('600'); const w = Math.max(x.measureText(n).width, cheio ? x.measureText(v).width : 0), cx = Math.min(W - w / 2 - 6, Math.max(w / 2 + 6, (g.a + g.b) / 2)), e = cx - w / 2 - 5, d = cx + w / 2 + 5;
      let y = conves - Math.max(...L.filter(o => o.a < d && o.b > e).map(o => o.ate)) * ch - 9; for (let k = 0; k < 4; k++) postos.forEach(o => { if (o.e < d && o.d > e && y > o.y - o.h && y - h < o.y) y = o.y - o.h - 3; }); postos.push({ e, d, y, h });
      if (y - h > conves - (g.ate + 1) * ch - 50 === false) { x.strokeStyle = dia ? 'rgba(15,20,25,.35)' : 'rgba(255,255,255,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, y + 5); x.lineTo(cx, conves - g.ate * ch - 3); x.stroke(); }
      x.fillStyle = dia ? '#0f1419' : '#fff'; if (cheio) { x.fillText(n, cx, y - 18); letra('500'); x.fillText(v, cx, y); } else x.fillText(n, cx, y);
    });
  }
  // seis pilhas de aulas e o guindaste segurando a próxima da etapa escolhida
  function pilhas(L, agua, conves, px, cw, bal, t, dt) {
    const S = etapas.length, tudo = cw * COLS, passo = tudo / S, larg = passo * .86, max = Math.max(...etapas.map(e => e.length)), alto = Math.min(larg * (H > W * 1.1 ? .62 : .5), agua * .62 / max), topo = conves - max * alto; geo = { px, passo, topo: topo - 60, fundo: agua + 14, S };
    const caixa = (a, b, c, k, br) => { x.fillStyle = rgb(c, k); x.fillRect(a, b + 1, larg, alto - 2); x.fillStyle = 'rgba(0,0,0,.26)'; const n = Math.max(5, larg / 9 | 0); for (let j = 1; j < n; j++) x.fillRect(a + j * larg / n, b + 3, Math.max(1, larg / n * .32), alto - 6); x.fillStyle = `rgba(255,236,200,${br})`; x.fillRect(a, b + 1, larg, 1.4); };
    let n = 0; etapas.forEach((e, s) => {
      const a = px + s * passo + (passo - larg) / 2, on = s === (passa >= 0 ? passa : sel), calma = sel < 0 && passa < 0, prox = e.findIndex(q => !q.on);
      e.forEach((q, i) => {
        const k = n++, y = conves - (i + 1) * alto; if (q.on && alturas[k] < 1) alturas[k] = parado || alturas[k] > .996 ? 1 : alturas[k] + (1 - alturas[k]) * Math.min(1, dt * 3.4);
        if (!q.on || alturas[k] < 1) { x.strokeStyle = on ? 'rgba(246,242,234,.85)' : 'rgba(200,192,176,.42)'; x.lineWidth = 1; x.strokeRect(a + .5, y + 1.5, larg - 1, alto - 3); }
        if (q.on && dia && !on && !calma) { x.fillStyle = '#fff'; x.fillRect(a, y + 1, larg, alto - 2); } x.globalAlpha = dia && !on && !calma ? .42 : 1; if (q.on) caixa(a, y - (1 - alturas[k]) * (H * .3), COR.caminho, (calma || on ? .9 + acaso(k * 13) * .26 : dia ? .9 : .62), calma || on ? .6 : .25); x.globalAlpha = 1;
      });
            if (on) { x.fillStyle = dia ? '#8a5a00' : '#ffc25a'; x.fillRect(a, conves + 5, larg, 3); }
      if (s === sel && prox >= 0) {
        // o trole corre até a pilha escolhida; a carga balança e desce até quase encostar no lugar dela
        const alvo = a; if (trole === null || parado) { trole = alvo; carga = 1; } else { const d = alvo - trole; trole += d * Math.min(1, dt * 5); carga += ((Math.abs(d) < 3 ? 1 : 0) - carga) * Math.min(1, dt * 5); }
        const viga = topo - Math.max(34, alto * 2), lugar = conves - (e.length + 1) * alto - 8 - (1 - carga) * alto * .8, dx = parado ? 0 : Math.sin(t * 1.4) * 2.5 + (alvo - trole) * .06, q = trole - dx, m = trole + larg / 2;
        x.strokeStyle = '#6b5a38'; x.lineWidth = 2; x.beginPath(); x.moveTo(px - 8, viga); x.lineTo(px + tudo + 8, viga); x.moveTo(px - 8, viga + 5); x.lineTo(px + tudo + 8, viga + 5); x.stroke(); x.fillStyle = '#d8cbb0'; x.fillRect(m - 12, viga - 3, 24, 9);
        x.strokeStyle = 'rgba(230,220,200,.8)'; x.lineWidth = 1; x.beginPath(); x.moveTo(m - 8, viga + 6); x.lineTo(q + 5, lugar); x.moveTo(m + 8, viga + 6); x.lineTo(q + larg - 5, lugar); x.stroke();
        luz(q + larg / 2, lugar + alto / 2, larg * .9, .3); caixa(q, lugar, [255, 194, 90], 1, .8); if (alto > 15) { letra('700'); x.fillStyle = '#000'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,194,90,.92)'; x.fillRect(q + larg / 2 - 11, lugar + 2, 22, alto - 4); x.fillStyle = '#000'; x.fillText(s + 1, q + larg / 2, lugar + alto / 2 + 1); x.textBaseline = 'alphabetic'; }
      }
    });
    // o nome vem por último, em placa cheia: nenhum contêiner nem guindaste passa por cima dele
    if (passa >= 0 && etapas[passa] && op.rotulo) {
      const t = `${passa + 1}. ${op.rotulo(passa)}`; x.font = '600 17px Texto, sans-serif'; const w = x.measureText(t).width + 32, h = 40, meio = px + (passa + .5) * passo, e = Math.min(W - w - 8, Math.max(8, meio - w / 2)), y = Math.max(8, conves - etapas[passa].length * alto - h - 14);
      x.fillStyle = dia ? '#0f1419' : '#f6f2ea'; x.beginPath(); x.roundRect(e, y, w, h, 12); x.moveTo(meio - 8, y + h - 1); x.lineTo(meio + 8, y + h - 1); x.lineTo(meio, y + h + 8); x.fill();
      x.fillStyle = dia ? '#fff' : '#0f1419'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, e + w / 2, y + h / 2 + 1); x.textBaseline = 'alphabetic';
    }
  }
  // qual pilha está debaixo do dedo. Na pilha inteira, para não exigir mira
  function achar(mx, my) {
    if (!geo) return null; if (etapas) { const s = Math.floor((mx - geo.px) / geo.passo); return s >= 0 && s < geo.S && my > geo.topo && my < geo.fundo ? s : null; }
    const c = (mx - geo.px) / geo.cw, l = (geo.conves - my) / geo.ch, g = grupos.find(g => c >= g.col - VAO / 2 && c < g.col + g.larg + VAO / 2); if (!g || l < 0 || l > g.alto + 2.5) return null;
    const perto = blocos.map((b, i) => ({ b, i })).filter(o => o.b.grupo === g.g && alturas[o.i] > .5).sort((a, b) => Math.hypot(a.b.col + .5 - c, a.b.lin + .5 - l) - Math.hypot(b.b.col + .5 - c, b.b.lin + .5 - l))[0]; return perto ? perto.b.id : null;
  }
  function pedir() { if (!quadro && viva) quadro = requestAnimationFrame(desenhar); }
  const ro = new ResizeObserver(medir); ro.observe(cv);
  const onde = e => { const r = cv.getBoundingClientRect(); return achar(e.clientX - r.left, e.clientY - r.top); };
  cv.onclick = e => { const a = onde(e); if (a !== null) aoTocar(a); else if (!etapas) aoTocar(''); };
  cv.onmousemove = e => { const a = onde(e); cv.style.cursor = a === null ? 'default' : 'pointer'; if (etapas) { passa = a ?? -1; pedir(); } }; cv.onmouseleave = () => { passa = -1; pedir(); };
  medir();
  return { modo(m) { modo = m; pedir(); }, carregar, etapas: trilha, escolher(i) { sel = i; pedir(); }, onde: i => (geo && etapas ? [geo.px + (i + .5) * geo.passo, geo.conves ?? geo.fundo - 40] : null), ir(p) { pos = p; pedir(); }, marcar(id) { marcado = id; pedir(); }, fim() { viva = false; ro.disconnect(); cancelAnimationFrame(quadro); }, conta: () => ({ blocos: blocos.length, misturado: grupos.some((g, i) => i && g.col < grupos[i - 1].col + grupos[i - 1].larg), grupos: grupos.length, aBordo: alturas.filter(a => a > .5).length }) };
};
