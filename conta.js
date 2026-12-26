// A conta do Cais. Só números: nada de tela aqui. Testes com os gabaritos das aulas: node testar.cjs
(function (raiz) {
  'use strict';
  const pct = x => (+x || 0) / 100;
  const n = x => (Number.isFinite(+x) ? +x : 0);

  // O que o preço do fornecedor já inclui em cada Incoterm 2020
  // origem: levar até o porto e desembaraçar lá · frete principal · seguro · entrega no Brasil · tributos daqui
  // risco: ponto da viagem em que passa ao comprador (0 fábrica, 1 porto de lá, 2 mar, 3 alfândega, 4 porta)
  const INCOTERMS = {
    EXW: { nome: 'na fábrica', risco: 0 },
    FCA: { nome: 'entregue ao transportador', origem: 1, risco: 1 },
    FAS: { nome: 'ao lado do navio', origem: 1, risco: 1, navio: 1 },
    FOB: { nome: 'a bordo do navio', origem: 1, risco: 1, navio: 1 },
    CFR: { nome: 'com frete, só navio', origem: 1, frete: 1, risco: 1, navio: 1 },
    CIF: { nome: 'com frete e seguro, só navio', origem: 1, frete: 1, seguro: 1, risco: 1, navio: 1 },
    CPT: { nome: 'com frete', origem: 1, frete: 1, risco: 1 },
    CIP: { nome: 'com frete e seguro', origem: 1, frete: 1, seguro: 1, risco: 1 },
    DAP: { nome: 'no destino, sem descarregar', origem: 1, frete: 1, seguro: 1, entrega: 1, risco: 4 },
    DPU: { nome: 'no destino, descarregado', origem: 1, frete: 1, seguro: 1, entrega: 1, risco: 4 },
    DDP: { nome: 'na porta, com tributos pagos', origem: 1, frete: 1, seguro: 1, entrega: 1, tributos: 1, risco: 4 },
  };

  // dono único do dia em que a CBS entra. Era 2027-01-01; acordo homologado no STF em 21/12/2026 passou para março
  const NOVA = '2027-03-01', VELHA = '2027-02-28';

  // Tributos da importação. va e frete em reais; alíquotas em %.
  function tributos(o) {
    const va = n(o.va), nova = !!o.regra2027;
    const ii = va * pct(o.ii);
    const ipi = nova && !o.mantemIpi ? 0 : (va + ii) * pct(o.ipi);
    const pis = nova ? 0 : va * pct(o.pis ?? 2.1);
    const cofins = nova ? 0 : va * pct(o.cofins ?? 9.65);
    const afrmm = o.maritimo ? n(o.frete) * 0.08 : 0;
    const antidumping = n(o.antidumping), siscomex = n(o.siscomex);
    const baseNova = va + ii + antidumping + siscomex + afrmm; // LC 214/2025, art. 69
    const cbs = nova ? baseNova * pct(o.cbs ?? 10.4) : 0;
    const ibs = nova ? baseNova * pct(o.ibs ?? 0.1) : 0;
    const icmsNaBase = o.cbsNoIcms === false ? 0 : cbs + ibs;
    const soma = va + ii + ipi + pis + cofins + afrmm + antidumping + siscomex + icmsNaBase;
    const a = Math.min(pct(o.icms), 0.99);
    const baseIcms = soma / (1 - a), icms = baseIcms * a;
    const total = ii + ipi + pis + cofins + cbs + ibs + icms + afrmm + antidumping + siscomex;
    return { ii, ipi, pis, cofins, cbs, ibs, icms, afrmm, antidumping, siscomex, baseIcms, total };
  }

  // Tributo que volta como crédito, por regime da empresa (regra geral)
  function credito(t, regime) {
    if (regime === 'real') return t.ipi + t.icms + t.pis + t.cofins + t.cbs + t.ibs;
    if (regime === 'presumido') return t.ipi + t.icms + t.cbs + t.ibs;
    return 0;
  }

  // Importação inteira, da fábrica à porta. Devolve parcelas em reais, na ordem da viagem.
  function importar(o) {
    const inc = INCOTERMS[o.incoterm] || INCOTERMS.FOB, fx = n(o.cambio), qtd = Math.max(1, n(o.quantidade));
    const reais = v => n(v) * fx;
    const mercadoria = reais(n(o.preco) * qtd);
    const origem = inc.origem ? 0 : reais(o.origem);
    const frete = inc.frete ? 0 : reais(o.frete);
    const seguro = inc.seguro ? 0 : (mercadoria + origem + frete) * 1.1 * pct(o.seguro);
    const va = mercadoria + origem + frete + seguro;
    const regra2027 = String(o.chegada || '') >= NOVA;
    const entradaTrib = { ...o, va, frete: reais(o.frete), maritimo: o.modal === 'mar', antidumping: reais(n(o.antidumping) * qtd), regra2027 };
    const t = tributos(entradaTrib);
    const semTrib = !!inc.tributos;
    const diasExtra = Math.max(0, n(o.diasPorto) - n(o.livres));
    const parado = o.modal === 'mar' ? reais(n(o.demurrage) * diasExtra * Math.max(1, n(o.conteineres))) : 0;
    const porto = n(o.porto), entrega = inc.entrega ? 0 : n(o.entrega);
    const diasDinheiro = Math.max(0, n(o.transito) + n(o.diasPorto) + n(o.estoque) - n(o.prazo));
    const dinheiro = va * (Math.pow(1 + pct(o.juros), diasDinheiro / 30) - 1);
    const T = v => (semTrib ? 0 : v);
    const parcelas = [
      { id: 'mercadoria', nome: 'Mercadoria', grupo: 'mercadoria', etapa: 0, valor: mercadoria },
      { id: 'origem', nome: 'Até o porto de lá', grupo: 'caminho', etapa: 1, valor: origem },
      { id: 'frete', nome: 'Frete internacional', grupo: 'caminho', etapa: 2, valor: frete },
      { id: 'seguro', nome: 'Seguro', grupo: 'caminho', etapa: 2, valor: seguro },
      { id: 'ii', nome: 'Imposto de Importação', grupo: 'tributos', etapa: 3, valor: T(t.ii) },
      { id: 'ipi', nome: 'IPI', grupo: 'tributos', etapa: 3, valor: T(t.ipi) },
      { id: 'pis', nome: 'PIS e Cofins', grupo: 'tributos', etapa: 3, valor: T(t.pis + t.cofins) },
      { id: 'cbs', nome: 'CBS e IBS', grupo: 'tributos', etapa: 3, valor: T(t.cbs + t.ibs) },
      { id: 'antidumping', nome: 'Taxa antidumping', grupo: 'tributos', etapa: 3, valor: T(t.antidumping) },
      { id: 'afrmm', nome: 'Taxa do navio (AFRMM)', grupo: 'tributos', etapa: 3, valor: T(t.afrmm) },
      { id: 'siscomex', nome: 'Taxa Siscomex', grupo: 'tributos', etapa: 3, valor: T(t.siscomex) },
      { id: 'icms', nome: 'ICMS', grupo: 'tributos', etapa: 3, valor: T(t.icms) },
      { id: 'porto', nome: 'Porto e despachante', grupo: 'chegada', etapa: 4, valor: porto },
      { id: 'demurrage', nome: 'Contêiner atrasado', grupo: 'chegada', etapa: 4, valor: parado },
      { id: 'entrega', nome: 'Caminhão até a porta', grupo: 'chegada', etapa: 4, valor: entrega },
      { id: 'dinheiro', nome: 'Dinheiro parado', grupo: 'chegada', etapa: 4, valor: dinheiro },
    ].filter(p => p.valor > 0.005);
    const total = parcelas.reduce((s, p) => s + p.valor, 0);
    const volta = semTrib ? 0 : credito(t, o.regime);
    const somaTrib = parcelas.filter(p => p.grupo === 'tributos').reduce((s, p) => s + p.valor, 0);
    return { parcelas, total, unidade: total / qtd, va, vaUsd: fx ? va / fx : 0, tributos: t, somaTributos: somaTrib, credito: volta,
      liquido: total - volta, unidadeLiquida: (total - volta) / qtd, diasExtra, diasDinheiro, regra2027, incoterm: inc, fabrica: mercadoria / qtd };
  }

  // Preço de exportação pelo método de Damião
  function exportar(o) {
    const qtd = Math.max(1, n(o.quantidade)), interno = n(o.precoInterno) * qtd;
    const tirar = interno * pct(n(o.icms) + n(o.pis) + n(o.cofins) + n(o.ipi));
    const embalagem = n(o.embalagemInterna) * qtd, lucro = interno * pct(o.lucroInterno);
    const caixas = n(o.embalagemExport) * qtd, embarque = n(o.embarque);
    const custo = interno - tirar - embalagem - lucro + caixas + embarque;
    const total = custo / (1 - Math.min(pct(o.margem), 0.99)), fx = n(o.cambio) || 1;
    const fob = total / fx, cfr = fob + n(o.frete), cif = cfr / (1 - 1.1 * pct(o.seguro));
    return { interno, tributos: tirar, embalagem, lucro, caixas, embarque, custo, margem: total - custo, total,
      unidade: total / qtd, unidadeInterna: n(o.precoInterno), usd: fob / qtd, cfr: cfr / qtd, cif: cif / qtd, dolarMinimo: custo / fob };
  }

  // Proteção cambial. lado: 'compra' (importador) ou 'vende' (exportador). S: dólar no dia do pagamento.
  function hedge(o, S) {
    const N = n(o.valor), c = o.lado === 'compra', s = c ? 1 : -1;
    const contratos = Math.round(N / 50000), coberto = contratos * 50000;
    const exerce = c ? S > n(o.strike) : S < n(o.strike);
    const ajNdf = s * (S - n(o.ndf)) * N, ajFut = s * (S - n(o.futuro)) * coberto;
    const ajOp = Math.max(0, s * (S - n(o.strike))) * N - n(o.premio) * N;
    const nas = aj => (c ? S * N - aj : S * N + aj);
    return { contratos, coberto, exerce,
      sem: { ajuste: 0, total: S * N, taxa: S },
      ndf: { ajuste: ajNdf, total: nas(ajNdf), taxa: N ? nas(ajNdf) / N : 0 },
      futuro: { ajuste: ajFut, total: nas(ajFut), taxa: N ? nas(ajFut) / N : 0 },
      opcao: { ajuste: ajOp, total: nas(ajOp), taxa: N ? nas(ajOp) / N : 0 } };
  }

  const CONTEINERES = { '20': { nome: '20 pés', c: 590, l: 235, a: 239, kg: 28000 }, '40': { nome: '40 pés', c: 1203, l: 235, a: 239, kg: 26700 }, '40hc': { nome: '40 pés alto', c: 1203, l: 235, a: 269, kg: 26500 } };
  // Múltiplos inteiros em cada eixo, nunca volume por volume
  function encher(cx, tipo, virar) {
    const k = CONTEINERES[tipo], [c, l, a] = [n(cx.c), n(cx.l), n(cx.a)];
    if (!(c > 0 && l > 0 && a > 0)) return null;
    const pos = virar === 'tudo' ? [[c, l, a], [l, c, a], [c, a, l], [a, c, l], [l, a, c], [a, l, c]] : virar === 'base' ? [[c, l, a], [l, c, a]] : [[c, l, a]];
    let m = null;
    for (const p of pos) { const q = [Math.floor(k.c / p[0]), Math.floor(k.l / p[1]), Math.floor(k.a / p[2])], t = q[0] * q[1] * q[2]; if (!m || t > m.cabem) m = { cabem: t, eixo: q, medida: p }; }
    const porPeso = n(cx.kg) > 0 ? Math.floor(k.kg / n(cx.kg)) : Infinity;
    const caixas = Math.min(m.cabem, porPeso);
    return { ...m, caixas, limite: porPeso < m.cabem ? 'peso' : 'espaço', ocupacao: caixas * c * l * a / (k.c * k.l * k.a), porVolume: Math.floor(k.c * k.l * k.a / (c * l * a)) };
  }
  function pesoAereo(cx) { const cubado = n(cx.c) * n(cx.l) * n(cx.a) / 6000; return { cubado, cobra: Math.max(cubado, n(cx.kg)) }; }

  // Nota do fornecedor: produto 30, capacidade 25, condições 25, verificabilidade 20. Cada item de 0 a 10.
  const PESOS = { produto: 30, capacidade: 25, condicoes: 25, prova: 20 };
  const nota = q => Object.keys(PESOS).reduce((s, k) => s + PESOS[k] * Math.min(10, Math.max(0, n(q[k]))) / 10, 0);
  // Desconto à vista por prazo: quanto custa ao mês não aceitar
  const taxaDoPrazo = (desconto, dias) => (dias > 0 && desconto < 100 ? (Math.pow(1 / (1 - pct(desconto)), 30 / dias) - 1) * 100 : 0);

  const api = { NOVA, VELHA, INCOTERMS, CONTEINERES, PESOS, tributos, credito, importar, exportar, hedge, encher, pesoAereo, nota, taxaDoPrazo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Conta = api;
})(typeof window !== 'undefined' ? window : globalThis);
