const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const caso = require('./caso');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_JOGADORES = 6;
const SALA_TTL_MS = 24 * 60 * 60 * 1000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

// ---------- Estado ----------
const salas = new Map(); // codigo -> sala

function gerarCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sem I e O, para não confundir
  for (let t = 0; t < 50; t++) {
    let c = '';
    for (let i = 0; i < 4; i++) c += letras[crypto.randomInt(letras.length)];
    if (!salas.has(c)) return c;
  }
  throw new Error('sem códigos livres');
}

function novaSala() {
  const codigo = gerarCodigo();
  const sala = {
    codigo,
    criada: Date.now(),
    atividade: Date.now(),
    jogadores: [], // { id, nome, ws|null }
    anfitriao: null,
    iniciado: false,
    modo: 'dividido', // 'dividido' (pistas repartidas) ou 'aberto' (todos veem tudo)
    fase: 0,
    pistasLiberadas: [], // { id, dono (jogador id), compartilhada }
    objetivosResolvidos: [],
    tentativas: {}, // objId -> n
    dicasUsadas: {}, // objId -> n
    chat: [], // { de: 'delegado' | nome, texto, quando }
    caderno: [], // { autor, texto, quando }
    marcas: {}, // suspeitoId -> 'neutro'|'suspeito'|'descartado'
    vasculhados: {}, // objetoId -> nome de quem vasculhou
    perguntadas: {}, // perguntaId -> nome de quem perguntou
    confrontos: [],
    grade: {}, // 'suspeito:item' -> 'x' | 'v'
    finalizado: false,
  };
  salas.set(codigo, sala);
  return sala;
}

function limparNome(n) {
  return String(n || '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, 20);
}

function limparTexto(t, max = 400) {
  return String(t || '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, max);
}

function msgDelegado(sala, texto) {
  sala.chat.push({ de: 'delegado', texto, quando: Date.now() });
  if (sala.chat.length > 200) sala.chat.shift();
}

// ---------- Lógica do jogo ----------
function objetivoAtual(sala) {
  if (!sala.iniciado || sala.finalizado) return null;
  return caso.objetivos.find((o) => !sala.objetivosResolvidos.includes(o.id)) || null;
}

// Uma pista só entra no jogo quando alguém a encontra.
function achar(sala, jogador, pistaId) {
  if (sala.pistasLiberadas.some((x) => x.id === pistaId)) return;
  sala.pistasLiberadas.push({ id: pistaId, dono: jogador.id, compartilhada: sala.modo === 'aberto' });
}

function vasculhar(sala, jogador, objetoId) {
  const o = caso.objetos.find((x) => x.id === objetoId);
  if (!sala.iniciado || !o || o.fase > sala.fase || sala.vasculhados[o.id]) return;
  sala.vasculhados[o.id] = jogador.nome;
  if (o.pista) achar(sala, jogador, o.pista);
}

function perguntar(sala, jogador, perguntaId) {
  const q = caso.perguntas.find((x) => x.id === perguntaId);
  if (!sala.iniciado || !q || q.fase > sala.fase || sala.perguntadas[q.id]) return;
  sala.perguntadas[q.id] = jogador.nome;
  if (q.pista) achar(sala, jogador, q.pista);
}

function confrontar(sala, jogador, suspeitoId, pistaId) {
  if (!caso.suspeitos.some((s) => s.id === suspeitoId)) return;
  const l = sala.pistasLiberadas.find((x) => x.id === pistaId);
  if (!l || (l.dono !== jogador.id && !l.compartilhada)) return;
  if (sala.confrontos.some((c) => c.suspeito === suspeitoId && c.pista === pistaId)) return;
  l.compartilhada = true; // prova mostrada vira pública
  sala.confrontos.push({
    suspeito: suspeitoId,
    pista: pistaId,
    por: jogador.nome,
    resposta: caso.reacoes[suspeitoId + ':' + pistaId] || caso.semReacao,
  });
}

function iniciar(sala) {
  if (sala.jogadores.length < 2) sala.modo = 'aberto'; // sozinho não há com quem dividir
  sala.iniciado = true;
  sala.fase = 1;
  msgDelegado(
    sala,
    'Aqui é o Delegado. Vasculhem a casa e interroguem as pessoas. Quem achar uma pista, mostre ao grupo. Tragam as teorias: só libero o próximo passo quando estiverem certos.'
  );
}

function pontuacao(sala) {
  const dicas = Object.values(sala.dicasUsadas).reduce((a, b) => a + b, 0);
  const erros = Object.entries(sala.tentativas).reduce((a, [, n]) => a + Math.max(0, n - 1), 0);
  const penalidade = dicas * 2 + erros;
  let titulo = 'Detetive Lendário';
  if (penalidade > 3) titulo = 'Detetive Sênior';
  if (penalidade > 8) titulo = 'Detetive Experiente';
  if (penalidade > 14) titulo = 'Detetive Aprendiz';
  return { dicas, erros, titulo };
}

function responder(sala, jogador, objId, respostas) {
  const obj = objetivoAtual(sala);
  if (!obj || obj.id !== objId) return;
  if (!Array.isArray(respostas) || respostas.length !== obj.perguntas.length) return;

  let certas = 0;
  obj.perguntas.forEach((q, i) => {
    const r = respostas[i];
    if (q.tipo === 'unica') {
      if (Number(r) === q.correta) certas++;
    } else {
      const marcadas = (Array.isArray(r) ? r : []).map(Number).sort((a, b) => a - b);
      const gab = [...q.correta].sort((a, b) => a - b);
      if (marcadas.length === gab.length && marcadas.every((v, k) => v === gab[k])) certas++;
    }
  });

  sala.tentativas[obj.id] = (sala.tentativas[obj.id] || 0) + 1;
  msgDelegado(sala, `${jogador.nome} apresentou uma teoria ao Delegado.`);

  if (certas === obj.perguntas.length) {
    sala.objetivosResolvidos.push(obj.id);
    msgDelegado(sala, obj.sucesso);
    const proximo = caso.objetivos.find((o) => !sala.objetivosResolvidos.includes(o.id));
    if (proximo) {
      sala.fase = proximo.fase;
      msgDelegado(sala, `Há coisas novas para achar na casa. ${proximo.titulo}.`);
    } else {
      sala.finalizado = true;
    }
  } else {
    const falta = obj.perguntas.length - certas;
    const texto =
      certas === 0
        ? 'Nada disso fecha. Revisem as pistas e tentem de novo.'
        : `${certas} de ${obj.perguntas.length} respostas estão certas. Ainda ${falta === 1 ? 'falta' : 'faltam'} ${falta}. Não vou dizer quais.`;
    msgDelegado(sala, texto);
  }
}

function pedirDica(sala, jogador) {
  const obj = objetivoAtual(sala);
  if (!obj) return;
  const usadas = sala.dicasUsadas[obj.id] || 0;
  if (usadas >= obj.dicas.length) {
    msgDelegado(sala, 'Já dei todas as dicas que eu podia para este objetivo.');
    return;
  }
  sala.dicasUsadas[obj.id] = usadas + 1;
  msgDelegado(sala, `Dica ${usadas + 1} de ${obj.dicas.length} (pedida por ${jogador.nome}): ${obj.dicas[usadas]}`);
}

// ---------- Visão personalizada (nunca enviar gabarito) ----------
function visao(sala, jogadorId) {
  const obj = objetivoAtual(sala);
  const pistas = sala.pistasLiberadas.map((l) => {
    const p = caso.pistas.find((x) => x.id === l.id);
    const dono = sala.jogadores.find((j) => j.id === l.dono);
    const visivel = l.compartilhada || l.dono === jogadorId;
    const base = {
      id: p.id,
      fase: p.fase,
      tipo: p.tipo,
      icone: p.icone,
      titulo: p.titulo,
      dono: dono ? dono.nome : null,
      doMeu: l.dono === jogadorId,
      compartilhada: l.compartilhada,
    };
    return visivel ? { ...base, texto: p.texto } : base;
  });

  const estado = {
    codigo: sala.codigo,
    voce: jogadorId,
    anfitriao: sala.anfitriao,
    iniciado: sala.iniciado,
    modo: sala.modo,
    finalizado: sala.finalizado,
    fase: sala.fase,
    jogadores: sala.jogadores.map((j) => ({ id: j.id, nome: j.nome, online: !!j.ws })),
    titulo: caso.introducao.titulo,
    introducao: caso.introducao.texto,
    suspeitos: caso.suspeitos,
    pistas,
    objetivo: obj && {
      id: obj.id,
      titulo: obj.titulo,
      enunciado: obj.enunciado,
      perguntas: obj.perguntas.map((q) => ({ id: q.id, tipo: q.tipo, texto: q.texto, opcoes: q.opcoes })),
      dicasUsadas: sala.dicasUsadas[obj.id] || 0,
      dicasTotal: obj.dicas.length,
      tentativas: sala.tentativas[obj.id] || 0,
    },
    objetivosResolvidos: sala.objetivosResolvidos.length,
    objetivosTotal: caso.objetivos.length,
    chat: sala.chat.slice(-60),
    caderno: sala.caderno.slice(-100),
    marcas: sala.marcas,
    comodos: caso.comodos,
    objetos: caso.objetos
      .filter((o) => o.fase <= sala.fase)
      .map((o) => {
        const por = sala.vasculhados[o.id] || null;
        return {
          id: o.id,
          comodo: o.comodo,
          nome: o.nome,
          x: o.x,
          y: o.y,
          por,
          pista: por ? o.pista || null : null,
          comentario: por ? o.comentario || null : null,
        };
      }),
    perguntas: caso.perguntas
      .filter((q) => q.fase <= sala.fase)
      .map((q) => {
        const por = sala.perguntadas[q.id] || null;
        return {
          id: q.id,
          suspeito: q.suspeito,
          texto: q.texto,
          por,
          pista: por ? q.pista || null : null,
          resposta: por ? q.resposta || null : null,
        };
      }),
    confrontos: sala.confrontos,
    grade: caso.grade,
    casas: sala.grade,
  };
  if (sala.finalizado) {
    estado.epilogo = caso.epilogo;
    estado.resultado = pontuacao(sala);
  }
  return estado;
}

function transmitir(sala) {
  sala.atividade = Date.now();
  for (const j of sala.jogadores) {
    if (j.ws && j.ws.readyState === 1) {
      j.ws.send(JSON.stringify({ tipo: 'estado', estado: visao(sala, j.id) }));
    }
  }
}

function erro(ws, texto) {
  if (ws.readyState === 1) ws.send(JSON.stringify({ tipo: 'erro', texto }));
}

// ---------- Mensagens ----------
function tratar(ws, ctx, msg) {
  const { tipo } = msg;

  if (tipo === 'criar' || tipo === 'entrar') {
    const nome = limparNome(msg.nome);
    if (!nome) return erro(ws, 'Digite seu nome.');
    let sala;
    if (tipo === 'criar') {
      sala = novaSala();
    } else {
      sala = salas.get(String(msg.codigo || '').toUpperCase().trim());
      if (!sala) return erro(ws, 'Sala não encontrada. Confira o código.');
    }

    // reconexão: mesmo id guardado no celular
    let jogador = msg.jogadorId && sala.jogadores.find((j) => j.id === msg.jogadorId);
    if (jogador) {
      if (jogador.ws && jogador.ws !== ws) jogador.ws.close();
      jogador.ws = ws;
    } else {
      if (sala.iniciado) {
        // quem não estava na sala só entra se for reconexão por nome
        const igual = sala.jogadores.find((j) => j.nome.toLowerCase() === nome.toLowerCase() && !j.ws);
        if (!igual) return erro(ws, 'O caso já começou. Entre com o mesmo nome de antes para voltar.');
        jogador = igual;
        jogador.ws = ws;
      } else {
        if (sala.jogadores.length >= MAX_JOGADORES) return erro(ws, 'Sala cheia (máximo de 6 jogadores).');
        if (sala.jogadores.some((j) => j.nome.toLowerCase() === nome.toLowerCase()))
          return erro(ws, 'Já existe alguém com esse nome na sala. Use outro.');
        jogador = { id: crypto.randomUUID(), nome, ws };
        sala.jogadores.push(jogador);
        if (!sala.anfitriao) sala.anfitriao = jogador.id;
      }
    }
    ctx.sala = sala;
    ctx.jogador = jogador;
    ws.send(JSON.stringify({ tipo: 'entrou', jogadorId: jogador.id, codigo: sala.codigo }));
    transmitir(sala);
    return;
  }

  const { sala, jogador } = ctx;
  if (!sala || !jogador) return erro(ws, 'Entre em uma sala primeiro.');

  switch (tipo) {
    case 'iniciar':
      if (sala.iniciado) return;
      if (jogador.id !== sala.anfitriao) return erro(ws, 'Só quem criou a sala pode iniciar.');
      iniciar(sala);
      break;
    case 'modo':
      if (sala.iniciado || jogador.id !== sala.anfitriao) return;
      if (!['dividido', 'aberto'].includes(msg.modo)) return;
      sala.modo = msg.modo;
      break;
    case 'grade': {
      const suspeitoOk = caso.suspeitos.some((s) => s.id === msg.suspeitoId);
      const itemOk = caso.grade.grupos.some((g) => g.itens.some((i) => i.id === msg.itemId));
      if (!suspeitoOk || !itemOk || !['', 'x', 'v'].includes(msg.valor)) return;
      sala.grade[msg.suspeitoId + ':' + msg.itemId] = msg.valor;
      break;
    }
    case 'vasculhar':
      vasculhar(sala, jogador, msg.objetoId);
      break;
    case 'perguntar':
      perguntar(sala, jogador, msg.perguntaId);
      break;
    case 'confrontar':
      confrontar(sala, jogador, msg.suspeitoId, msg.pistaId);
      break;
    case 'compartilhar': {
      const l = sala.pistasLiberadas.find((x) => x.id === msg.pistaId);
      if (!l || l.dono !== jogador.id) return;
      l.compartilhada = true;
      break;
    }
    case 'responder':
      responder(sala, jogador, msg.objetivoId, msg.respostas);
      break;
    case 'dica':
      pedirDica(sala, jogador);
      break;
    case 'nota': {
      const texto = limparTexto(msg.texto);
      if (!texto) return;
      sala.caderno.push({ autor: jogador.nome, texto, quando: Date.now() });
      break;
    }
    case 'marcar': {
      const ok = caso.suspeitos.some((s) => s.id === msg.suspeitoId);
      if (!ok || !['neutro', 'suspeito', 'descartado'].includes(msg.status)) return;
      sala.marcas[msg.suspeitoId] = msg.status;
      break;
    }
    default:
      return;
  }
  transmitir(sala);
}

// ---------- HTTP e WebSocket ----------
const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok');
  }
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const arquivo = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!arquivo.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(arquivo, (err, dados) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Não encontrado');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(arquivo)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(dados);
  });
});

const wss = new WebSocketServer({ server: servidor, maxPayload: 8 * 1024 });

wss.on('connection', (ws) => {
  const ctx = { sala: null, jogador: null };
  ws.isAlive = true;
  ws.on('pong', () => (ws.isAlive = true));
  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    try {
      tratar(ws, ctx, msg);
    } catch (e) {
      console.error('erro ao tratar mensagem', e);
      erro(ws, 'Algo deu errado. Tente de novo.');
    }
  });
  ws.on('close', () => {
    if (ctx.jogador && ctx.jogador.ws === ws) {
      ctx.jogador.ws = null;
      if (ctx.sala) transmitir(ctx.sala);
    }
  });
});

// mantém conexões vivas e descarta as mortas (celular que bloqueou a tela)
setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000).unref();

// apaga salas paradas há mais de 24 horas
setInterval(() => {
  const agora = Date.now();
  for (const [codigo, s] of salas) if (agora - s.atividade > SALA_TTL_MS) salas.delete(codigo);
}, 10 * 60 * 1000).unref();

if (require.main === module) {
  servidor.listen(PORT, () => console.log(`Jogo de detetive rodando na porta ${PORT}`));
}

module.exports = { servidor, salas };
