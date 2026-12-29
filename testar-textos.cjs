// Trava dos textos: frase com verbo misturado (sobra da troca de "tu" por "você") e título que só quem já conhece entende.
const fs = require('fs'), L = '[^\\p{L}]'; let ok = 0, ruim = 0;
const ord = 'Pergunte|Mande|Escolha|Peça|Use|Diga|Leia|Veja|Confira|Escreva|Faça|Compare|Anote|Troque|Ofereça|Responda|Procure|Guarde|Mostre|Conte|Explique|Olhe|Abra|Copie|Marque|Elogie|Agradeça|Separe|Corrija|Ligue|Avise|Cumprimente|Comece|Evite';
const mis = 'trata|cobra|confere|cede|manda|espera|cita|escreve|pede|responde|escolhe|guarda|critica|oferece|corrige|convida|avisa|pergunta|explica|liga|mostra|segue|evita|prefere|repete';
const R = [new RegExp(`(?:^|[.!?:] )(?:${ord})${L}[^.!?;:]*? e (?:só |depois |já )?(?:${mis})(?!\\p{L})`, 'u'), /vocêam|(?<!\p{L})não \p{L}+(?:eças|ates|ejas|igas|aças|uses|andes|ales|embarques)(?!\p{L})/iu, /(?<!\p{L})(?:Entra na chamada|Prefere FOB|Só libera os|Usa Herr|Critica o|Erra para|Chama o contador)/u, /: (?:confere|pergunta|usa|liga|fecha|escreve) (?:a|o|os|as|antes|ao|à|pela|pelo|para|carta|“)(?!\p{L})/u];
for (const f of [...fs.readdirSync(__dirname).filter(f => f.endsWith('.js') && !/mapa-dados|local/.test(f)), 'edicoes/br.js', 'edicoes/mundo.js']) {
  const s = fs.readFileSync(__dirname + '/' + f, 'utf8');
  for (const m of s.matchAll(/'((?:[^'\\\n]|\\.){12,})'|"((?:[^"\\\n]|\\.){12,})"/g)) { const x = m[1] || m[2], r = R.map(r => x.match(r)).find(Boolean); if (r) { ruim++; console.log('FRASE QUEBRADA', f, r[0].slice(0, 140)); } else ok++; }
}
globalThis.window = {}; const C = require('./venko-cultura.js');
for (const k in C) for (const [t] of C[k].ideias) if (t.split(' ').length >= 4) ok++; else { ruim++; console.log('TÍTULO SOLTO', k, t); }
// a primeira mensagem começa pela saudação do país, antes da apresentação
const M = require('./venko-mais.js') || window.VenkoMais, OI = { china: 'Nín hǎo', india: 'Namaste', arabia: 'As-salamu alaykum', emirados: 'As-salamu alaykum', egito: 'As-salamu alaykum', senegal: 'As-salamu alaykum', eua: 'Hi ', mexico: 'Buenos días', peru: 'Buenos días', costarica: 'Buenos días', nigeria: 'Good morning', alemanha: 'Guten Tag' };
for (const k in C) if (OI[k] && M[k].msg[0].startsWith(OI[k])) ok++; else { ruim++; console.log('SEM A SAUDAÇÃO DO PAÍS', k); }
console.log(`${ok} certos, ${ruim} errados`); process.exit(ruim ? 1 : 0);
