// Conduzir um embarque: uma venda de arroz em nove decisões. A tela não corrige na hora: a consequência chega dias depois, como no trabalho.
// Este arquivo é dono da história e da conta. Tudo sai das escolhas, então desfazer é tirar a última. Números inventados.
(function () {
  'use strict';
  // 250 t em dez contêineres: vende a 550, compra a 470, frete a 45 por tonelada, mais inspeção e seguro
  const VENDA = 250 * 550, PLANO = VENDA - 250 * 470 - 250 * 45 - 1250, COMPRA = 250 * 470, DOLAR = 5.4, FIM = [5.25, 5.5];
  const virada = d => Math.round(COMPRA * (FIM[d] - DOLAR) / FIM[d]), real = v => 'R$ ' + v.toFixed(2).replace('.', ',');
  // cada opção: [texto, custo na hora, o que acontece na hora, [passo em que volta, valor, texto]]. b é a melhor
  const passos = [
    { dia: 1, de: 'Cliente em Dacar', t: 'Chega um pedido de arroz', m: ['“We need 250 MT long grain white rice, 5% broken, 50 kg bags, CIP Dakar. Please send your best price today.”', 'Você trabalha numa trading de Pelotas. O preço planejado é de US$ 550 por tonelada.'], b: 2, id: 'tra-arroz',
      o: [['Mando o preço de US$ 550 agora, antes que ele procure outro', 0, 'O cliente aceitou no mesmo dia.', [4, -1760, 'O cliente avisa que só paga 30 dias depois de receber os documentos. A forma de pagamento não estava na oferta. Você paga os juros desse mês.']],
        ['Dou 5% de desconto para garantir a venda', -6875, 'O cliente aceitou na hora. O desconto levou quase todo o ganho da operação.'],
        ['Pergunto a safra, o prazo e a forma de pagamento antes de dar o preço', 0, 'Ele respondeu em duas horas: 20% de sinal e o resto contra documentos. Aceitou os US$ 550.']],
      pq: 'O preço depende do prazo e do pagamento. Quem dá o preço antes de perguntar aceita as condições do outro.' },
    { dia: 3, de: 'Arrozeira', t: 'De quem e como comprar', m: ['“Tenho Tipo 1 pronto a US$ 465 por tonelada. Com laudo garantindo no máximo 5% de quebrados, fica em US$ 470.”', 'A venda já está fechada: 250 toneladas, com 5% de quebrados no máximo.'], b: 0, id: 'tra-contrato',
      o: [['Compro as 250 toneladas a US$ 470, com o laudo', 0, 'O lote foi separado com laudo de 4,6% de quebrados.'],
        ['Compro o Tipo 1 a US$ 465 e economizo US$ 1.250', 1250, 'A compra saiu mais barata do que o plano.', [6, -3000, 'O certificado saiu com 6,2% de quebrados. É Tipo 1 no Brasil, mas passa dos 5% do contrato. O cliente só aceitou com desconto de US$ 12 por tonelada.']],
        ['Compro metade agora e espero o preço cair para comprar o resto', 0, 'Metade do lote está garantida.', [3, -1750, 'O arroz subiu US$ 14 por tonelada. Você já tinha vendido tudo e precisou comprar as 125 toneladas que faltavam.']]],
      pq: 'O que vale é o que está no contrato de venda. A compra precisa ter a mesma quantidade e a mesma qualidade.' },
    { dia: 5, de: 'Banco', t: 'O dólar que você vai receber', m: [`O dólar está a ${real(DOLAR)}. O cliente paga em dólar, daqui a umas sete semanas. A arrozeira recebe em reais, com o preço já fechado.`, 'O banco oferece travar a taxa de hoje.'], b: 1, id: 'fin-hedge',
      o: [['Espero, porque o dólar pode subir', 0, 'Nada foi travado.', [9, d => virada(d), d => `O dólar chegou a ${real(FIM[d])} no dia do pagamento. ${d ? 'Subiu, e você ganhou. Foi sorte: com a queda, teria perdido.' : 'Caiu, e os mesmos dólares compraram menos reais para pagar a arrozeira.'}`]],
        ['Travo só o valor que preciso para pagar a arrozeira', -300, 'O banco travou a taxa. O custo foi de US$ 300.'],
        ['Travo o dobro, para ganhar se o dólar cair', -300, 'O banco travou o dobro do que você precisa.', [9, d => -virada(d), d => `O dólar chegou a ${real(FIM[d])}. ${d ? 'Subiu, e a parte que você travou a mais deu prejuízo.' : 'Caiu, e a parte a mais deu ganho. Foi sorte: isso era uma aposta, e não proteção.'}`]]],
      pq: 'Travar o que você precisa tira o dólar da conta. Esperar ou travar a mais é apostar, mesmo quando dá certo.' },
    { dia: 10, de: 'Arrozeira', t: 'Quem confere a carga', m: ['“Já contratei uma supervisora muito boa para o carregamento da semana que vem.”', 'O contrato com o cliente traz o nome de outra supervisora.'], b: 1, id: 'tra-inspecao',
      o: [['Deixo assim, porque a empresa é séria', 0, 'A arrozeira agradeceu.', [8, -2750, 'O banco em Dacar recusou o certificado, porque o nome não era o do contrato. O cliente só aceitou os documentos com 2% de desconto.']],
        ['Troco pela supervisora que está no contrato', -150, 'A arrozeira cancelou a outra. A troca custou US$ 150.'],
        ['Contrato as duas, por segurança', -900, 'As duas vão ao carregamento, e você paga pelas duas.']],
      pq: 'Quem confere os documentos compara o nome escrito. Não importa se a outra empresa também é boa.' },
    { dia: 14, de: 'Agente de carga', t: 'O prazo do terminal', m: ['“O navio está reservado. O terminal recebe os contêineres até o dia 24, às 18 horas. Para quando marco os caminhões?”', 'O contrato pede embarque neste mês.'], b: 2, id: 'log-exportar',
      o: [['Para o dia 24, e assim não pago armazenagem', 0, 'Os caminhões ficaram para o último dia.', [6, -1800, 'Um caminhão quebrou no dia 24. Três contêineres perderam o prazo e foram no navio seguinte, com taxa e frete novos.']],
        ['Troco para o navio da semana seguinte, com mais folga', 0, 'A reserva passou para o outro navio.', [6, -1375, 'O navio saiu depois do prazo do contrato. O cliente aceitou com 1% de desconto.']],
        ['Para o dia 22, mesmo pagando dois dias de armazenagem', -200, 'Os caminhões ficaram para o dia 22.']],
      pq: 'O prazo do navio não espera. Dois dias de armazenagem custam menos do que perder o embarque.' },
    { dia: 20, de: 'Encarregado do carregamento', t: 'Começou a chover', m: ['“Faltam quatro contêineres e a chuva começou. O pessoal quer terminar hoje. Continuo?”', 'Os sacos passam por um trecho descoberto entre o armazém e o contêiner.'], b: 0, id: 'bas-carga',
      o: [['Paro, fecho os contêineres e termino amanhã', -350, 'O carregamento terminou no dia seguinte, com tempo seco. Os caminhões cobraram US$ 350 pela espera.'],
        ['Continuo rápido, porque é pouca chuva', 0, 'O carregamento terminou no mesmo dia.', [8, -5500, 'O cliente abriu os contêineres e achou 10 toneladas com mofo. A umidade entrou antes do embarque, então o prejuízo é seu.']],
        ['Continuo e coloco sacos que absorvem umidade', -150, 'O carregamento terminou no mesmo dia, com o absorvente dentro.', [8, -2200, 'O absorvente ajudou, mas 4 toneladas chegaram com mofo. A umidade entrou antes do embarque, então o prejuízo é seu.']]],
      pq: 'Arroz molhado mofa durante a viagem. Parar custa um dia, e continuar pode custar a carga.' },
    { dia: 27, de: 'Agente de carga', t: 'O rascunho do B/L', m: ['“Attached is the draft B/L. Please revert by EOB, otherwise we will issue the originals as is.”'], b: 1, id: 'log-documentos',
      doc: d => [['', 'Fatura e packing list', 'Rascunho do B/L'], ['Cliente', 'TERANGA FOODS SARL', d ? 'TERANGA FOODS SARL' : 'TERANGA FOOD SARL'], ['Volumes', '5.000 sacos', d ? '5.500 sacos' : '5.000 sacos'], ['Peso líquido', '250.000 kg', 'Não aparece'], ['Peso bruto', '251.000 kg', '251.000 kg'], ['Destino', 'Dacar', 'Dacar']],
      o: [['Respondo que está tudo certo', 0, 'Os originais foram emitidos como estavam no rascunho.', [7, -600, d => `O banco achou o erro ${d ? 'na quantidade de sacos' : 'no nome do cliente'}. Foi preciso devolver os originais e pagar por novos.`]],
        [d => (d ? 'Peço para corrigir a quantidade de sacos' : 'Peço para corrigir o nome do cliente'), 0, 'O agente corrigiu em uma hora, de graça.'],
        ['Peço para trocar o peso para 250.000 kg', -200, 'O agente trocou o peso e cobrou uma taxa.', [7, -600, d => `O banco recusou o B/L: o peso bruto ficou errado, e ${d ? 'a quantidade de sacos' : 'o nome do cliente'} também estava. Foi preciso pagar por novos originais.`]]],
      pq: 'O B/L usa o peso bruto, então os 251.000 kg estavam certos. O erro estava em outra linha, e corrigir o rascunho costuma ser de graça.' },
    { dia: 36, de: 'Cliente em Dacar', t: 'O cliente quer o B/L original', m: ['“The vessel arrives soon. Please courier the original B/L directly to us today. We will pay next week, no problem.”', 'O combinado era entregar os documentos pelo banco, contra o pagamento.'], b: 2, id: 'log-maritimo',
      o: [['Mando hoje, para o cliente não ficar parado', 0, 'O cliente agradeceu e recebeu o original.', [9, -5500, 'Com o original na mão, ele retirou o arroz e só pagou dois meses depois, com 4% de desconto.']],
        ['Mando se ele pagar metade agora', 0, 'Ele pagou a metade e recebeu o original.', [9, -2750, 'Ele retirou a carga inteira. A outra metade só veio depois de muita cobrança, com desconto.']],
        ['Mantenho pelo banco: ele recebe o original quando pagar', 0, 'O cliente reclamou um pouco, pagou e recebeu os documentos no banco.']],
      pq: 'Quem tem o original retira a carga. Depois de entregar, você não tem mais como garantir o pagamento.' },
    { dia: 45, de: 'Cliente em Dacar', t: 'Um contêiner caiu', m: ['“One container fell during discharge in Dakar. 50 bags are lost. We want a discount.”', 'A venda foi em CIP, com seguro de cobertura ampla. O certificado do embarque não mostrou esse problema.'], b: 0, id: 'log-seguro',
      o: [['Mando a apólice e o certificado e ajudo o cliente a acionar o seguro', 0, 'O seguro pagou os 50 sacos, e o cliente já perguntou pelo próximo lote.'],
        ['Dou 1% de desconto para não brigar', -1375, 'O cliente aceitou o desconto. E também recebeu do seguro.'],
        ['Respondo que o problema não é meu', 0, 'Pela regra, o risco era mesmo dele. Mas ele ficou sem ajuda e não voltou a comprar.']],
      pq: 'Em CIP, o risco já era do comprador, e o seguro existe para isso. Ajudar custa meia hora e mantém o cliente.' },
  ];
  const de = (v, d) => (typeof v === 'function' ? v(d) : v);
  // d é o sorteio da partida (dólar e erro do B/L); r é a lista de escolhas. Devolve tudo que a tela mostra
  function conta(d, r) {
    const n = r.length, fatos = [], cada = r.map((e, i) => {
      const [txt, v, agora, dep] = passos[i].o[e], volta = dep ? de(dep[1], d) : 0;
      if (dep && dep[0] <= n) fatos.push({ em: dep[0], v: volta, t: de(dep[2], d), i });
      return { i, e, txt: de(txt, d), agora, v, volta, em: dep ? dep[0] : -1, boa: e === passos[i].b };
    });
    const ganho = PLANO + cada.reduce((s, c) => s + c.v + (c.em >= 0 && c.em <= n ? c.volta : 0), 0);
    const perda = cada.reduce((s, c) => s - Math.min(0, c.v) - (c.em >= 0 && c.em <= n ? Math.min(0, c.volta) : 0), 0);
    return { ganho, perda, fatos: fatos.filter(f => f.em === n), cada, fim: n === passos.length };
  }
  window.Embarque = { passos, conta, PLANO, VENDA, texto: de, melhor: conta(0, passos.map(p => p.b)).ganho };
})();
