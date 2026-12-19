const assert = require('node:assert/strict');
const WebSocket = require('ws');
const { servidor } = require('../server/index');
const caso = require('../server/caso');

function cliente(porta) {
  const ws = new WebSocket(`ws://localhost:${porta}`);
  const c = { ws, estado: null, jogadorId: null, erros: [], brutos: [] };
  ws.on('message', (raw) => {
    c.brutos.push(raw.toString());
    const m = JSON.parse(raw.toString());
    if (m.tipo === 'estado') c.estado = m.estado;
    if (m.tipo === 'entrou') c.jogadorId = m.jogadorId;
    if (m.tipo === 'erro') c.erros.push(m.texto);
  });
  c.pronto = new Promise((r) => ws.on('open', r));
  c.enviar = (o) => ws.send(JSON.stringify(o));
  return c;
}
const espera = (ms = 80) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => servidor.listen(0, r));
  const porta = servidor.address().port;

  const ana = cliente(porta), beto = cliente(porta), caio = cliente(porta);
  await Promise.all([ana.pronto, beto.pronto, caio.pronto]);

  ana.enviar({ tipo: 'criar', nome: 'Ana' });
  await espera();
  const codigo = ana.estado.codigo;
  assert.match(codigo, /^[A-Z]{4}$/);

  beto.enviar({ tipo: 'entrar', codigo, nome: 'Beto' });
  caio.enviar({ tipo: 'entrar', codigo: codigo.toLowerCase(), nome: 'Caio' });
  await espera();
  assert.equal(ana.estado.jogadores.length, 3);

  // nome repetido e sala inexistente
  const dup = cliente(porta); await dup.pronto;
  dup.enviar({ tipo: 'entrar', codigo, nome: 'ana' }); await espera();
  assert.ok(dup.erros.some((e) => /mesmo nome|outro/.test(e) || /Já existe/.test(e)));
  dup.enviar({ tipo: 'entrar', codigo: 'ZZZZ', nome: 'Dani' }); await espera();
  assert.ok(dup.erros.some((e) => /não encontrada/.test(e)));

  // só o anfitrião inicia
  beto.enviar({ tipo: 'iniciar' }); await espera();
  assert.equal(ana.estado.iniciado, false);
  assert.ok(beto.erros.length > 0);
  ana.enviar({ tipo: 'iniciar' }); await espera();
  assert.equal(ana.estado.iniciado, true);

  // cada um vê apenas as próprias pistas; ninguém recebe o gabarito
  const fase1 = caso.pistas.filter((p) => p.fase === 1).length;
  assert.equal(ana.estado.pistas.length, fase1);
  for (const c of [ana, beto, caio]) {
    const visiveis = c.estado.pistas.filter((p) => p.texto).length;
    assert.ok(visiveis > 0 && visiveis < fase1, 'pistas devem estar repartidas');
    for (const raw of c.brutos) {
      assert.ok(!raw.includes('"correta"'), 'gabarito vazou');
      assert.ok(!raw.includes('FRJ-4C21'), 'pista da fase 3 vazou antes da hora');
      assert.ok(!raw.includes('"dicas"'), 'dicas vazaram');
    }
  }
  assert.equal(
    new Set([ana, beto, caio].flatMap((c) => c.estado.pistas.filter((p) => p.texto).map((p) => p.id))).size,
    fase1,
    'toda pista tem exatamente um dono'
  );

  // compartilhar: só o dono consegue
  const doBeto = beto.estado.pistas.find((p) => p.doMeu);
  ana.enviar({ tipo: 'compartilhar', pistaId: doBeto.id }); await espera();
  assert.equal(caio.estado.pistas.find((p) => p.id === doBeto.id).texto, undefined);
  beto.enviar({ tipo: 'compartilhar', pistaId: doBeto.id }); await espera();
  assert.ok(caio.estado.pistas.find((p) => p.id === doBeto.id).texto);

  // resposta errada: dá pista de quantas acertou, sem dizer quais
  ana.enviar({ tipo: 'responder', objetivoId: 'o1', respostas: [1, 0] }); await espera();
  assert.match(ana.estado.chat.at(-1).texto, /1 de 2/);
  ana.enviar({ tipo: 'responder', objetivoId: 'o1', respostas: [0, 0] }); await espera();
  assert.match(ana.estado.chat.at(-1).texto, /Nada disso/);

  // objetivo 2 ainda não pode ser respondido
  ana.enviar({ tipo: 'responder', objetivoId: 'o2', respostas: [[0], [4]] }); await espera();
  assert.equal(ana.estado.objetivo.id, 'o1');

  // dicas
  ana.enviar({ tipo: 'dica' }); await espera();
  assert.match(ana.estado.chat.at(-1).texto, /Dica 1 de 3/);

  // gabaritos corretos avançam as fases
  ana.enviar({ tipo: 'responder', objetivoId: 'o1', respostas: [1, 1] }); await espera();
  assert.equal(ana.estado.objetivo.id, 'o2');
  assert.equal(ana.estado.pistas.length, caso.pistas.filter((p) => p.fase <= 2).length);

  ana.enviar({ tipo: 'responder', objetivoId: 'o2', respostas: [[0, 1, 2, 3], [4, 5]] }); await espera();
  assert.equal(ana.estado.objetivo.id, 'o3');
  assert.equal(ana.estado.pistas.length, caso.pistas.length);

  // reconexão: caio perde a conexão e volta com o mesmo id
  const idCaio = caio.jogadorId;
  caio.ws.close(); await espera();
  assert.equal(ana.estado.jogadores.find((j) => j.id === idCaio).online, false);
  const caio2 = cliente(porta); await caio2.pronto;
  caio2.enviar({ tipo: 'entrar', codigo, nome: 'Caio', jogadorId: idCaio }); await espera();
  assert.equal(caio2.estado.voce, idCaio);
  assert.equal(ana.estado.jogadores.length, 3);

  // marcas e caderno
  ana.enviar({ tipo: 'marcar', suspeitoId: 'claudio', status: 'suspeito' });
  ana.enviar({ tipo: 'marcar', suspeitoId: 'xxx', status: 'suspeito' });
  ana.enviar({ tipo: 'nota', texto: '<b>teste</b> portão 14h52' });
  await espera();
  assert.equal(caio2.estado.marcas.claudio, 'suspeito');
  assert.equal(caio2.estado.caderno[0].texto, 'bteste/b portão 14h52');
  assert.ok(!caio2.estado.caderno[0].texto.includes('<'));

  // final
  ana.enviar({ tipo: 'responder', objetivoId: 'o3', respostas: [5, 1, 1] }); await espera();
  assert.equal(ana.estado.finalizado, true);
  assert.ok(ana.estado.epilogo.texto.length > 0);
  assert.ok(ana.estado.resultado.titulo);
  assert.equal(ana.estado.objetivo, null);

  // modo "aberto": todos veem tudo; só o anfitrião escolhe, e só antes de começar
  const x1 = cliente(porta), x2 = cliente(porta); await Promise.all([x1.pronto, x2.pronto]);
  x1.enviar({ tipo: 'criar', nome: 'X1' }); await espera();
  x2.enviar({ tipo: 'entrar', codigo: x1.estado.codigo, nome: 'X2' }); await espera();
  assert.equal(x1.estado.modo, 'dividido');
  x2.enviar({ tipo: 'modo', modo: 'aberto' }); await espera();
  assert.equal(x1.estado.modo, 'dividido', 'só o anfitrião escolhe o modo');
  x1.enviar({ tipo: 'modo', modo: 'aberto' }); await espera();
  assert.equal(x2.estado.modo, 'aberto');
  x1.enviar({ tipo: 'iniciar' }); await espera();
  assert.equal(x2.estado.pistas.filter((p) => p.texto).length, fase1, 'modo aberto: todos veem tudo');
  x1.enviar({ tipo: 'modo', modo: 'dividido' }); await espera();
  assert.equal(x1.estado.modo, 'aberto', 'não muda o modo depois de começar');

  // jogo solo: tudo já vem aberto, sem nada para compartilhar
  const solo = cliente(porta); await solo.pronto;
  solo.enviar({ tipo: 'criar', nome: 'Solo' }); await espera();
  solo.enviar({ tipo: 'iniciar' }); await espera();
  assert.equal(solo.estado.modo, 'aberto');
  assert.equal(solo.estado.pistas.filter((p) => p.texto).length, fase1);
  assert.ok(solo.estado.pistas.every((p) => p.compartilhada));

  // entrar depois de iniciado só com nome de quem já estava
  const intruso = cliente(porta); await intruso.pronto;
  intruso.enviar({ tipo: 'entrar', codigo: solo.estado.codigo, nome: 'Intruso' }); await espera();
  assert.ok(intruso.erros.some((e) => /já começou/.test(e)));

  console.log('OK: todos os testes passaram');
  process.exit(0);
})().catch((e) => { console.error('FALHOU:', e); process.exit(1); });
