(function () {
  'use strict';

  const CHAVE = 'detetive_sessao_v1';
  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');

  const S = {
    ws: null,
    conectado: false,
    estado: null,
    aba: 'casa',
    comodo: null,
    suspeito: null,
    achado: null,
    form: {}, // objetivoId -> { perguntaId: indice | [indices] }
    vistas: new Set(),
    rascunhoNota: '',
    nomeDigitado: '',
    codigoDigitado: '',
    erro: '',
    revendo: false,
    tentandoReconectar: false,
  };

  // ---------- utilidades ----------
  function h(tag, attrs, ...filhos) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
        else if (k === 'value') el.value = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const f of filhos.flat(Infinity)) {
      if (f === null || f === undefined || f === false) continue;
      el.appendChild(typeof f === 'string' || typeof f === 'number' ? document.createTextNode(String(f)) : f);
    }
    return el;
  }

  function toast(texto) {
    toastEl.textContent = texto;
    toastEl.classList.add('mostra');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('mostra'), 2600);
  }

  function salvarSessao(s) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(s));
    } catch (_) {}
  }
  function lerSessao() {
    try {
      return JSON.parse(localStorage.getItem(CHAVE) || 'null');
    } catch (_) {
      return null;
    }
  }
  function limparSessao() {
    try {
      localStorage.removeItem(CHAVE);
    } catch (_) {}
  }

  // ---------- conexão ----------
  function conectar(aoAbrir) {
    if (S.ws && (S.ws.readyState === 0 || S.ws.readyState === 1)) {
      if (S.ws.readyState === 1) aoAbrir && aoAbrir();
      else S.ws.addEventListener('open', () => aoAbrir && aoAbrir(), { once: true });
      return;
    }
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}`);
    S.ws = ws;
    ws.addEventListener('open', () => {
      S.conectado = true;
      aoAbrir && aoAbrir();
    });
    ws.addEventListener('message', (ev) => {
      let m;
      try {
        m = JSON.parse(ev.data);
      } catch (_) {
        return;
      }
      if (m.tipo === 'entrou') {
        const sess = lerSessao() || {};
        salvarSessao({ codigo: m.codigo, jogadorId: m.jogadorId, nome: sess.nome || S.nomeDigitado });
        S.erro = '';
      } else if (m.tipo === 'estado') {
        S.estado = m.estado;
        S.erro = '';
        render();
      } else if (m.tipo === 'erro') {
        S.erro = m.texto;
        if (/Sala não encontrada/.test(m.texto)) limparSessao();
        toast(m.texto);
        render();
      }
    });
    ws.addEventListener('close', () => {
      S.conectado = false;
      if (S.ws === ws) S.ws = null;
      // celular bloqueou a tela ou a rede caiu: tenta voltar sozinho
      if (lerSessao() && !S.tentandoReconectar) {
        S.tentandoReconectar = true;
        setTimeout(() => {
          S.tentandoReconectar = false;
          reentrar();
        }, 1500);
      }
      render();
    });
  }

  function enviar(obj) {
    if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify(obj));
    else toast('Sem conexão. Tentando de novo...');
  }

  function reentrar() {
    const s = lerSessao();
    if (!s) return;
    conectar(() => enviar({ tipo: 'entrar', codigo: s.codigo, nome: s.nome, jogadorId: s.jogadorId }));
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !S.conectado && lerSessao()) reentrar();
  });

  function criarSala() {
    const nome = S.nomeDigitado.trim();
    if (!nome) {
      S.erro = 'Digite seu nome.';
      return render();
    }
    salvarSessao({ nome });
    conectar(() => enviar({ tipo: 'criar', nome }));
  }

  function entrarSala() {
    const nome = S.nomeDigitado.trim();
    const codigo = S.codigoDigitado.trim().toUpperCase();
    if (!nome) {
      S.erro = 'Digite seu nome.';
      return render();
    }
    if (codigo.length !== 4) {
      S.erro = 'O código tem 4 letras.';
      return render();
    }
    salvarSessao({ nome });
    conectar(() => enviar({ tipo: 'entrar', codigo, nome }));
  }

  function sair() {
    if (!confirm('Sair da sala? Você poderá voltar com o mesmo código e nome.')) return;
    limparSessao();
    if (S.ws) S.ws.close();
    S.estado = null;
    S.revendo = false;
    render();
  }

  // ---------- telas ----------
  function telaInicio() {
    const params = new URLSearchParams(location.search);
    if (!S.codigoDigitado && params.get('sala')) S.codigoDigitado = params.get('sala').toUpperCase().slice(0, 4);

    return h(
      'div',
      { class: 'tela centro' },
      h('div', { class: 'logo' }, '🕵️'),
      h('h1', { class: 'titulo-jogo' }, 'Detetives da Família'),
      h('p', { class: 'sub' }, 'Um caso para resolver juntos, cada um no seu celular.'),
      h(
        'div',
        { class: 'cartao' },
        h('label', { for: 'nome' }, 'Seu nome'),
        h('input', {
          id: 'nome',
          type: 'text',
          maxlength: '20',
          autocomplete: 'given-name',
          placeholder: 'Ex.: Vovó Lúcia',
          value: S.nomeDigitado,
          oninput: (e) => (S.nomeDigitado = e.target.value),
        })
      ),
      h('button', { onclick: criarSala }, 'Criar uma sala nova'),
      h('div', { class: 'divisor' }, 'ou entre numa sala que já existe'),
      h(
        'div',
        { class: 'cartao' },
        h('label', { for: 'codigo' }, 'Código da sala (4 letras)'),
        h('input', {
          id: 'codigo',
          type: 'text',
          maxlength: '4',
          autocapitalize: 'characters',
          autocomplete: 'off',
          placeholder: 'ABCD',
          value: S.codigoDigitado,
          oninput: (e) => {
            e.target.value = e.target.value.toUpperCase();
            S.codigoDigitado = e.target.value;
          },
        })
      ),
      h('button', { class: 'sec', onclick: entrarSala }, 'Entrar na sala'),
      h('div', { class: 'erro' }, S.erro)
    );
  }

  function telaEspera(e) {
    const souAnfitriao = e.anfitriao === e.voce;
    const link = `${location.origin}/?sala=${e.codigo}`;
    return h(
      'div',
      { class: 'tela' },
      h('h2', { class: 'titulo-jogo' }, e.titulo),
      h(
        'div',
        { class: 'cartao dourado' },
        h('div', { class: 'suave', style: 'text-align:center' }, 'Código da sala'),
        h('div', { class: 'codigo' }, e.codigo),
        h(
          'button',
          {
            class: 'sec',
            onclick: async () => {
              const dados = { title: 'Detetives da Família', text: `Entre no nosso caso! Código: ${e.codigo}`, url: link };
              if (navigator.share) {
                try {
                  await navigator.share(dados);
                } catch (_) {}
              } else if (navigator.clipboard) {
                await navigator.clipboard.writeText(link);
                toast('Link copiado!');
              } else toast(link);
            },
          },
          'Convidar a família'
        )
      ),
      h(
        'div',
        { class: 'cartao' },
        h('h3', null, `Quem está na sala (${e.jogadores.length}/6)`),
        h(
          'ul',
          { class: 'lista-jogadores' },
          e.jogadores.map((j) =>
            h(
              'li',
              null,
              h('span', { class: 'ponto' + (j.online ? '' : ' off') }),
              j.nome + (j.id === e.voce ? ' (você)' : ''),
              j.id === e.anfitriao ? h('span', { class: 'tag' }, 'anfitrião') : null
            )
          )
        )
      ),
      h('div', { class: 'cartao' }, e.introducao.map((t) => h('p', null, t))),
      e.jogadores.length > 1 ? cartaoModo(e, souAnfitriao) : null,
      souAnfitriao
        ? h('button', { onclick: () => enviar({ tipo: 'iniciar' }) }, 'Começar a investigação')
        : h('p', { class: 'sub' }, 'Aguardando o anfitrião começar o caso...'),
      h('button', { class: 'sec mini', style: 'align-self:center', onclick: sair }, 'Sair da sala')
    );
  }

  function cartaoModo(e, souAnfitriao) {
    const opcoes = [
      ['dividido', 'Pistas divididas', 'Quem acha a pista fica com ela e decide quando mostrar. Obriga todo mundo a conversar. Recomendado.'],
      ['aberto', 'Todos veem tudo', 'O que um achar, todos veem na hora. Mais simples, bom para crianças pequenas.'],
    ];
    return h(
      'div',
      { class: 'cartao' },
      h('h3', null, 'Como vão receber as pistas?'),
      opcoes.map(([id, nome, desc]) =>
        h(
          'div',
          {
            class: 'opcao' + (e.modo === id ? ' sel' : ''),
            role: 'radio',
            'aria-checked': e.modo === id ? 'true' : 'false',
            onclick: () => (souAnfitriao ? enviar({ tipo: 'modo', modo: id }) : toast('Só o anfitrião escolhe.')),
          },
          h('span', { class: 'marca' }),
          h('span', null, h('b', null, nome), h('br'), desc)
        )
      ),
      souAnfitriao ? null : h('div', { class: 'suave' }, 'Quem escolhe é o anfitrião.')
    );
  }

  function pistaVisivel(p) {
    return typeof p.texto === 'string';
  }

  function e_modoDividido() {
    return S.estado && S.estado.modo === 'dividido';
  }

  function cartaoPista(p) {
    const visivel = pistaVisivel(p);
    const nova = visivel && !S.vistas.has(p.id);
    return h(
      'div',
      { class: 'pista t-' + p.tipo.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase() + (p.doMeu ? ' minha' : '') + (nova ? ' nova' : '') },
      h(
        'div',
        { class: 'pista-cab' },
        h('div', { class: 'ic' }, p.icone),
        h('div', { class: 't' }, h('div', { class: 'tp' }, p.tipo), h('div', { class: 'tt' }, p.titulo))
      ),
      visivel
        ? h('div', { class: 'texto' }, p.texto)
        : h('div', { class: 'trancada' }, `Esta pista está com ${p.dono || 'alguém'}. Peça para ler em voz alta.`),
      p.doMeu && !p.compartilhada
        ? h(
            'div',
            { style: 'margin-top:10px' },
            h(
              'button',
              {
                class: 'mini',
                onclick: () => {
                  enviar({ tipo: 'compartilhar', pistaId: p.id });
                  toast('Enviada! Agora todos veem na aba Pistas.');
                },
              },
              'Enviar para o grupo'
            )
          )
        : p.doMeu && e_modoDividido()
          ? h('div', { class: 'suave', style: 'margin-top:8px' }, 'Você enviou esta pista ao grupo.')
          : null
    );
  }

  function secao(titulo, explicacao, lista, vazio) {
    if (!lista.length && !vazio) return [];
    return [
      h('div', { class: 'fase-titulo' }, titulo),
      explicacao ? h('div', { class: 'suave' }, explicacao) : null,
      lista.length ? lista.map(cartaoPista) : h('div', { class: 'suave' }, vazio),
    ];
  }

  function abaPistas(e) {
    const maisNovas = (a, b) => b.fase - a.fase;
    const aberto = e.modo === 'aberto';
    const doGrupo = e.pistas.filter((p) => pistaVisivel(p) && !(p.doMeu && !p.compartilhada)).sort(maisNovas);
    const minhas = e.pistas.filter((p) => p.doMeu && !p.compartilhada).sort(maisNovas);
    const comOutros = e.pistas.filter((p) => !pistaVisivel(p)).sort(maisNovas);

    if (aberto) {
      return [
        h('div', { class: 'suave' }, 'Tudo o que vocês acharem aparece aqui, para todos.'),
        doGrupo.map(cartaoPista),
      ];
    }
    return [
      h(
        'div',
        { class: 'suave' },
        'O que você achar fica só com você até tocar em "Enviar para o grupo".'
      ),
      secao('Só você está vendo', 'Ainda ninguém mais viu estas pistas.', minhas, null),
      secao('Pistas do grupo (todos veem)', null, doGrupo, 'Nenhuma pista foi enviada ainda.'),
      secao('Com outros jogadores', 'Peça para a pessoa ler em voz alta ou enviar ao grupo.', comOutros, null),
    ];
  }

  // ---------- casa ----------
  function arte(classe, svgTexto) {
    const el = h('div', { class: classe });
    el.innerHTML = svgTexto; // só desenhos fixos de art.js
    return el;
  }

  function vasculharObjeto(o) {
    S.achado = o.id;
    if (o.por) return render();
    enviar({ tipo: 'vasculhar', objetoId: o.id });
  }

  function cartaoAchado(e) {
    const o = e.objetos.find((x) => x.id === S.achado);
    if (!o || !o.por) return null;
    const pista = o.pista && e.pistas.find((p) => p.id === o.pista);
    const fechar = () => {
      S.achado = null;
      render();
    };
    return h(
      'div',
      { class: 'fundo-modal', onclick: (ev) => ev.target === ev.currentTarget && fechar() },
      h(
        'div',
        { class: 'modal', role: 'dialog' },
        h('h3', null, o.nome),
        pista ? cartaoPista(pista) : h('p', null, o.comentario || 'Nada aqui.'),
        h('button', { class: 'sec', onclick: fechar }, 'Fechar')
      )
    );
  }

  function abaCasa(e) {
    const faltam = (id) => e.objetos.filter((o) => o.comodo === id && !o.por).length;
    if (!S.comodo) {
      return [
        h('div', { class: 'suave' }, 'Toquem num cômodo para vasculhar. O número mostra quantas coisas ainda não foram olhadas.'),
        h(
          'div',
          { class: 'planta' },
          e.comodos.map((c) =>
            h(
              'button',
              { class: 'comodo c-' + c.id, onclick: () => ((S.comodo = c.id), render(), window.scrollTo(0, 0)) },
              arte('mini-arte', window.ARTE.comodo(c.id)),
              h('span', { class: 'rotulo' }, c.nome),
              faltam(c.id) ? h('span', { class: 'conta' }, faltam(c.id)) : h('span', { class: 'conta feito' }, '✓')
            )
          )
        ),
      ];
    }
    const comodo = e.comodos.find((c) => c.id === S.comodo);
    const objetos = e.objetos.filter((o) => o.comodo === S.comodo);
    return [
      h('button', { class: 'sec mini volta', onclick: () => ((S.comodo = null), render()) }, '← Planta da casa'),
      h('h2', null, comodo.nome),
      h(
        'div',
        { class: 'cena' },
        arte('cena-arte', window.ARTE.comodo(comodo.id)),
        objetos.map((o) =>
          h('button', {
            class: 'ponto-obj' + (o.por ? ' visto' : ''),
            style: 'left:' + o.x + '%;top:' + o.y + '%',
            'aria-label': o.nome,
            onclick: () => vasculharObjeto(o),
          })
        )
      ),
      h(
        'div',
        { class: 'lista-objetos' },
        objetos.map((o) =>
          h(
            'button',
            { class: 'sec objeto', onclick: () => vasculharObjeto(o) },
            h('span', null, o.nome),
            h('span', { class: 'suave' }, o.por ? 'olhado por ' + o.por : 'vasculhar')
          )
        )
      ),
    ];
  }

  // ---------- grade de dedução ----------
  function abaGrade(e) {
    const prox = { '': 'x', x: 'v', v: '' };
    const simbolo = { x: '✗', v: '✓' };
    return [
      h('div', { class: 'suave' }, 'Às ' + e.grade.hora + ', cada pessoa estava num lugar, com um objeto. Toquem: ✗ descarta, ✓ confirma. O grupo todo vê.'),
      ...e.grade.grupos.map((g) =>
        h(
          'div',
          null,
          h('div', { class: 'fase-titulo' }, g.titulo),
          h(
            'table',
            { class: 'grade' },
            h(
              'tr',
              null,
              h('th'),
              g.itens.map((i) => h('th', { title: i.nome }, i.icone))
            ),
            e.suspeitos.map((s) =>
              h(
                'tr',
                null,
                h('th', null, s.nome.replace('Dr. ', '').split(' ')[0]),
                g.itens.map((i) => {
                  const v = e.casas[s.id + ':' + i.id] || '';
                  return h(
                    'td',
                    null,
                    h(
                      'button',
                      {
                        class: 'casa-grade ' + v,
                        'aria-label': s.nome + ', ' + i.nome + ': ' + (v === 'x' ? 'não' : v === 'v' ? 'sim' : 'em aberto'),
                        onclick: () => enviar({ tipo: 'grade', suspeitoId: s.id, itemId: i.id, valor: prox[v] }),
                      },
                      simbolo[v] || ''
                    )
                  );
                })
              )
            )
          ),
          h('div', { class: 'suave' }, g.itens.map((i) => i.icone + ' ' + i.nome).join(' · '))
        )
      ),
    ];
  }

  // ---------- suspeitos e interrogatório ----------
  function interrogatorio(e, s) {
    const minhasProvas = e.pistas.filter((p) => pistaVisivel(p));
    const confrontos = e.confrontos.filter((c) => c.suspeito === s.id);
    return h(
      'div',
      { class: 'interrogatorio' },
      h('div', { class: 'fase-titulo' }, 'Perguntas'),
      e.perguntas
        .filter((q) => q.suspeito === s.id)
        .map((q) => {
          if (!q.por) {
            return h('button', { class: 'sec pergunta-btn', onclick: () => enviar({ tipo: 'perguntar', perguntaId: q.id }) }, q.texto);
          }
          const pista = q.pista && e.pistas.find((p) => p.id === q.pista);
          return h(
            'div',
            { class: 'fala' },
            h('div', { class: 'quem' }, q.por + ' perguntou: ' + q.texto),
            pista ? cartaoPista(pista) : h('div', null, q.resposta)
          );
        }),
      h('div', { class: 'fase-titulo' }, 'Mostrar uma prova'),
      minhasProvas.length
        ? h(
            'select',
            {
              'aria-label': 'Escolha a prova',
              onchange: (ev) => {
                if (ev.target.value) enviar({ tipo: 'confrontar', suspeitoId: s.id, pistaId: ev.target.value });
              },
            },
            h('option', { value: '' }, 'Escolher pista (todos verão)'),
            minhasProvas.map((p) => h('option', { value: p.id }, p.titulo))
          )
        : h('div', { class: 'suave' }, 'Vocês ainda não têm provas.'),
      confrontos
        .slice()
        .reverse()
        .map((c) => {
          const pista = e.pistas.find((p) => p.id === c.pista);
          return h(
            'div',
            { class: 'fala' },
            h('div', { class: 'quem' }, c.por + ' mostrou: ' + (pista ? pista.titulo : '')),
            h('div', null, c.resposta)
          );
        })
    );
  }

  function abaSuspeitos(e) {
    return [
      h('div', { class: 'suave' }, 'Interroguem cada um. As marcações valem para todo o grupo.'),
      ...e.suspeitos.map((s) => {
        const marca = e.marcas[s.id] || 'neutro';
        const aberto = S.suspeito === s.id;
        const novas = e.perguntas.filter((q) => q.suspeito === s.id && !q.por).length;
        const botao = (st, rotulo) =>
          h(
            'button',
            {
              class: marca === st ? 'm-' + st : '',
              onclick: () => enviar({ tipo: 'marcar', suspeitoId: s.id, status: st }),
            },
            rotulo
          );
        return h(
          'div',
          { class: 'cartao suspeito' + (marca === 'descartado' ? ' descartado' : '') },
          h(
            'div',
            { class: 'susp-cab' },
            arte('av', window.ARTE.retrato(s.id)),
            h('div', null, h('div', { class: 'nm' }, s.nome + ', ' + s.idade), h('div', { class: 'pp' }, s.papel))
          ),
          h('p', null, s.ficha),
          h(
            'button',
            { class: aberto ? 'sec' : '', onclick: () => ((S.suspeito = aberto ? null : s.id), render()) },
            aberto ? 'Encerrar conversa' : 'Interrogar' + (novas ? ' (' + novas + ')' : '')
          ),
          aberto ? interrogatorio(e, s) : null,
          h('div', { class: 'marcas' }, botao('suspeito', 'Suspeito'), botao('neutro', 'Neutro'), botao('descartado', 'Descartado'))
        );
      }),
    ];
  }

  function abaInvestigar(e) {
    const o = e.objetivo;
    const doc = [];
    if (!o) return [h('div', { class: 'cartao' }, 'Nenhum objetivo ativo.')];

    const form = (S.form[o.id] = S.form[o.id] || {});

    doc.push(
      h(
        'div',
        { class: 'cartao dourado' },
        h('h3', null, o.titulo),
        h('p', null, o.enunciado),
        o.perguntas.map((q) =>
          h(
            'div',
            { class: 'pergunta' },
            h('div', { class: 'q' }, q.texto),
            q.opcoes.map((op, i) => {
              const multi = q.tipo === 'multipla';
              const atual = form[q.id];
              const sel = multi ? Array.isArray(atual) && atual.includes(i) : atual === i;
              return h(
                'div',
                {
                  class: 'opcao' + (multi ? ' multi' : '') + (sel ? ' sel' : ''),
                  role: multi ? 'checkbox' : 'radio',
                  'aria-checked': sel ? 'true' : 'false',
                  tabindex: '0',
                  onclick: () => {
                    if (multi) {
                      const arr = Array.isArray(form[q.id]) ? [...form[q.id]] : [];
                      const k = arr.indexOf(i);
                      if (k >= 0) arr.splice(k, 1);
                      else arr.push(i);
                      form[q.id] = arr;
                    } else form[q.id] = i;
                    render();
                  },
                },
                h('span', { class: 'marca' }),
                h('span', null, op)
              );
            })
          )
        ),
        h(
          'div',
          { class: 'linha', style: 'margin-top:16px' },
          h(
            'button',
            {
              onclick: () => {
                const respostas = o.perguntas.map((q) => {
                  const v = form[q.id];
                  if (q.tipo === 'multipla') return Array.isArray(v) ? v : [];
                  return v === undefined ? -1 : v;
                });
                const faltou = o.perguntas.some((q, i) =>
                  q.tipo === 'multipla' ? respostas[i].length === 0 : respostas[i] === -1
                );
                if (faltou) return toast('Respondam todas as perguntas antes de falar com o Delegado.');
                enviar({ tipo: 'responder', objetivoId: o.id, respostas });
              },
            },
            'Apresentar ao Delegado'
          ),
          h(
            'button',
            { class: 'sec', disabled: o.dicasUsadas >= o.dicasTotal, onclick: () => enviar({ tipo: 'dica' }) },
            `Pedir dica (${o.dicasUsadas}/${o.dicasTotal})`
          )
        ),
        h('div', { class: 'suave', style: 'margin-top:10px' }, 'Combinem entre vocês antes de apresentar. Uma teoria errada vira ponto a menos no final.')
      )
    );

    doc.push(
      h(
        'div',
        { class: 'chat' },
        h('div', { class: 'fase-titulo' }, 'Conversa com o Delegado'),
        e.chat
          .slice()
          .reverse()
          .map((m) =>
            h(
              'div',
              { class: 'bolha' + (m.de === 'delegado' ? ' delegado' : '') },
              h('div', { class: 'quem' }, m.de === 'delegado' ? 'Delegado' : m.de),
              m.texto
            )
          )
      )
    );
    return doc;
  }

  function abaCaderno(e) {
    return [
      h('div', { class: 'suave' }, 'Anotações compartilhadas. Todo mundo vê.'),
      h(
        'div',
        { class: 'cartao' },
        h('label', { for: 'nota' }, 'Nova anotação'),
        h('textarea', {
          id: 'nota',
          maxlength: '400',
          placeholder: 'Ex.: conferir o horário desse depoimento.',
          oninput: (ev) => (S.rascunhoNota = ev.target.value),
        }),
        h(
          'button',
          {
            style: 'margin-top:10px',
            onclick: () => {
              const t = S.rascunhoNota.trim();
              if (!t) return;
              enviar({ tipo: 'nota', texto: t });
              S.rascunhoNota = '';
              const ta = document.getElementById('nota');
              if (ta) ta.value = '';
            },
          },
          'Fixar no caderno'
        )
      ),
      e.caderno.length === 0 ? h('div', { class: 'suave' }, 'Nenhuma anotação ainda.') : null,
      e.caderno
        .slice()
        .reverse()
        .map((n) => h('div', { class: 'nota' }, h('div', { class: 'quem' }, n.autor), n.texto)),
      h('div', { style: 'margin-top:12px' }, h('button', { class: 'sec mini', onclick: sair }, 'Sair da sala')),
    ];
  }

  function telaFinal(e) {
    const r = e.resultado;
    return h(
      'div',
      { class: 'tela final' },
      h('div', { class: 'selo' }, '🏅'),
      h('h1', { class: 'titulo-jogo' }, e.epilogo.titulo),
      h('p', { class: 'sub' }, `${r.titulo}s! Vocês resolveram "${e.titulo}".`),
      h(
        'div',
        { class: 'estatistica' },
        h('div', null, h('b', null, r.dicas), 'dicas usadas'),
        h('div', null, h('b', null, r.erros), 'teorias erradas'),
        h('div', null, h('b', null, e.jogadores.length), 'detetives')
      ),
      h('div', { class: 'cartao epilogo' }, e.epilogo.texto.map((t) => h('p', null, t))),
      h('button', { class: 'sec', onclick: () => ((S.revendo = true), (S.aba = 'pistas'), render()) }, 'Rever pistas e anotações'),
      h('button', { class: 'sec', onclick: sair }, 'Sair da sala')
    );
  }

  function telaJogo(e) {
    const visiveis = e.pistas.filter(pistaVisivel);
    const naoVistas = visiveis.filter((p) => !S.vistas.has(p.id)).length;
    if (S.aba === 'pistas') visiveis.forEach((p) => S.vistas.add(p.id));

    const abas = [
      { id: 'casa', ic: '🏠', nome: 'Casa' },
      { id: 'pistas', ic: '🗂️', nome: 'Pistas', badge: S.aba === 'pistas' ? 0 : naoVistas },
      { id: 'suspeitos', ic: '👥', nome: 'Suspeitos' },
      { id: 'grade', ic: '🧩', nome: 'Grade' },
      { id: 'investigar', ic: '🔍', nome: 'Investigar' },
      { id: 'caderno', ic: '📝', nome: 'Caderno' },
    ];
    const corpo =
      S.aba === 'casa'
        ? abaCasa(e)
        : S.aba === 'grade'
        ? abaGrade(e)
        : S.aba === 'pistas'
        ? abaPistas(e)
        : S.aba === 'suspeitos'
          ? abaSuspeitos(e)
          : S.aba === 'investigar'
            ? abaInvestigar(e)
            : abaCaderno(e);

    const barras = [];
    for (let i = 0; i < e.objetivosTotal; i++) {
      barras.push(h('span', { class: i < e.objetivosResolvidos ? 'ok' : i === e.objetivosResolvidos && !e.finalizado ? 'atual' : '' }));
    }

    return h(
      'div',
      { style: 'display:flex;flex-direction:column;flex:1' },
      h(
        'div',
        { class: 'topo' },
        h('div', { class: 'nome' }, e.titulo),
        h('div', { class: 'sala', title: 'Código da sala' }, e.codigo),
        h('div', { class: 'sala', title: 'Jogadores' }, `👤 ${e.jogadores.filter((j) => j.online).length}/${e.jogadores.length}`)
      ),
      h('div', { class: 'progresso' }, barras),
      h('div', { class: 'conteudo' }, corpo),
      cartaoAchado(e),
      h(
        'nav',
        { class: 'nav' },
        h(
          'div',
          { class: 'nav-int' },
          abas.map((a) =>
            h(
              'button',
              {
                class: S.aba === a.id ? 'ativa' : '',
                onclick: () => {
                  if (S.aba === a.id) S.comodo = null;
                  S.achado = null;
                  S.aba = a.id;
                  render();
                  window.scrollTo(0, 0);
                },
              },
              h('span', { class: 'ic' }, a.ic),
              a.nome,
              a.badge ? h('span', { class: 'badge' }, a.badge) : null
            )
          )
        )
      )
    );
  }

  // ---------- render ----------
  function render() {
    const ativo = document.activeElement;
    const guardar =
      ativo && ativo.id && (ativo.tagName === 'INPUT' || ativo.tagName === 'TEXTAREA')
        ? { id: ativo.id, ini: ativo.selectionStart, fim: ativo.selectionEnd }
        : null;
    const rolagem = window.scrollY;

    const e = S.estado;
    let tela;
    if (!e) tela = telaInicio();
    else if (!e.iniciado) tela = telaEspera(e);
    else if (e.finalizado && !S.revendo) tela = telaFinal(e);
    else tela = telaJogo(e);

    app.replaceChildren(tela);

    // ao trocar de tela (início, espera, jogo, final) começa do topo
    const idTela = !e ? 'inicio' : !e.iniciado ? 'espera' : e.finalizado && !S.revendo ? 'final' : 'jogo';
    const mudouTela = idTela !== S.idTela;
    S.idTela = idTela;

    if (e && e.finalizado && S.revendo) {
      const topo = document.querySelector('.topo');
      if (topo) {
        const voltar = h('button', { class: 'mini', onclick: () => ((S.revendo = false), render()) }, 'Final');
        topo.appendChild(voltar);
      }
    }

    // restaura o rascunho da nota depois de redesenhar
    const nota = document.getElementById('nota');
    if (nota && S.rascunhoNota) nota.value = S.rascunhoNota;

    if (guardar) {
      const el = document.getElementById(guardar.id);
      if (el) {
        el.focus();
        try {
          el.setSelectionRange(guardar.ini, guardar.fim);
        } catch (_) {}
      }
    }
    window.scrollTo(0, mudouTela ? 0 : rolagem);
  }

  // ---------- início ----------
  render();
  if (lerSessao() && lerSessao().codigo) reentrar();

  if ('serviceWorker' in navigator) {
    // sem cache offline: o jogo precisa de internet. Nada a registrar.
  }
})();
