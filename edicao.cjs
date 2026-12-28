// Edição diária de Notícias: confere e grava. Dono das regras do formato; testar-novidades.cjs usa as mesmas.
// Uso: node edicao.cjs br nova.json [--so-conferir] [--rede]   (lado: br ou mundo). --rede abre as fontes e compara com o Banco Central.
'use strict';
const fs = require('fs'), path = require('path');
global.window = global.window || {}; if (!window.Selo) require('./trechos.js');
const hojeSP = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const DIA = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, MES = /^20\d\d-(0[1-9]|1[0-2])$/, IR = ['venko/rotas'];
const ST = ['vale', 'previsto', 'projecao'], SETA = ['sobe', 'desce', 'igual'];
const ASSUNTOS = ['guerra', 'petroleo', 'juros', 'dolar', 'precos', 'comida', 'comercio', 'crescimento', 'politica', 'clima', 'tecnologia', 'sociedade'], MATERIA = Object.keys(require('./economia.js').itens);
const pal = s => String(s).trim().split(/\s+/).length;
const selo = u => { try { return window.Selo(u); } catch { return ''; } };

// devolve a lista de erros; vazia quer dizer que passou
function confere(lado, e) {
  const er = [], ok = (n, c) => { if (!c) er.push(n); };
  const txt = (n, s, max) => ok(`${n}: texto vazio ou com mais de ${max} palavras (${typeof s === 'string' ? pal(s) : typeof s})`, typeof s === 'string' && s.trim().length > 1 && pal(s) <= max && s.length <= max * 12);
  const fonte = (n, f) => { const b = Array.isArray(f) && f.length === 2 && typeof f[0] === 'string' && f[0].length > 6 && f[0].length < 110 && /^https:\/\/[^\s"'<>]+$/.test(f[1]); ok(`${n}: fonte precisa ser ["o que é, dono", "https://..."]`, b); if (b) ok(`${n}: site fora da lista conhecida em trechos.js (Selo): ${f[1]}`, !!selo(f[1])); };
  const fontes = (n, l) => { ok(`${n}: de 1 a 4 fontes`, Array.isArray(l) && l.length > 0 && l.length <= 4); (Array.isArray(l) ? l : []).forEach(f => fonte(n, f)); };
  const par = (n, p) => { ok(`${n}: precisa de [inglês, português]`, Array.isArray(p) && p.length === 2); (Array.isArray(p) ? p : []).forEach(x => txt(n, x, 22)); };
  const chaves = (n, o, l) => ok(`${n}: campo desconhecido (${Object.keys(o || {}).filter(k => !l.includes(k))})`, o && typeof o === 'object' && Object.keys(o).every(k => l.includes(k)));
  try {
    chaves('edição', e, ['d', 'nome', 'topo', 'houve', 'num', 'graf', 'tema', 'vem', 'conceito', 'teste', 'linha']);
    ok('d: data inválida', DIA.test(e.d) && e.d <= hojeSP()); ok('nome', e.nome === (lado === 'br' ? 'Brasil' : 'Mundo'));
    txt('topo, título', e.topo[0], 16); txt('topo, texto', e.topo[1], 60); fontes('topo', e.topo[2]);
    ok('houve: de 3 a 8 fatos', e.houve.length >= 3 && e.houve.length <= 8); ok('houve: assuntos repetidos demais; variar (pelo menos 3 diferentes, no máximo 2 fatos do mesmo)', new Set(e.houve.map(h => h.a)).size >= 3 && ASSUNTOS.every(a => e.houve.filter(h => h.a === a).length <= 2));
    e.houve.forEach((h, i) => { const n = `houve ${i + 1}`; chaves(n, h, ['t', 'q', 'p', 'st', 'en', 'f', 'a', 'como', 'ctx', 'imp', 'g']); ok(n + ', a: assunto', ASSUNTOS.includes(h.a)); for (const k of ['como', 'ctx', 'imp']) { txt(`${n}, ${k}`, h[k], 48); ok(`${n}, ${k} curto demais`, h[k].length > 60); } ok(n + ', g: 1 ou 2 assuntos de economia.js', Array.isArray(h.g) && h.g.length >= 1 && h.g.length <= 2 && h.g.every(k => MATERIA.includes(k))); txt(n + ', t', h.t, 16); txt(n + ', q e p juntos', h.q + ' ' + h.p, 70); ok(n + ', p curto demais', h.p.length > 30); ok(n + ', st', ST.includes(h.st)); par(n + ', en', h.en); fontes(n, h.f); });
    ok('num: os 6 indicadores, na ordem', e.num.map(x => x.k).join() === (lado === 'br' ? 'ipca,selic,usd,pib,desemprego,saldo' : 'brent,fed,bce,china,mundo,fao'));
    e.num.forEach(x => { const n = 'num ' + x.k; chaves(n, x, ['k', 'n', 'v', 'per', 'ant', 's', 'l', 'f']); txt(n + ', n', x.n, 6); txt(n + ', v', x.v, 4); txt(n + ', per', x.per, 9); txt(n + ', ant', x.ant, 9); txt(n + ', l', x.l, 30); ok(n + ', l curto demais', x.l.length > 20); ok(n + ', s', SETA.includes(x.s)); fonte(n, x.f); });
    const g = e.graf; chaves('graf', g, ['n', 'un', 'cd', 'm', 'v', 'ult', 'f']); ok('graf: 13 meses seguidos com valor', g.m.length === 13 && g.v.length === 13 && g.m.every((m, i) => MES.test(m) && (!i || seg(g.m[i - 1]) === m)) && g.v.every(v => Number.isFinite(v) && v > 0)); txt('graf, ult', g.ult, 14); fonte('graf', g.f);
    const t = e.tema; chaves('tema', t, ['t', 'x', 'tab', 'barras', 'f']); txt('tema, t', t.t, 14); ok('tema, x: de 1 a 4 parágrafos', t.x.length >= 1 && t.x.length <= 4); txt('tema, x', t.x.join(' '), 150); fontes('tema', t.f);
    if (t.tab) ok('tema, tab: até 7 linhas, 2 a 4 colunas iguais, só texto', t.tab.length <= 7 && t.tab.length > 1 && t.tab[0].length >= 2 && t.tab[0].length <= 4 && t.tab.every(r => r.length === t.tab[0].length && r.every(c => typeof c === 'string' && c.length <= 40)));
    if (t.barras) ok('tema, barras: até 8 [nome, número, texto], a maior primeiro', t.barras.length <= 8 && t.barras.every(b => b.length === 3 && typeof b[0] === 'string' && b[0].length < 30 && b[1] >= 0 && b[1] <= t.barras[0][1] && typeof b[2] === 'string' && b[2].length < 20));
    ok('vem: de 3 a 5 datas em ordem', e.vem.length >= 3 && e.vem.length <= 5 && e.vem.every((v, i) => v.length === 3 && DIA.test(v[0]) && (!i || e.vem[i - 1][0] <= v[0]))); e.vem.forEach(v => { txt('vem, título', v[1], 14); txt('vem, texto', v[2], 28); });
    const c = e.conceito; chaves('conceito', c, ['t', 'x', 'l', 'en', 'ir', 'f']); txt('conceito, t', c.t, 8); txt('conceito, x', c.x, 75); txt('conceito, l', c.l, 45); par('conceito, en', c.en); fontes('conceito', c.f); if (c.ir) ok('conceito, ir', IR.includes(c.ir[0]) && c.ir[1].length < 40);
    ok('teste: 2 ou 3 perguntas', e.teste.length >= 2 && e.teste.length <= 3); e.teste.forEach(q => { ok('teste: [pergunta, resposta]', q.length === 2); txt('teste, pergunta', q[0], 32); txt('teste, resposta', q[1], 40); });
    e.linha.forEach((x, i) => { const n = 'linha, ' + x.t; chaves(n, x, ['d', 'a', 't', 'p', 'f']); ok(n + ': data', (DIA.test(x.d) || MES.test(x.d)) && x.d <= hojeSP()); ok(n + ': assunto', ASSUNTOS.includes(x.a)); txt(n + ', t', x.t, 16); txt(n + ', p', x.p, 30); fontes(n, x.f); ok(n + ': fora de ordem', !i || e.linha[i - 1].d.slice(0, 7) >= x.d.slice(0, 7)); });
    ok('linha: fato repetido', new Set(e.linha.map(x => x.t)).size === e.linha.length);
  } catch (x) { er.push('faltou campo: ' + x.message); }
  // o que nunca pode sair num site aberto, em qualquer texto da edição
  const ve = (v, k) => { if (typeof v === 'string') { if (/[<>\u2014\u0000-\u001f\u200b-\u200f\u202a-\u202e]|\p{Extended_Pictographic}/u.test(v)) er.push(`${k}: tem sinal proibido (travessão longo, <, >, emoji ou invisível): ${v.slice(0, 60)}`); if (/(?<![\p{L}])(tu|teus?|tuas?|contigo)(?![\p{L}])/iu.test(v)) er.push(`${k}: falar com você, nunca tu: ${v.slice(0, 60)}`); if (!/^https:/.test(v) && /pedro|ufpel|dropbox|ccaa|https?:|www\.|\S@\S/i.test(v)) er.push(`${k}: nome, dado pessoal ou link solto no texto: ${v.slice(0, 60)}`); } else if (v && typeof v === 'object') Object.entries(v).forEach(([a, b]) => ve(b, `${k}.${a}`)); }; ve(e, lado);
  return er;
}
function seg(m) { const [a, b] = m.split('-').map(Number); return b === 12 ? `${a + 1}-01` : `${a}-${String(b + 1).padStart(2, '0')}`; }

const arq = l => path.join(__dirname, 'edicoes', l + '.js'), ini = l => `(window.Edicoes = window.Edicoes || {}).${l} = `;
const ler = l => JSON.parse(fs.readFileSync(arq(l), 'utf8').replace(ini(l), '').trim().replace(/;$/, ''));
const gravar = (l, e) => fs.writeFileSync(arq(l), ini(l) + JSON.stringify(e, null, 1) + ';\n');

// junta a edição nova com a que está no ar: o gráfico e a linha do tempo só crescem por aqui
function junta(lado, n) {
  const v = ler(lado), hoje = hojeSP(), er = []; if (!n || typeof n !== 'object') return { er: ['o arquivo não é uma edição'] };
  if (n.d !== hoje) er.push(`d: a edição tem que ser de hoje, ${hoje}`); if (n.linha) er.push('linha: mandar só os fatos novos, em "novos"');
  if (Array.isArray(n.vem) && n.vem.some(x => x[0] < hoje)) er.push('vem: tem data que já passou');
  const g = { ...v.graf, m: [...v.graf.m], v: [...v.graf.v] }, G = n.graf || {}, mes = hoje.slice(0, 7);
  if (!Number.isFinite(G.v) || !G.ult) er.push('graf: precisa de {"v": número de hoje, "ult": "o que é esse número"}');
  if (g.m.at(-1) !== mes) { if (!Number.isFinite(G.fecha)) er.push(`graf: o mês virou; mandar "fecha", a média de ${g.m.at(-1)}`); g.v[g.v.length - 1] = G.fecha; while (g.m.at(-1) < mes) { g.m.push(seg(g.m.at(-1))); g.v.push(G.fecha); } }
  const antes = g.v.at(-2); g.v[g.v.length - 1] = G.v; g.ult = G.ult; g.m = g.m.slice(-13); g.v = g.v.slice(-13); if (Math.abs(G.v / antes - 1) > .5) er.push(`graf: ${G.v} está longe demais do mês anterior (${antes})`);
  const novos = n.novos || [], limite = `${+hoje.slice(0, 4) - 1}-${hoje.slice(5, 7)}`, min = new Date(Date.parse(hoje) - 12 * 864e5).toISOString().slice(0, 10);
  if (!Array.isArray(novos) || novos.length > 4) er.push('novos: no máximo 4 fatos por dia'); else novos.forEach(x => { if (!DIA.test(x.d) || x.d < min) er.push(`novos: data fora dos últimos 12 dias: ${x.d}`); });
  const { novos: _, graf: __, ...resto } = n, linha = [...(Array.isArray(novos) ? novos.filter(x => !v.linha.some(y => y.t === x.t)) : []), ...v.linha].filter(x => x.d.slice(0, 7) >= limite).sort((a, b) => (a.d.slice(0, 7) === b.d.slice(0, 7) ? b.d.localeCompare(a.d) : b.d.slice(0, 7).localeCompare(a.d.slice(0, 7))));
  const e = { ...resto, nome: v.nome, graf: g, linha }; return { e, er: [...er, ...confere(lado, e)] };
}

// fonte que não existe e número que não bate com o Banco Central derrubam a edição. Site que recusa robô não
async function rede(lado, n) {
  const er = [], us = new Set(); const acha = v => { if (typeof v === 'string' && /^https:/.test(v)) us.add(v); else if (v && typeof v === 'object') Object.values(v).forEach(acha); }; acha(n);
  await Promise.all([...us].map(async u => { try { const r = await fetch(u, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0' } }); if (r.status === 404 || r.status === 410) er.push(`fonte não existe (${r.status}): ${u}`); } catch { /* fora do ar ou bloqueado: não prova que a fonte é falsa */ } }));
  if (lado === 'br') await Promise.all([['usd', 1, .04], ['selic', 432, 0], ['ipca', 13522, 0]].map(async ([k, s, folga]) => { let o; try { o = await (await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${s}/dados/ultimos/1?formato=json`, { signal: AbortSignal.timeout(20000) })).json(); } catch { return; } const real = +o?.[0]?.valor, dito = parseFloat(n.num.find(x => x.k === k).v.replace(/[^\d,]/g, '').replace(',', '.')); if (real && Math.abs(dito - real) > real * folga + .006) er.push(`num ${k}: a edição diz ${dito} e o Banco Central diz ${real} (${o[0].data})`); }));
  return er;
}
module.exports = { confere, junta, ler, gravar };

if (require.main === module) (async () => {
  const [lado, f] = process.argv.slice(2), so = process.argv.includes('--so-conferir'); if (!['br', 'mundo'].includes(lado) || !f) { console.log('Uso: node edicao.cjs br|mundo nova.json [--so-conferir] [--rede]'); process.exit(2); }
  let n; try { n = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (x) { console.log('ERRADO não é JSON válido:', x.message); process.exit(1); }
  const { e, er } = junta(lado, n); if (!er.length && process.argv.includes('--rede')) er.push(...await rede(lado, n));
  if (er.length) { er.forEach(x => console.log('ERRADO', x)); console.log(`FALHOU: ${er.length} problema(s). Nada foi gravado.`); process.exit(1); }
  if (!so) gravar(lado, e); console.log(`OK: edição ${lado} de ${e.d} ${so ? 'conferida' : 'gravada'}, ${(n.novos || []).length} fato(s) novo(s), ${e.linha.length} na linha do tempo.`);
})();
