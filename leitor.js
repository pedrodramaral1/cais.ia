// O leitor: abre o documento da fonte na página citada, com o trecho marcado, sem sair do Cais.
// Só funciona neste computador: paginas/ é gerada por leitor.py e não vai para o site. Sem ela, a fonte continua como link.
window.Leitor = (() => {
  const P = () => window.Paginas, $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tem = (k, pg) => { const d = P()?.docs[k]; return !!d && pg <= d.n && (!d.p || d.p.includes(pg)); };
  // disciplinas dos documentos citados por estas fontes, cada uma com o arquivo para baixar
  const pastas = ks => Object.entries(P()?.pastas || {}).filter(([, p]) => p.k.some(k => ks.includes(k))).map(([n, p]) => ({ nome: n.replace(/^\S+ /, ''), z: p.z, mb: p.mb }));
  const baixar = (ks, so) => pastas(ks).filter((p, i, l) => !so || p.nome.includes(so) || !l.some(x => x.nome.includes(so))).map(p => `<a class="pil" href="${esc(p.z)}" download>Baixar material de ${esc(p.nome)} (${p.mb} MB)</a>`).join('');
  let o = null, n = 1, grande = false;
  const ico = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function pinta() {
    const d = P().docs[o.k], m = n === o.pg ? P().marcas[`${o.a}|${o.k}|${o.pg}`] || [] : [], nome = o.slide ? 'Slide' : 'Página';
    $('#lt-onde').textContent = `${nome} ${n} de ${d.n}`; $('#lt-ler').hidden = n !== o.pg; $('#lt-volta').hidden = n === o.pg;
    $('#lt-ant').disabled = !tem(o.k, n - 1); $('#lt-prox').disabled = !tem(o.k, n + 1);
    const f = $('#lt-folha'), g = new Image(), de = n; f.classList.add('indo'); f.classList.toggle('grande', grande); $('#lt-zoom').textContent = grande ? 'Diminuir' : 'Aumentar'; $('#lt-zoom').setAttribute('aria-pressed', grande);
    const mostra = (...x) => { if (de !== n || f !== $('#lt-folha')) return; f.replaceChildren(...x); f.classList.remove('indo'); const c = $('#lt-meio'), a = f.querySelector('mark'); c.scrollTop = 0; c.scrollLeft = 0; if (a) { const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); c.scrollTop = r.top - q.top - q.height * .22; c.scrollLeft = r.left - q.left - 16; } };
    const marca = ([a, b, c, e]) => { const x = document.createElement('mark'); x.style.cssText = `left:${a * 100}%;top:${b * 100}%;width:${(c - a) * 100}%;height:${(e - b) * 100}%`; return x; };
    g.alt = `${nome} ${n} de ${o.nome}`; g.onload = () => mostra(g, ...m.map(marca));
    g.onerror = () => mostra('Esta página não abriu. Usa o botão Abrir o arquivo.'); g.src = `paginas/${o.k}/${n}.webp`;
  }
  const vai = i => { if (o && tem(o.k, i)) { n = i; pinta(); } };
  function fechar() { const d = $('#leitor'); if (d?.open) d.close(); }
  function abrir(f) {
    o = f; n = f.pg; grande = false; let d = $('#leitor');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'leitor'; d.setAttribute('aria-labelledby', 'lt-nome'); document.body.append(d);
      d.addEventListener('click', e => { const b = e.target.closest('[data-lt]'); if (!b) return; ({ x: fechar, ant: () => vai(n - 1), prox: () => vai(n + 1), volta: () => vai(o.pg), zoom: () => { grande = !grande; pinta(); } })[b.dataset.lt](); });
      d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vai(n - 1); if (e.key === 'ArrowRight') vai(n + 1); });
      addEventListener('hashchange', fechar);
    }
    d.innerHTML = `<header><div><h2 id="lt-nome">${esc(f.nome)}</h2><small id="lt-onde" role="status"></small></div><button class="lt-x" data-lt="x" aria-label="Fechar">${ico('M6 6l12 12M18 6L6 18')}</button></header>
      <p id="lt-ler">${esc(f.ler)}</p><div id="lt-meio" tabindex="0" aria-label="Página do documento"><div id="lt-folha"></div></div>
      <footer><button class="pil" id="lt-ant" data-lt="ant">Anterior</button><button class="pil" id="lt-prox" data-lt="prox">Próxima</button><button class="pil" id="lt-volta" data-lt="volta">Voltar ao trecho</button><button class="pil" id="lt-zoom" data-lt="zoom"></button><a class="pil" href="${esc(f.u)}" target="_blank" rel="noopener">Abrir o arquivo</a></footer>`;
    d.showModal(); pinta();
  }
  return { tem, abrir, baixar };
})();
