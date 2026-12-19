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

// acha tudo o que está disponível agora, só mexendo na casa e perguntando
async function explorar(c) {
  for (const o of c.estado.objetos) c.enviar({ tipo: 'vasculhar', objetoId: o.id });
  for (const q of c.estado.perguntas) c.enviar({ tipo: 'perguntar', perguntaId: q.id });
  await espera(200);
}
const atePista = (fase) => caso.pistas.filter((p) => p.fase <= fase).length;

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

  // ninguém começa com pista; achar é o que libera
  const fase1 = atePista(1);
  assert.equal(ana.estado.pistas.length, 0);
  beto.enviar({ tipo: 'vasculhar', objetoId: 'porta_comprimidos' }); await espera();
  assert.ok(beto.estado.pistas.find((p) => p.id === 'p05').texto);
  assert.equal(ana.estado.pistas.find((p) => p.id === 'p05').texto, undefined, 'só quem achou lê');

  // objeto e pergunta de fase futura não funcionam
  ana.enviar({ tipo: 'vasculhar', objetoId: 'painel_portao' });
  ana.enviar({ tipo: 'perguntar', perguntaId: 'i_claudio_domingo' }); await espera();
  assert.equal(ana.estado.pistas.length, 1);

  // confronto com prova que o jogador não vê é ignorado
  ana.enviar({ tipo: 'confrontar', suspeitoId: 'marta', pistaId: 'p05' }); await espera();
  assert.equal(ana.estado.confrontos.length, 0);

  await explorar(ana);
  assert.equal(ana.estado.pistas.length, fase1, 'todas as pistas da fase 1 são alcançáveis');
  for (const c of [ana, beto, caio]) {
    for (const raw of c.brutos) {
      assert.ok(!raw.includes('"correta"'), 'gabarito vazou');
      assert.ok(!raw.includes('FRJ-4C21'), 'pista da fase 3 vazou antes da hora');
      assert.ok(!raw.includes('"dicas"'), 'dicas vazaram');
      assert.ok(!raw.includes('painel_portao'), 'objeto da fase 3 vazou antes da hora');
    }
  }

  // compartilhar: só o dono consegue
  ana.enviar({ tipo: 'compartilhar', pistaId: 'p05' }); await espera();
  assert.equal(caio.estado.pistas.find((p) => p.id === 'p05').texto, undefined);
  beto.enviar({ tipo: 'compartilhar', pistaId: 'p05' }); await espera();
  assert.ok(caio.estado.pistas.find((p) => p.id === 'p05').texto);

  // confronto: reação para o grupo, sem repetir
  caio.enviar({ tipo: 'confrontar', suspeitoId: 'marta', pistaId: 'p05' });
  caio.enviar({ tipo: 'confrontar', suspeitoId: 'marta', pistaId: 'p05' }); await espera();
  assert.equal(ana.estado.confrontos.length, 1);
  assert.match(ana.estado.confrontos[0].resposta, /branco/);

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
  await explorar(ana);
  assert.equal(ana.estado.pistas.length, atePista(2), 'fase 2 alcançável');

  ana.enviar({ tipo: 'responder', objetivoId: 'o2', respostas: [[0, 1, 2, 3], [4, 5]] }); await espera();
  assert.equal(ana.estado.objetivo.id, 'o3');
  await explorar(ana);
  assert.equal(ana.estado.pistas.length, caso.pistas.length, 'fase 3 alcançável');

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
  await explorar(x1);
  assert.equal(x2.estado.pistas.filter((p) => p.texto).length, fase1, 'modo aberto: todos veem tudo');
  x1.enviar({ tipo: 'modo', modo: 'dividido' }); await espera();
  assert.equal(x1.estado.modo, 'aberto', 'não muda o modo depois de começar');

  // jogo solo: tudo já vem aberto, sem nada para compartilhar
  const solo = cliente(porta); await solo.pronto;
  solo.enviar({ tipo: 'criar', nome: 'Solo' }); await espera();
  solo.enviar({ tipo: 'iniciar' }); await espera();
  assert.equal(solo.estado.modo, 'aberto');
  await explorar(solo);
  assert.equal(solo.estado.pistas.filter((p) => p.texto).length, fase1);
  assert.ok(solo.estado.pistas.every((p) => p.compartilhada));

  // entrar depois de iniciado só com nome de quem já estava
  const intruso = cliente(porta); await intruso.pronto;
  intruso.enviar({ tipo: 'entrar', codigo: solo.estado.codigo, nome: 'Intruso' }); await espera();
  assert.ok(intruso.erros.some((e) => /já começou/.test(e)));

  console.log('OK: todos os testes passaram');
  process.exit(0);
})().catch((e) => { console.error('FALHOU:', e); process.exit(1); });
