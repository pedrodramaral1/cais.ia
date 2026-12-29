// Dólar: o valor na tela é o último que o Banco Central publicou, com o anterior ao lado. Resposta torta vira erro, nunca número na tela.
global.window = {}; const N = require('./ncm.js'); let ok = 0, ruim = 0; const ve = (n, c) => { if (c) ok++; else { ruim++; console.log('ERRADO', n); } };
const responde = j => { global.fetch = async (u, o) => { ve('pede valor novo, sem cópia guardada', o?.cache === 'no-store'); return { ok: true, json: async () => j }; }; }, falha = async fn => { try { await fn(); return false; } catch { return true; } };
(async () => {
  responde([{ data: '24/12/2026', valor: '5.6779' }, { data: '28/12/2026', valor: '5.6691' }]); const d = await N.bc(1); ve('último e anterior', d.v === 5.6691 && d.d === '28/12/2026' && d.av === 5.6779 && d.ad === '24/12/2026');
  responde([{ data: '28/12/2026', valor: '5.6691' }]); ve('só um valor', (await N.bc(1)).av === null); responde([{ data: '28/12/2026', valor: '' }]); ve('Banco Central vazio', await falha(() => N.bc(1)));
  responde({ USDBRL: { ask: '5.6785', timestamp: '1798498490' } }); const m = await N.mercado(); ve('mercado', m.v === 5.6785 && m.q === 1798498490000);
  for (const x of [{}, { USDBRL: { ask: '0', timestamp: '1' } }, { USDBRL: { ask: '5.6' } }]) { responde(x); ve('mercado torto', await falha(N.mercado)); }
  console.log(`${ok} certos, ${ruim} errados`); process.exit(ruim ? 1 : 0);
})();
