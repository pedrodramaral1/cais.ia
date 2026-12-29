// Inglês de negócio: cada cena ensina a frase e a regra de comércio que está por trás dela.
// Cenas e números inventados. Fala: [quem, inglês com a [palavra] que some, português, o que ela faz no negócio, duas palavras erradas].
window.Cenas = [
  { id: 'contato', t: 'Primeiro contato', onde: 'Uma importadora do Peru responde ao seu e-mail e pede uma ligação.', aula: 'bas-exportar', falas: [
    ['ele', 'Thanks for your message. What [products] do you export?', 'Obrigado pela mensagem. Que produtos vocês exportam?', 'Ele quer saber em dez segundos se você serve. Responda com produto e origem, não com a história da empresa.', ['prices', 'ports']],
    ['tu', 'We export rice and sugar from Brazil, in [bags] or in bulk.', 'Exportamos arroz e açúcar do Brasil, em sacos ou a granel.', 'A embalagem muda o navio e o preço. Saco vai em contêiner; granel enche um navio inteiro.', ['boxes', 'bottles']],
    ['ele', 'We usually buy rice from Uruguay. Why should we [switch]?', 'Normalmente compramos arroz do Uruguai. Por que deveríamos trocar?', 'Ele já tem fornecedor. Falar mal do outro fecha a porta; mostrar um segundo caminho abre.', ['ship', 'wait']],
    ['tu', 'You can keep them and use us as a [second] source.', 'Vocês podem continuar com eles e nos usar como segunda fonte.', 'Quem depende de um só fornecedor corre risco de ficar sem carga. É o argumento mais fácil de aceitar.', ['first', 'cheap']],
    ['ele', 'What [volume] could you ship every month?', 'Que volume vocês conseguem embarcar por mês?', 'Volume decide se ele leva a conversa adiante. Só fale o que a fábrica confirmou.', ['colour', 'number']],
    ['tu', 'Tell me your target and I will [confirm] with the mill today.', 'Diga a sua meta e eu confirmo com o engenho hoje.', 'Prometer antes de confirmar é o erro mais caro do primeiro contato.', ['forget', 'pay']],
  ], q: ['Ele pergunta o volume por mês e você ainda não falou com o engenho. O que faz?', ['Digo um número alto para não perder o cliente', 'Pergunto a meta dele e confirmo no mesmo dia', 'Digo que depende e encerro'], 1, 'Perguntar a meta mostra interesse e dá a você o número certo para levar ao engenho.'] },
  { id: 'cotacao', t: 'Pedido de cotação', onde: 'Um comprador de Dubai quer preço de arroz parboilizado.', aula: 'log-incoterms', falas: [
    ['ele', 'Please send your best price, [CIF] Jebel Ali.', 'Mande seu melhor preço, CIF Jebel Ali.', 'CIF quer dizer que o frete e o seguro até o porto de Dubai entram no seu preço.', ['FOB', 'cash']],
    ['tu', 'Which [grade] do you need, and how many tonnes?', 'Que tipo vocês precisam, e quantas toneladas?', 'Sem tipo, quebra e quantidade, qualquer preço é chute.', ['flag', 'week']],
    ['ele', 'Parboiled, five percent [broken], one hundred tonnes.', 'Parboilizado, cinco por cento de quebrados, cem toneladas.', 'Quanto menos grão quebrado, mais caro o arroz. Esse número vai para o contrato e para a inspeção.', ['boiled', 'dry']],
    ['tu', 'Do you need a special [label] in Arabic?', 'Vocês precisam de rótulo especial em árabe?', 'Rótulo errado prende a carga no porto. Pergunte antes de fazer o preço, porque ele também custa.', ['table', 'driver']],
    ['ele', 'Yes. And how long is your offer [valid]?', 'Sim. E até quando vale a sua oferta?', 'O dólar e o frete mudam todo dia. Oferta sem prazo é um risco que fica com você.', ['late', 'heavy']],
    ['tu', 'The offer is valid for forty-eight [hours], subject to vessel space.', 'A oferta vale por quarenta e oito horas, sujeita a espaço no navio.', 'A segunda parte da frase protege você se o navio encher.', ['years', 'miles']],
  ], q: ['No CIF, quem paga o frete até Dubai?', ['O vendedor', 'O comprador', 'Os dois, metade cada'], 0, 'O frete e o seguro estão no seu preço. Mas o risco passa para o comprador quando a carga sobe no navio, no Brasil.'] },
  { id: 'contra', t: 'Contraproposta', onde: 'O comprador do Egito acha o açúcar caro.', aula: 'log-preco', falas: [
    ['ele', 'Your price is too [high]. India is cheaper.', 'Seu preço está alto demais. A Índia é mais barata.', 'É a frase de abertura de quase toda negociação. Ainda não é um não.', ['long', 'early']],
    ['tu', 'Is that price for the same [quality] and the same port?', 'Esse preço é para a mesma qualidade e o mesmo porto?', 'Antes de baixar, compare. Açúcar mais escuro ou FOB em vez de CIF parecem mais baratos e não são.', ['country', 'colour']],
    ['ele', 'If you give me ten dollars off, I will [sign] today.', 'Se me der dez dólares de desconto, assino hoje.', 'Ele deu a você a informação que faltava: tem pressa.', ['sing', 'send']],
    ['tu', 'I can do five dollars if you [increase] the order.', 'Consigo cinco dólares se vocês aumentarem o pedido.', 'Nunca dê desconto de graça. Troque por volume, prazo ou pagamento.', ['cancel', 'reduce']],
    ['ele', 'Five dollars and payment at [sight]. Deal?', 'Cinco dólares e pagamento à vista. Fechado?', 'At sight é pagar quando os documentos chegam ao banco, sem prazo.', ['night', 'noon']],
    ['tu', 'Deal. I will send the [contract] this afternoon.', 'Fechado. Mando o contrato hoje à tarde.', 'Combinado de boca esfria. O papel sai no mesmo dia.', ['contact', 'cargo']],
  ], q: ['Ele pede desconto. Qual é a melhor resposta?', ['Dar logo, para não perder', 'Dizer que é impossível', 'Dar uma parte em troca de algo'], 2, 'Desconto trocado por volume ou pagamento mantém seu ganho e ensina que preço tem motivo.'] },
  { id: 'pagamento', t: 'Pagamento seguro', onde: 'Primeira venda para uma empresa da Nigéria.', aula: 'bas-exportar', falas: [
    ['ele', 'We prefer to pay after the goods [arrive].', 'Preferimos pagar depois que a mercadoria chegar.', 'Se você aceita, o risco inteiro fica com você: carga longe e nenhum dinheiro.', ['leave', 'finish']],
    ['tu', 'For a first order, we work with a letter of [credit].', 'No primeiro pedido, trabalhamos com carta de crédito.', 'Na carta de crédito, um banco promete pagar se os documentos estiverem certos.', ['advice', 'thanks']],
    ['ele', 'A letter of credit is [expensive] for us.', 'Carta de crédito é cara para nós.', 'Costuma ser verdade em pedido pequeno. Tem um caminho no meio.', ['easy', 'empty']],
    ['tu', 'Then we need a thirty percent [deposit] before production.', 'Então precisamos de trinta por cento de sinal antes da produção.', 'O sinal cobre seu prejuízo se ele desistir no meio.', ['discount', 'holiday']],
    ['ele', 'And when do we pay the [balance]?', 'E quando pagamos o restante?', 'Balance, aqui, é o que falta pagar. Não é equilíbrio nem balança.', ['weight', 'ticket']],
    ['tu', 'Against a [copy] of the bill of lading.', 'Contra uma cópia do conhecimento de embarque.', 'Ele vê a prova de que a carga embarcou, e você só entrega o original depois do dinheiro.', ['photo', 'list']],
  ], q: ['Por que mandar só a cópia do conhecimento de embarque?', ['Porque o original retira a carga', 'Porque o original é caro', 'Porque o banco proíbe'], 0, 'Quem tem o original retira a mercadoria no porto. Ele só sai da sua mão depois do pagamento.'] },
  { id: 'inspecao', t: 'Inspeção da carga', onde: 'O comprador da Arábia Saudita quer garantia de qualidade.', aula: 'tra-inspecao', falas: [
    ['ele', 'Who will [check] the quality before loading?', 'Quem vai conferir a qualidade antes do carregamento?', 'Ele não conhece você. A palavra de uma empresa de fora vale mais que a sua.', ['cook', 'choose']],
    ['tu', 'An independent [surveyor] will take samples at the port.', 'Um inspetor independente vai tirar amostras no porto.', 'Surveyor é quem confere peso e qualidade e assina o certificado.', ['supplier', 'lawyer']],
    ['ele', 'Who pays for the [inspection]?', 'Quem paga a inspeção?', 'Se isso não estiver no contrato, vira briga depois.', ['invitation', 'instruction']],
    ['tu', 'We pay at [origin]. You can appoint your own at destination.', 'Nós pagamos na origem. Vocês podem indicar o de vocês no destino.', 'É a divisão mais comum. O contrato diz qual dos dois resultados vale.', ['night', 'once']],
    ['ele', 'What happens if the [moisture] is above fourteen percent?', 'O que acontece se a umidade passar de catorze por cento?', 'Arroz úmido mofa na viagem. É o número que ele mais teme.', ['music', 'measure']],
    ['tu', 'Then the cargo is [rejected] and we replace it before loading.', 'Aí a carga é recusada e nós trocamos antes de carregar.', 'Trocar no porto custa pouco. Descobrir do outro lado do mar custa a venda.', ['repeated', 'painted']],
  ], q: ['Quando a inspeção protege mais os dois lados?', ['Depois que o cliente recebe', 'Antes de carregar, no porto de saída', 'No meio da viagem'], 1, 'No porto de saída ainda dá para trocar a carga. Depois, só resta discutir desconto.'] },
  { id: 'atraso', t: 'O navio atrasou', onde: 'A escala foi cancelada. Você liga para o comprador do México antes que ele descubra.', aula: 'log-maritimo', falas: [
    ['tu', 'I have bad news. The [vessel] skipped our port.', 'Tenho uma notícia ruim. O navio pulou o nosso porto.', 'Dê a notícia na primeira frase. Quem enrola perde a confiança.', ['vehicle', 'village']],
    ['ele', 'We have a customer [waiting]. What is the new date?', 'Temos um cliente esperando. Qual é a nova data?', 'Ele não quer a causa. Quer a data, para avisar o cliente dele.', ['writing', 'winning']],
    ['tu', 'The next departure is on the [twelfth], ten days later.', 'A próxima saída é no dia doze, dez dias depois.', 'Data inteira e a diferença em dias. Ele não precisa fazer conta.', ['twentieth', 'twelve']],
    ['ele', 'Who will pay for the [delay]?', 'Quem vai pagar pelo atraso?', 'Depende do contrato. Não aceite a culpa na hora.', ['display', 'relay']],
    ['tu', 'Let me check the contract and [call] you back in one hour.', 'Vou ver o contrato e ligo de volta em uma hora.', 'Prazo curto e cumprido acalma mais que desculpa.', ['cold', 'count']],
    ['ele', 'Fine. Please send the new [schedule] by email.', 'Tudo bem. Mande a nova programação por e-mail.', 'O e-mail vira prova de que você avisou, e quando.', ['school', 'shadow']],
  ], q: ['O navio pulou o porto. Qual é o primeiro passo?', ['Esperar o armador resolver', 'Avisar o comprador já, com a nova data', 'Pedir desculpa e oferecer desconto'], 1, 'Avisar cedo dá tempo para ele se organizar. O desconto só entra se o contrato mandar.'] },
  { id: 'reclamacao', t: 'Reclamação do cliente', onde: 'A carga chegou ao Senegal, e o comprador diz que faltam sacos.', aula: 'log-seguro', falas: [
    ['ele', 'We received the container, but forty bags are [missing].', 'Recebemos o contêiner, mas faltam quarenta sacos.', 'Pode ser erro na carga, roubo ou conta errada. Ainda não se sabe.', ['mixing', 'moving']],
    ['tu', 'I am sorry to hear that. Was the [seal] intact?', 'Sinto muito. O lacre estava inteiro?', 'Lacre inteiro aponta para erro na origem. Lacre rompido aponta para roubo no caminho.', ['sail', 'sale']],
    ['ele', 'The seal was fine. We have [pictures].', 'O lacre estava bom. Temos fotos.', 'Com lacre inteiro, a conferência é com você.', ['partners', 'pockets']],
    ['tu', 'Please send them with the packing [list].', 'Mande as fotos junto com o packing list.', 'O packing list diz quantos sacos saíram. É com ele que se compara.', ['last', 'lift']],
    ['ele', 'We want a [refund] for the forty bags.', 'Queremos o dinheiro de volta pelos quarenta sacos.', 'É um pedido justo se a falta for provada.', ['refuse', 'record']],
    ['tu', 'If the count is confirmed, we will [deduct] it from your next invoice.', 'Se a contagem se confirmar, descontamos da sua próxima fatura.', 'Resolve o problema e já marca a próxima compra.', ['detect', 'deliver']],
  ], q: ['O lacre chegou inteiro e faltam sacos. Onde está o erro mais provável?', ['No carregamento, na origem', 'No navio', 'Na alfândega de lá'], 0, 'Com o lacre inteiro ninguém abriu a porta no caminho. A conta errada foi antes de lacrar.'] },
  { id: 'retorno', t: 'O cliente sumiu', onde: 'Faz duas semanas que você mandou a cotação para a Alemanha, sem resposta.', aula: 'bas-ingles', falas: [
    ['tu', 'I am following [up] on the offer I sent on the third.', 'Estou retomando a oferta que mandei no dia três.', 'Diga de qual oferta fala. Ele recebe dezenas.', ['down', 'out']],
    ['ele', 'Sorry, we have been [busy]. The price has expired, right?', 'Desculpa, andamos ocupados. O preço já venceu, certo?', 'Ele ainda tem interesse. Quem não quer nem responde.', ['bossy', 'easy']],
    ['tu', 'Yes, but I can [update] it today. Did your needs change?', 'Sim, mas posso atualizar hoje. A necessidade de vocês mudou?', 'A pergunta descobre o motivo do silêncio sem cobrar.', ['upload', 'unload']],
    ['ele', 'We need proof of origin under the [new] European rule.', 'Precisamos de prova de origem por causa da nova regra europeia.', 'É a lei contra desmatamento. Soja, café, carne e madeira entram; arroz e açúcar, não.', ['near', 'now']],
    ['tu', 'I will send the farm [location] with the new price.', 'Mando a localização da fazenda junto com o novo preço.', 'A regra pede o ponto no mapa onde o produto foi plantado.', ['vacation', 'collection']],
    ['ele', 'Great. If it is complete, we can [close] this week.', 'Ótimo. Se estiver completo, podemos fechar nesta semana.', 'Documento pronto vira vantagem de venda, não só obrigação.', ['cloth', 'cross']],
  ], q: ['Duas semanas sem resposta. O que escrever?', ['“Vocês receberam meu e-mail?”', 'A oferta, a data dela e uma pergunta sobre a necessidade', 'Um desconto sem ele pedir'], 1, 'Lembrar qual oferta e perguntar o que mudou dá a ele um jeito fácil de responder.'] },
];
if (typeof module !== 'undefined') module.exports = window.Cenas;

// Tela: uma fala por vez, em cinco voltas. Entender, falar junto, continuar quando a voz some, falar de memória e conversar.
window.TelaIngles = function (K) {
  'use strict';
  const { $, $$, ico, esc, tela, ir, avisar, RAPIDO, opcoes, mistura, volta } = K, C = window.Cenas, TEM = 'speechSynthesis' in window, VEZES = [1, 2, 3, 5];
  const VOLTAS = [['Entender', 'Ache a palavra que falta.'], ['Junto', 'Fale ao mesmo tempo que a voz.'], ['De memória', 'Olhe o português e fale em inglês.'], ['Conversa', 'A voz é o comprador. Você responde.'], ['Mais rápido', 'Conte a conversa três vezes, cada vez em menos tempo.']], TEMPOS = [60, 45, 30];
  let c = null, v = 0, i = 0, vezes = 2, aberta = false, ops = [], rec = null, som = '', pedido = 0, relogio = 0;
  const limpa = s => s.replace(/[[\]]/g, ''), alvo = s => s.match(/\[(.+?)\]/)[1];
  // na volta de memória só entram as suas falas
  const fila = () => v === 4 ? TEMPOS.map((_, k) => k) : c.falas.map((x, k) => k).filter(k => v !== 2 || c.falas[k][0] === 'tu');
  function falar(txt, n = vezes, quem = 'tu') {
    if (!TEM) return; const s = speechSynthesis, en = s.getVoices().filter(z => /^en[-_](US|GB)/i.test(z.lang)); s.cancel();
    for (let k = 0; k < n; k++) { const u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; u.rate = RAPIDO; const z = quem === 'ele' && en[1] ? en[1] : en[0]; if (z) u.voice = z; if (quem === 'ele') u.pitch = .85; s.speak(u); }
  }
  function para() { pedido++; clearInterval(relogio); relogio = 0; if (TEM) speechSynthesis.cancel(); if (rec) { try { if (rec.state !== 'inactive') rec.stop(); } catch { /* já parou */ } rec.stream.getTracks().forEach(t => t.stop()); rec = null; } if (som) { URL.revokeObjectURL(som); som = ''; } }
  const toca = () => { const x = c.falas[fila()[i]]; falar(limpa(x[1]), v === 3 ? 1 : vezes, x[0]); };

  function lista() { return `<h3 class="tit">Conversas de negócio</h3>${C.map(x => `<button class="pr" data-ir="p/ingles/${x.id}"><span><b>${esc(x.t)}</b><small>${esc(x.onde)}</small></span><span></span>${ico('frente')}</button>`).join('')}`; }
  function pinta() {
    const l = fila(), fim = i >= l.length, x = !fim && c.falas[l[i]], corpo = fim ? final() : passo(x);
    $('#ing').innerHTML = `<div class="partes corre" role="group" aria-label="Voltas">${VOLTAS.map(([n], k) => `<button data-e="ingvolta:${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div><div class="barra-f" role="img" aria-label="${fim ? 'Volta completa' : `Fala ${i + 1} de ${l.length}`}">${l.map((_, k) => `<i class="${k < i ? 'foi' : k === i ? 'on' : ''}"></i>`).join('')}</div>${corpo}`;
    const a = $('.partes [aria-pressed=true]'), p = a.parentElement; p.scrollLeft = a.offsetLeft - (p.clientWidth - a.offsetWidth) / 2;
  }
  // contar de novo com menos tempo dá fluência; corrigir entre uma vez e outra cuida do acerto. As pesquisas estão em Como estudar
  function contar() {
    const cab = `<p class="meta0">Vez ${i + 1} de 3<span>${VOLTAS[4][1]}</span></p>`;
    if (relogio) return `<section class="cartao falado tu">${cab}<p class="relogio" role="timer">${TEMPOS[i]}</p><div class="acoes"><button class="pil cheia" data-e="ingparou">Terminei</button></div></section>`;
    if (aberta) return `<section class="cartao falado tu">${cab}<p>${i < 2 ? 'Compare com a conversa e escolha um erro para corrigir na próxima vez.' : 'Compare com a conversa.'}</p><ul class="roteiro">${c.falas.map(x => `<li><span lang="en">${esc(limpa(x[1]))}</span><small>${esc(x[2])}</small></li>`).join('')}</ul><div class="acoes"><button class="pil cheia" data-e="ingprox">${i < 2 ? `Contar em ${TEMPOS[i + 1]} segundos` : 'Terminar'}</button></div></section>`;
    return `<section class="cartao falado tu">${cab}<p class="frase">Conte esta conversa em inglês, sem ler: o que cada um pediu e como terminou.</p><div class="acoes"><button class="pil cheia" data-e="ingconta">Começar, ${TEMPOS[i]} segundos</button></div></section>`;
  }
  function passo(x) {
    if (v === 4) return contar();
    const [quem, en, pt, pq] = x, w = alvo(en), inteiro = esc(limpa(en)), nome = quem === 'ele' ? 'Comprador' : 'Você', esconde = !aberta;
    const ouvir = TEM ? `<button class="pil" data-e="ingouvir">${ico('som')}Ouvir</button>` : '', conta = TEM && v < 2 ? `<button class="pil" data-e="ingvezes" aria-label="Quantas vezes a voz repete">${vezes} ${vezes > 1 ? 'vezes' : 'vez'}</button>` : '', prox = `<button class="pil cheia" data-e="ingprox">Próxima</button>`, porque = `<p class="ti"><b>O que ela faz no negócio</b>${esc(pq)}</p>`;
    const cab = `<p class="meta0">${nome}<span>${VOLTAS[v][1]}</span></p>`, frase = h => `<p class="en fala" lang="en">${h}</p>`, sub = `<p class="fraca">${esc(pt)}</p>`;
    if (v === 0) return `<section class="cartao falado ${quem}">${cab}${frase(esc(en).replace(/\[.+?\]/, `<mark>${esconde ? '\u00a0'.repeat(10) : esc(w)}</mark>`))}${sub}${esconde ? `<div class="tres">${ops.map(o => `<button class="opc" lang="en" data-e="ingop:${esc(o)}">${esc(o)}</button>`).join('')}</div>` : porque}<div class="acoes">${esconde ? '' : prox}${ouvir}${conta}</div></section>`;
    if (v === 1) return `<section class="cartao falado ${quem}">${cab}${frase(inteiro)}${sub}<div class="acoes">${prox}${ouvir}${conta}</div></section>`;
    if (v === 2) return `<section class="cartao falado tu">${cab}<p class="frase">${esc(pt)}</p>${esconde ? '' : `${frase(inteiro)}${porque}`}<div class="acoes">${esconde ? `<button class="pil cheia" data-e="ingmostra">Mostrar em inglês</button>` : prox}<button class="pil grava" data-e="inggrava">${rec ? 'Parar a gravação' : 'Gravar minha voz'}</button>${esconde ? '' : ouvir}${som ? `<button class="pil" data-e="ingminha">${ico('som')}Ouvir a minha</button>` : ''}</div></section>`;
    return `<section class="cartao falado ${quem}">${cab}${quem === 'ele' || aberta ? frase(inteiro) + sub : `<p class="frase">${esc(pt)}</p>`}<div class="acoes">${quem === 'ele' || aberta ? prox : '<button class="pil cheia" data-e="ingmostra">Já falei, conferir</button>'}${quem === 'ele' || aberta ? ouvir : ''}</div></section>`;
  }
  function final() {
    if (v < 4) return `<section class="cartao falado"><h3>Terminou esta volta</h3><p>A próxima é ${VOLTAS[v + 1][0].toLowerCase()}. ${VOLTAS[v + 1][1]}</p><div class="acoes"><button class="pil cheia" data-e="ingvolta:${v + 1}">Ir para a próxima</button><button class="pil" data-e="ingvolta:${v}">Repetir esta</button></div></section>`;
    const seg = C[(C.indexOf(c) + 1) % C.length]; return `<section class="cartao bloco"><h3>Agora o negócio</h3><p>${esc(c.q[0])}</p><div class="ops">${mistura(c.q[1].map((t, k) => ({ t, k }))).map(o => `<button class="opc" data-e="ingq:${o.k}">${esc(o.t)}</button>`).join('')}</div><div class="volta-r"></div></section><div class="acoes fimaula"><button class="pil cheia" data-ir="p/ingles/${seg.id}">${esc(seg.t)}${ico('frente')}</button><button class="pil" data-ir="t/${c.aula}">Aula deste assunto</button></div>`;
  }
  const nova = () => { aberta = false; const x = c.falas[fila()[i]]; ops = x && v === 0 ? mistura([alvo(x[1]), ...x[4]]) : []; };
  function abrir(id) {
    const a = C.find(x => x.id === id); if (!a) { ir('estudar'); return; } para(); c = a; v = 0; i = 0; nova();
    tela(`<div class="pg estreita pan"><header><div class="cz">${volta('p/ingles', 'Inglês')}<h2>${esc(c.t)}</h2></div></header><p class="onde">${esc(c.onde)}</p><div id="ing"></div></div>`); pinta(); return para;
  }
  const indice = () => tela(`<div class="pg estreita pan"><header><div class="cz">${volta('praticar', 'Praticar')}<h2>Inglês</h2></div></header>${lista()}</div>`);
  const A = {
    ingouvir: toca, ingvezes() { vezes = VEZES[(VEZES.indexOf(vezes) + 1) % VEZES.length]; pinta(); }, ingvolta(k) { para(); v = +k; i = 0; nova(); pinta(); if (v) toca2(); },
    ingprox() { para(); i++; nova(); pinta(); if (v && i < fila().length) toca2(); }, ingmostra() { aberta = true; pinta(); if (v !== 2) falar(limpa(c.falas[fila()[i]][1]), 1, c.falas[fila()[i]][0]); },
    ingop(o, b) { if (o === alvo(c.falas[fila()[i]][1])) { aberta = true; pinta(); toca(); } else { b.classList.add('ruim'); b.disabled = true; } },
    ingq(k, b) { if (+k === c.q[2]) b.classList.add('boa'); opcoes(b, c.q[2], c.q[3]); },
    // o microfone só abre aqui, e a gravação não sai do aparelho nem fica guardada
    async inggrava() {
      if (rec) { rec.stop(); return; } if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { avisar('Este navegador não grava. Fale em voz alta e confira.'); return; }
      const eu = ++pedido; let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { avisar('O microfone não foi liberado'); return; } if (eu !== pedido || !$('#ing')) { s.getTracks().forEach(t => t.stop()); return; }
      const p = [], r = new MediaRecorder(s); rec = r; r.ondataavailable = e => p.push(e.data); r.onstop = () => { s.getTracks().forEach(t => t.stop()); if (rec !== r) return; rec = null; if (som) URL.revokeObjectURL(som); som = URL.createObjectURL(new Blob(p, { type: r.mimeType })); aberta = true; if ($('#ing')) pinta(); }; if (TEM) speechSynthesis.cancel(); r.start(); pinta();
    },
    ingconta() { para(); let s = TEMPOS[i]; relogio = 1; pinta(); relogio = setInterval(() => { const e = $('.relogio'); if (!e) { para(); return; } e.textContent = --s; if (s <= 0) A.ingparou(); }, 1000); }, ingparou() { para(); aberta = true; pinta(); },
    ingminha() { if (TEM) speechSynthesis.cancel(); new Audio(som).play().catch(() => avisar('Não deu para tocar a gravação')); },
  };
  // na conversa e na memória a voz não entrega a resposta
  const toca2 = () => { const x = c.falas[fila()[i]]; if (v === 2 || v === 4 || (v === 3 && x[0] === 'tu')) return; toca(); };
  function teste(ve) {
    for (const x of C) { abrir(x.id); for (let r = 0; r < 5; r++) { A.ingvolta(r); const n = fila().length; ve(`${x.id}: volta ${r + 1} tem fala`, n >= 3); if (r === 0) for (const o of [...$$('.tres .opc')]) if (o.textContent === alvo(x.falas[0][1])) { A.ingop(o.textContent, o); break; } if (r === 4) { ve(`${x.id}: três tempos, cada vez menor`, n === 3 && TEMPOS.every((t, k) => !k || t < TEMPOS[k - 1])); A.ingconta(); ve(`${x.id}: o relógio começa e o texto fica escondido`, !!$('.relogio') && !$('.roteiro')); A.ingparou(); ve(`${x.id}: depois de falar, a conversa aparece para corrigir`, $$('.roteiro li').length === x.falas.length && !relogio); } if (r === 2) ve(`${x.id}: a resposta começa escondida`, !$('.fala')); for (let k = 0; k < n; k++) A.ingprox(); ve(`${x.id}: volta ${r + 1} termina`, r < 4 ? !!$('[data-e^="ingvolta:"].cheia') : $$('.ops .opc').length === 3); } }
    para();
  }
  return { abrir: a => (a ? abrir(a) : void indice()), lista, A, doDia: n => C[((n % C.length) + C.length) % C.length], rotas: () => ['p/ingles', ...C.map(x => 'p/ingles/' + x.id)], teste };
};
