#!/usr/bin/env node
// Verificador genérico de tela (molde de kit-produto, copiado por novo_projeto.py). Derivado do checar.mjs do Talse.
// Zero dependência: Node 22+ e Chrome ou Edge instalados.
// Uso: node checar.mjs [arquivo.html] [--fotos] [--hook]
//   arquivo.html  padrão: index.html na raiz do projeto
//   --fotos       salva uma captura por largura em ./saida/
//   --hook        sai com código 2 quando falha (para Stop hook)
// Regras: sem rolagem lateral; conteúdo dentro da tela; texto >= 12 px; campo >= 16 px; alvo de toque >= 44 px;
// contraste 4,5 (3 em texto grande); zero erro no console; window.__autoteste() devolve [] (se a página definir).

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, mkdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..', '..', '..');
const args = process.argv.slice(2);
const FOTOS = args.includes('--fotos');
const HOOK = args.includes('--hook');
const sair = c => process.exit(c ? (HOOK ? 2 : 1) : 0);
const alvo = resolve(args.find(a => !a.startsWith('--')) || join(RAIZ, 'index.html'));
if (!existsSync(alvo)) { console.error('Arquivo não encontrado: ' + alvo); sair(1); }

const LARGURAS = [
  { nome: '320x640', w: 320, h: 640, mobile: true },
  { nome: '375x812', w: 375, h: 812, mobile: true },
  { nome: '390x844', w: 390, h: 844, mobile: true },
  { nome: '1280x800', w: 1280, h: 800, mobile: false },
];

const CHECAR = `(() => {
  const out = [];
  const W = __LARGURA__, H = innerHeight;
  const desc = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; const c = (typeof el.className === 'string' ? el.className : '').trim().split(/\\s+/).filter(Boolean).slice(0,2); if (c.length) s += '.' + c.join('.'); const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\\s+/g,' ').slice(0,40); return t ? s + ' "' + t + '"' : s; };
  const visivel = el => { if (el.closest('[hidden],[aria-hidden="true"]')) return false; const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.01; };
  if (innerWidth > W + 1) out.push({ regra: 'rolagem lateral', detalhe: 'a tela virtual cresceu para ' + innerWidth + ' px num aparelho de ' + W + ' px' });
  const sw = document.documentElement.scrollWidth;
  if (sw > document.documentElement.clientWidth + 1) out.push({ regra: 'rolagem lateral', detalhe: 'página tem ' + sw + ' px numa tela de ' + W + ' px' });
  const rolaLado = el => { for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) if (getComputedStyle(n).overflowX !== 'visible') return true; return false; };
  const fora = [...document.body.querySelectorAll('*')].filter(e => { if (!visivel(e)) return false; const r = e.getBoundingClientRect(); return (r.right > W + 1 || r.left < -1) && !rolaLado(e) && !e.closest('svg'); });
  for (const e of fora.filter(e => !fora.includes(e.parentElement)).slice(0, 5)) { const r = e.getBoundingClientRect(); out.push({ regra: 'conteúdo saindo da tela', detalhe: desc(e) + ': de ' + Math.round(r.left) + ' a ' + Math.round(r.right) + ' px' }); }
  const comTexto = [...document.body.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && visivel(e));
  for (const e of comTexto) { const fs = Math.round(parseFloat(getComputedStyle(e).fontSize) * (e.ownerSVGElement ? e.getScreenCTM().a : 1) * 10) / 10; if (fs < 12) out.push({ regra: 'texto abaixo de 12 px', detalhe: desc(e) + ': ' + fs + ' px' }); }
  for (const e of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]),textarea,select')) { if (!visivel(e)) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 16) out.push({ regra: 'campo abaixo de 16 px (iPhone dá zoom)', detalhe: desc(e) + ': ' + fs + ' px' }); }
  const inter = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[tabindex]:not([tabindex="-1"])')].filter(visivel);
  for (const e of inter) {
    let r = e.getBoundingClientRect();
    if (r.width >= 44 && r.height >= 44) continue;
    if (e.tagName === 'A' && e.closest('p,li') && e.closest('p,li').textContent.trim().length > e.textContent.trim().length + 20) continue;
    if (r.top < 0 || r.bottom > H) { e.scrollIntoView({ block: 'center', inline: 'nearest' }); r = e.getBoundingClientRect(); }
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const meio = document.elementFromPoint(cx, cy);
    if (meio && meio !== e && !e.contains(meio) && !(e.labels && [...e.labels].some(l => l.contains(meio)))) continue;
    const pts = [[cx - 21, cy], [cx + 21, cy], [cx, cy - 21], [cx, cy + 21]];
    const falhos = pts.filter(([x, y]) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const hit = document.elementFromPoint(x, y); return !(hit && (hit === e || e.contains(hit) || (e.labels && [...e.labels].some(l => l.contains(hit))))); });
    if (falhos.length) out.push({ regra: 'alvo de toque abaixo de 44 px', detalhe: desc(e) + ': ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' px' });
  }
  const rgba = s => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const sobre = (top, bot) => { const a = top[3]; return [top[0]*a + bot[0]*(1-a), top[1]*a + bot[1]*(1-a), top[2]*a + bot[2]*(1-a), 1]; };
  const fundo = el => { const camadas = []; let n = el, alpha = 1; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); alpha *= +cs.opacity; if (cs.backgroundImage !== 'none') return { img: true }; const c = rgba(cs.backgroundColor); if (c && c[3] > 0) { camadas.push(c); if (c[3] >= 1) break; } n = n.parentElement; } let base = [255,255,255,1]; for (let i = camadas.length - 1; i >= 0; i--) base = sobre(camadas[i], base); return { cor: base, alpha }; };
  const vistos = new Set();
  for (const e of comTexto) {
    if (e.closest('button:disabled,input:disabled,[aria-disabled="true"],svg')) continue;
    const cs = getComputedStyle(e); const c = rgba(cs.color); if (!c) continue;
    const f = fundo(e); if (f.img) continue;
    const txt = sobre([c[0], c[1], c[2], c[3] * f.alpha], f.cor);
    const L1 = lum(txt), L2 = lum(f.cor); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const fs = parseFloat(cs.fontSize), fw = +cs.fontWeight || 400; const min = (fs >= 24 || (fs >= 18.66 && fw >= 700)) ? 3 : 4.5;
    if (ratio < min - 0.005) { const k = cs.color + '|' + f.cor.join(','); if (vistos.has(k)) continue; vistos.add(k); out.push({ regra: 'contraste abaixo de ' + String(min).replace('.', ','), detalhe: desc(e) + ': ' + ratio.toFixed(2).replace('.', ',') }); }
  }
  return out;
})()`;

const CANDIDATOS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].filter(Boolean);
const exe = CANDIDATOS.find(p => existsSync(p));
if (!exe) { console.error('Chrome ou Edge não encontrado. Defina CHROME_PATH.'); sair(1); }

const perfil = mkdtempSync(join(tmpdir(), 'verificar-'));
const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + perfil, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const esperar = ms => new Promise(r => setTimeout(r, ms));
let porta;
for (let i = 0; i < 100 && !porta; i++) { await esperar(100); try { porta = readFileSync(join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch {} }
if (!porta) { proc.kill(); console.error('O Chrome não abriu a porta de depuração.'); sair(1); }
const alvoPag = await (await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(alvoPag.webSocketDebuggerUrl);
await new Promise((ok, erro) => { ws.onopen = ok; ws.onerror = erro; });
let seq = 0; const pend = new Map(); const ouvintes = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.erro(new Error(d.error.message)) : p.ok(d.result); } else if (d.method) ouvintes.forEach(f => f(d)); };
const cdp = (method, params = {}) => new Promise((ok, erro) => { const id = ++seq; pend.set(id, { ok, erro }); ws.send(JSON.stringify({ id, method, params })); });
const avaliar = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };

const errosConsole = new Set();
ouvintes.push(d => {
  if (d.method === 'Runtime.exceptionThrown') errosConsole.add((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n')[0]);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errosConsole.add(d.params.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 200));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !/favicon/.test(d.params.entry.url || '')) errosConsole.add(d.params.entry.text.slice(0, 200));
});
await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');

const pasta = dirname(alvo);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const servidor = createServer((req, res) => {
  const caminho = normalize(join(pasta, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!caminho.startsWith(pasta) || !existsSync(caminho) || statSync(caminho).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[extname(caminho).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(caminho));
});
await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${servidor.address().port}/${basename(alvo)}`;

const falhas = [];
for (const L of LARGURAS) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: L.w, height: L.h, deviceScaleFactor: 1, mobile: L.mobile });
  await cdp('Emulation.setTouchEmulationEnabled', L.mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await cdp('Page.navigate', { url });
  await esperar(1500);
  await avaliar(`document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.getTiming().iterations!==Infinity)a.finish();}catch(e){}})`);
  if (FOTOS) { mkdirSync(join(AQUI, 'saida'), { recursive: true }); const s = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(AQUI, 'saida', L.nome + '.png'), Buffer.from(s.data, 'base64')); }
  for (const f of await avaliar(CHECAR.replace('__LARGURA__', String(L.w)))) falhas.push({ largura: L.nome, ...f });
  if (L === LARGURAS[0] || L === LARGURAS.at(-1)) { // no celular alguns botões se escondem: percorre as telas também no computador
    try {
      const r = await avaliar(`typeof window.__autoteste === 'function' ? Promise.resolve(window.__autoteste()) : null`);
      if (Array.isArray(r)) for (const d of r) falhas.push({ largura: L.nome, regra: 'autoteste do app', detalhe: String(d) });
      else if (r !== null) falhas.push({ largura: L.nome, regra: 'autoteste do app', detalhe: 'window.__autoteste não devolveu uma lista' });
    } catch (e) { falhas.push({ largura: L.nome, regra: 'autoteste do app', detalhe: 'quebrou: ' + e.message.split('\n')[0] }); }
  }
}
ws.close(); proc.kill(); servidor.close(); await esperar(300); try { rmSync(perfil, { recursive: true, force: true }); } catch {}

console.log('Verificar: ' + alvo + '  (larguras: ' + LARGURAS.map(l => l.nome).join(', ') + ')');
const unicas = new Map();
for (const f of falhas) { const k = f.regra + '|' + f.detalhe; if (!unicas.has(k)) unicas.set(k, { ...f, onde: new Set() }); unicas.get(k).onde.add(f.largura); }
const porRegra = {};
for (const f of unicas.values()) (porRegra[f.regra] ||= []).push(f);
if (errosConsole.size) porRegra['erro no console'] = [...errosConsole].map(e => ({ detalhe: e, onde: new Set(['-']) }));
const regras = Object.keys(porRegra);
if (!regras.length) { console.log('OK: nenhuma falha.'); sair(0); }
let total = 0;
for (const [regra, lista] of Object.entries(porRegra)) {
  console.log('\n[' + regra + '] ' + lista.length);
  lista.slice(0, 12).forEach(f => console.log('  - ' + f.detalhe + '  (em: ' + [...f.onde].join(', ') + ')'));
  total += lista.length;
}
console.log('\nFALHOU: ' + total + ' problema(s).');
sair(1);
