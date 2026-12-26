// Gabaritos das aulas da UFPel. Se algum falhar, a conta da ferramenta está errada.
const C = require('./conta.js');
let ok = 0, ruim = 0;
const perto = (nome, valor, certo, tol = 0.01) => { if (Math.abs(valor - certo) <= tol) ok++; else { ruim++; console.log(`ERRADO  ${nome}: deu ${valor}, gabarito ${certo}`); } };
const igual = (nome, a, b) => { if (a === b) ok++; else { ruim++; console.log(`ERRADO  ${nome}: deu ${a}, esperado ${b}`); } };

// Importação, aula 5
let t = C.tributos({ va: 100000, ii: 14, ipi: 5, icms: 18 });
perto('II', t.ii, 14000); perto('IPI', t.ipi, 5700); perto('PIS', t.pis, 2100); perto('Cofins', t.cofins, 9650);
perto('base ICMS', t.baseIcms, 160304.88); perto('ICMS', t.icms, 28854.88); perto('total', t.total, 60304.88);
// Importação, questão 8 da prova
t = C.tributos({ va: 180000 * 4.9, ii: 14, ipi: 5, icms: 18 });
perto('prova: II', t.ii, 123480); perto('prova: IPI', t.ipi, 50274); perto('prova: base', t.baseIcms, 1413889.02); perto('prova: ICMS', t.icms, 254500.02); perto('prova: total', t.total, 531889.02);
// 2027, conta feita à mão: CBS e IBS sobre 114.000; ICMS com e sem CBS na base
t = C.tributos({ va: 100000, ii: 14, ipi: 5, icms: 18, regra2027: true });
perto('2027: CBS', t.cbs, 11856); perto('2027: IBS', t.ibs, 114); igual('2027: IPI', t.ipi, 0); igual('2027: PIS', t.pis + t.cofins, 0); perto('2027: ICMS', t.icms, 125970 / 0.82 * 0.18);
t = C.tributos({ va: 100000, ii: 14, ipi: 5, icms: 18, regra2027: true, cbsNoIcms: false }); perto('2027: ICMS sem CBS', t.icms, 114000 / 0.82 * 0.18);
// AFRMM: 8% do frete, só por água
perto('AFRMM', C.tributos({ va: 1, frete: 10000, maritimo: true }).afrmm, 800); igual('AFRMM aéreo', C.tributos({ va: 1, frete: 10000 }).afrmm, 0);

// Logística, planilha das calças jeans (Damião)
const jeans = { precoInterno: 81.03, quantidade: 4200, icms: 18, pis: 1.65, cofins: 7.6, ipi: 0, lucroInterno: 30, embalagemInterna: 0.3, embalagemExport: 0.4, embarque: 8200, margem: 45, cambio: 3.64 };
let e = C.exportar(jeans);
perto('jeans: tributos', e.tributos, 92738.84); perto('jeans: preço em reais', e.unidade, 66.71, 0.02); perto('jeans: preço em dólar', e.usd, 18.33, 0.01);
perto('jeans: no dólar mínimo a margem some', e.usd * 4200 * e.dolarMinimo, e.custo);
// Logística, sapatos no contêiner de 20 pés
igual('sapatos soltos', C.encher({ c: 30, l: 22.5, a: 12 }, '20').cabem, 3610); igual('caixa master', C.encher({ c: 60, l: 45, a: 36 }, '20').cabem, 270);
igual('por volume', C.encher({ c: 30, l: 22.5, a: 12 }, '20').porVolume, 4091); perto('frete por par', 2000 / (270 * 12), 0.617, 0.001);
igual('peso limita', C.encher({ c: 60, l: 45, a: 36, kg: 1000 }, '20').caixas, 28);
perto('peso cubado', C.pesoAereo({ c: 80, l: 70, a: 60, kg: 40 }).cobra, 56); perto('peso cubado 2', C.pesoAereo({ c: 100, l: 50, a: 60, kg: 35 }).cobra, 50);

// Finanças, prova do 2º bimestre
let h = C.hedge({ lado: 'compra', valor: 350000, ndf: 5.25 }, 5.45);
perto('NDF: sem', h.sem.total, 1907500); perto('NDF: ajuste', h.ndf.ajuste, 70000); perto('NDF: total', h.ndf.total, 1837500);
h = C.hedge({ lado: 'vende', valor: 900000, futuro: 5.15 }, 4.98); igual('futuro: contratos', h.contratos, 18); perto('futuro: ganho', h.futuro.ajuste, 153000); perto('futuro: total', h.futuro.total, 4635000);
const put = { lado: 'vende', valor: 250000, strike: 5.2, premio: 0.07 }; perto('put exercida', C.hedge(put, 4.85).opcao.taxa, 5.13); perto('put não exercida', C.hedge(put, 5.5).opcao.taxa, 5.43);
perto('call do orçamento', C.hedge({ lado: 'compra', valor: 600000, strike: 5.3, premio: 0.06 }, 6).opcao.taxa, 5.36);
// Investimentos: 3% por 60 dias. O resumo da aula diz "cerca de 1,49%"; a conta composta exata dá 1,53%
perto('desconto por prazo', C.taxaDoPrazo(3, 60), 1.535, 0.001);
igual('nota cheia', C.nota({ produto: 10, capacidade: 10, condicoes: 10, prova: 10 }), 100);

// A viagem inteira
const op = { preco: 30, quantidade: 1000, cambio: 5, incoterm: 'FOB', modal: 'mar', origem: 800, frete: 3500, seguro: 0.3, ii: 14, ipi: 5, icms: 17, siscomex: 154.23, porto: 4000, entrega: 2000, transito: 35, diasPorto: 12, livres: 10, demurrage: 100, conteineres: 1, estoque: 0, prazo: 0, juros: 1.5, chegada: '2026-12-28', regime: 'real' };
const r = C.importar(op);
perto('parcelas somam o total', r.parcelas.reduce((s, p) => s + p.valor, 0), r.total); perto('demurrage: 2 dias', r.parcelas.find(p => p.id === 'demurrage').valor, 1000);
perto('mesmo negócio em CFR custa igual', C.importar({ ...op, incoterm: 'CFR', preco: 33.5 }).total, r.total);
igual('FOB não paga origem', r.parcelas.some(p => p.id === 'origem'), false); igual('EXW paga origem', C.importar({ ...op, incoterm: 'EXW' }).parcelas.some(p => p.id === 'origem'), true);
igual('DDP não paga tributo à parte', C.importar({ ...op, incoterm: 'DDP' }).somaTributos, 0); igual('28/02/2027 é regra velha', C.importar({ ...op, chegada: '2027-02-28' }).regra2027, false); igual('01/03/2027 é regra nova', C.importar({ ...op, chegada: '2027-03-01' }).regra2027, true);
igual('Simples não tem crédito', C.importar({ ...op, regime: 'simples' }).credito, 0); igual('vazio não quebra', Number.isFinite(C.importar({}).total), true); igual('exportar vazio não quebra', Number.isFinite(C.exportar({}).custo), true);
console.log(`${ok} certos, ${ruim} errados`); process.exit(ruim ? 1 : 0);
