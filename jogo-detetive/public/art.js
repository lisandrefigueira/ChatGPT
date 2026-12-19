// Ilustrações próprias do jogo, em SVG. Retratos (100x100) e cômodos (360x240).
(function () {
  'use strict';

  const r = (x, y, w, h, fill, rx = 0, extra = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
  const c = (x, y, raio, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${raio}" fill="${fill}" ${extra}/>`;
  const e = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const traco = (d, cor, w = 2) => p(d, 'none', `stroke="${cor}" stroke-width="${w}" stroke-linecap="round"`);
  const svg = (vb, corpo) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${corpo}</svg>`;

  // ---------- retratos ----------
  const gente = {
    helena: { fundo: '#3d4a63', pele: '#e3b08c', cabelo: '#3a2317', estilo: 'chanel', roupa: '#1f2a44', batom: '#a94452', gola: '#f2ede4' },
    rogerio: { fundo: '#4d5a45', pele: '#d9a07a', cabelo: '#4a2f1d', estilo: 'bone', roupa: '#7a3b2e', barba: '#5a3a26' },
    marta: { fundo: '#6b4257', pele: '#f0c3a0', cabelo: '#b9783f', estilo: 'volume', roupa: '#7d2f52', batom: '#c0455e', brinco: '#e0b25a' },
    tiago: { fundo: '#2f5560', pele: '#c98f68', cabelo: '#1c1410', estilo: 'curto', roupa: '#35606e', oculos: '#1c1410' },
    neide: { fundo: '#6a5536', pele: '#8d5a3c', cabelo: '#9b948c', estilo: 'coque', roupa: '#efe6d8', avental: '#b85c38', batom: '#7a3a34' },
    claudio: { fundo: '#43384f', pele: '#e8b998', cabelo: '#c9c4bd', estilo: 'calvo', roupa: '#6d6d73', gravata: '#7b2230', oculos: '#4a4a4a', bigode: '#bdb7ae' },
  };

  function retrato(id) {
    const g = gente[id];
    if (!g) return '';
    let atras = '';
    let frente = '';
    if (g.estilo === 'chanel') {
      atras = p('M24 45 C24 14 76 14 76 45 L78 70 L62 70 L38 70 L22 70 Z', g.cabelo);
      frente = p('M29 42 C30 22 62 18 71 40 C58 36 46 30 44 27 C41 34 35 39 29 42 Z', g.cabelo);
    } else if (g.estilo === 'volume') {
      atras = c(50, 42, 30, g.cabelo) + c(27, 55, 13, g.cabelo) + c(73, 55, 13, g.cabelo);
      frente = p('M30 40 C32 20 68 20 70 40 C60 28 42 28 30 40 Z', g.cabelo);
    } else if (g.estilo === 'coque') {
      atras = c(50, 18, 12, g.cabelo);
      frente = p('M29 44 C26 19 74 19 71 44 C68 30 32 30 29 44 Z', g.cabelo);
    } else if (g.estilo === 'curto') {
      frente = p('M29 42 C25 16 76 16 71 42 L68 33 C54 34 42 30 36 28 Z', g.cabelo);
    } else if (g.estilo === 'bone') {
      frente =
        p('M29 36 C29 14 71 14 71 36 Z', '#2e3d52') + r(27, 33, 58, 6, '#22303f', 3) + p('M29 40 L32 40 L31 52 Z', g.cabelo);
    } else if (g.estilo === 'calvo') {
      frente = p('M29 48 C27 38 30 30 34 28 L33 46 Z', g.cabelo) + p('M71 48 C73 38 70 30 66 28 L67 46 Z', g.cabelo);
    }

    let corpo = r(0, 0, 100, 100, g.fundo) + atras;
    corpo += p('M14 100 C16 76 34 70 50 70 C66 70 84 76 86 100 Z', g.roupa);
    corpo += r(42, 60, 16, 16, g.pele, 6);
    if (g.gola) corpo += p('M40 71 L50 84 L60 71 L54 70 L50 76 L46 70 Z', g.gola);
    if (g.gravata) corpo += p('M39 71 L50 86 L61 71 Z', '#f2ede4') + p('M47 74 L53 74 L55 92 L50 98 L45 92 Z', g.gravata);
    if (g.avental) corpo += p('M36 80 L64 80 L68 100 L32 100 Z', g.avental) + traco('M36 80 L42 70 M64 80 L58 70', g.avental, 3);
    corpo += e(50, 45, 21, 24, g.pele) + e(29, 47, 4, 6, g.pele) + e(71, 47, 4, 6, g.pele);
    if (g.barba) corpo += p('M31 50 C32 74 68 74 69 50 C64 62 58 57 50 57 C42 57 36 62 31 50 Z', g.barba);
    corpo += frente;
    corpo += c(42, 45, 2.4, '#20140f') + c(58, 45, 2.4, '#20140f');
    corpo += traco('M37 39 Q42 37 46 39 M54 39 Q58 37 63 39', '#3b2a20', 1.6);
    corpo += traco('M50 46 L48 54 L51 54', '#8a5a40', 1.3);
    if (g.bigode) corpo += p('M39 59 Q50 53 61 59 Q50 63 39 59 Z', g.bigode);
    corpo += traco('M43 62 Q50 65 57 62', g.batom || '#7c4534', g.batom ? 3 : 1.8);
    if (g.oculos) {
      corpo +=
        c(42, 45, 7, 'none', `stroke="${g.oculos}" stroke-width="1.8"`) +
        c(58, 45, 7, 'none', `stroke="${g.oculos}" stroke-width="1.8"`) +
        traco('M49 45 L51 45 M35 44 L30 43 M65 44 L70 43', g.oculos, 1.8);
    }
    if (g.brinco) corpo += c(29, 56, 2.8, g.brinco) + c(71, 56, 2.8, g.brinco);
    return svg('0 0 100 100', corpo);
  }

  // ---------- cômodos ----------
  const ambiente = (parede, piso, linha = 165) =>
    r(0, 0, 360, 240, parede) + r(0, linha, 360, 240 - linha, piso) + r(0, linha - 3, 360, 4, 'rgba(0,0,0,.35)');
  const janela = (x, y, w, h) =>
    r(x, y, w, h, '#8fb8cc', 3, 'stroke="#4a3426" stroke-width="6"') + traco(`M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}`, '#4a3426', 3);
  const tabuas = (y0) => [y0 + 20, y0 + 42, y0 + 64].map((y) => traco(`M0 ${y} H360`, 'rgba(0,0,0,.2)', 1)).join('');
  const planta = (x, y) =>
    p(`M${x - 14} ${y} L${x + 14} ${y} L${x + 10} ${y + 24} L${x - 10} ${y + 24} Z`, '#a5573a') +
    e(x - 8, y - 14, 8, 18, '#4e7d4a', `transform="rotate(-25 ${x - 8} ${y - 14})"`) +
    e(x + 8, y - 14, 8, 18, '#5d9156', `transform="rotate(25 ${x + 8} ${y - 14})"`) +
    e(x, y - 22, 8, 20, '#69a35f');

  const comodos = {
    escritorio: () =>
      ambiente('#3c4a44', '#5b3b28') + tabuas(165) + janela(140, 22, 90, 62) +
      r(262, 24, 80, 100, '#4a3022', 3) +
      [32, 62, 92].map((y) => ['#8c3b36', '#c9a24a', '#35566b', '#6b7f4a', '#7a4a6b'].map((cor, i) => r(268 + i * 14, y, 10, 24, cor, 1)).join('')).join('') +
      // arquivo
      r(22, 80, 58, 110, '#77756c', 3) + [86, 120, 154].map((y) => r(28, y, 46, 28, '#8b897f', 2) + r(43, y + 12, 16, 4, '#3b3a35', 2)).join('') +
      // poltrona
      r(270, 130, 58, 50, '#7a3b33', 14) + r(264, 158, 70, 34, '#8d463c', 10) + r(282, 150, 26, 18, '#e7e1d2', 2) +
      // escrivaninha
      r(104, 138, 162, 12, '#8a5a36', 3) + r(112, 150, 8, 70, '#6d442a') + r(252, 150, 8, 70, '#6d442a') +
      r(198, 150, 58, 34, '#774c2e', 2) + r(218, 156, 14, 4, '#e0b25a', 2) +
      // computador
      r(200, 90, 48, 34, '#23262b', 3) + r(204, 94, 40, 26, '#5f8fa8') + r(220, 124, 8, 12, '#23262b') + r(210, 134, 28, 5, '#23262b', 2) +
      // porta-comprimidos
      r(120, 128, 48, 11, '#e9e4d8', 2) + [123, 129, 135, 141, 147, 153, 159].map((x) => r(x, 130, 4, 7, '#7aa0b8', 1)).join('') +
      // sombra sob a mesa e bandeja
      e(188, 206, 52, 12, 'rgba(0,0,0,.35)') + r(168, 132, 28, 6, '#c7ccd1', 2) + r(171, 124, 8, 9, '#fff', 2) + r(183, 124, 8, 9, '#fff', 2),

    hall: () =>
      ambiente('#6a5848', '#3f3a37') +
      [0, 1, 2, 3, 4, 5].map((i) => r(i * 60, 168, 30, 36, 'rgba(255,255,255,.08)') + r(i * 60 + 30, 204, 30, 36, 'rgba(255,255,255,.08)')).join('') +
      r(150, 26, 66, 139, '#4e3020', 2) + r(158, 36, 50, 54, '#5d3a27') + r(158, 100, 50, 54, '#5d3a27') + c(204, 98, 4, '#e0b25a') +
      // quadro
      r(74, 46, 68, 52, '#c9a24a', 3) + r(80, 52, 56, 40, '#cfe0d8') + p('M80 92 L100 68 L114 82 L124 72 L136 92 Z', '#557a5f') + c(124, 62, 5, '#f0c75a') +
      // mesinha com envelope
      r(206, 156, 66, 8, '#8a5a36', 2) + r(212, 164, 6, 40, '#6d442a') + r(260, 164, 6, 40, '#6d442a') +
      r(222, 140, 34, 18, '#e9d9ae', 2) + traco('M222 141 L239 152 L256 141', '#a38a55', 1.5) +
      // cabideiro
      r(300, 46, 6, 150, '#3b2618') + r(286, 192, 34, 8, '#3b2618', 3) + traco('M286 62 L303 52 L320 62', '#3b2618', 4) +
      p('M292 66 C280 90 282 140 280 158 L324 158 C322 130 326 90 312 66 Z', '#44536b') + traco('M302 68 V156', '#2c374a') +
      // bolsa
      traco('M158 168 C158 146 188 146 188 168', '#6e2438', 4) + r(150, 164, 46, 32, '#8d2f49', 8) + r(166, 172, 14, 6, '#e0b25a', 2) +
      planta(36, 172),

    jantar: () =>
      ambiente('#74493f', '#4d3527') + tabuas(165) +
      traco('M180 0 V30', '#2a1d15', 3) + p('M152 52 Q180 18 208 52 Z', '#e0b25a') + e(180, 56, 22, 6, 'rgba(255,230,160,.5)') +
      // cristaleira
      r(272, 30, 68, 150, '#5a3824', 3) + r(279, 38, 54, 86, '#8fa9ad', 2, 'opacity=".75"') + traco('M279 66 H333 M279 96 H333 M306 38 V124', '#5a3824', 3) +
      [52, 82, 112].map((y) => e(293, y, 9, 4, '#fff') + e(320, y, 9, 4, '#fff')).join('') +
      // aparador com celular carregando
      r(22, 156, 76, 46, '#6d442a', 3) + r(28, 164, 30, 30, '#7d5133', 2) + r(62, 164, 30, 30, '#7d5133', 2) +
      r(50, 146, 16, 12, '#14161a', 2) + traco('M50 152 C34 150 30 130 14 128', '#111', 2) +
      // cadeiras e mesa
      [130, 180, 230].map((x) => r(x - 14, 108, 28, 40, '#6d442a', 8)).join('') +
      e(180, 152, 92, 22, '#e9e1d0') + r(108, 158, 7, 48, '#5a3824') + r(246, 158, 7, 48, '#5a3824') +
      e(130, 148, 14, 5, '#fff') + e(232, 148, 14, 5, '#fff') + r(177, 136, 22, 13, '#16181d', 3) + r(180, 139, 16, 7, '#6db0d8', 1),

    cozinha: () =>
      ambiente('#c7b99a', '#6b5a49') +
      [30, 60, 90].map((y) => traco(`M0 ${y} H360`, 'rgba(0,0,0,.12)', 1)).join('') +
      [30, 75, 120, 165, 210, 255, 300, 345].map((x) => traco(`M${x} 0 V120`, 'rgba(0,0,0,.12)', 1)).join('') +
      janela(150, 24, 78, 58) +
      r(16, 20, 100, 58, '#4f6b5e', 3) + traco('M66 24 V74', '#38503f') +
      // bancada
      r(0, 130, 360, 14, '#d8d2c6') + r(0, 144, 360, 72, '#4f6b5e') +
      [8, 68, 128, 188].map((x) => r(x, 152, 52, 56, '#5d7c6d', 3)).join('') +
      // gaveta dos remédios
      r(80, 152, 58, 24, '#6d8f7e', 2, 'stroke="#e0b25a" stroke-width="2"') + r(100, 162, 18, 4, '#e0b25a', 2) +
      // fogão e panelas
      r(216, 144, 80, 76, '#2f3033', 3) + r(226, 162, 60, 40, '#17181a', 3) + r(222, 126, 30, 16, '#b9bcc0', 4) + r(258, 114, 34, 28, '#b9bcc0', 5) +
      traco('M252 130 h10 M214 130 h8', '#b9bcc0', 4) + traco('M270 104 q-6 -10 2 -18 M282 106 q-6 -10 2 -18', 'rgba(255,255,255,.7)', 3),

    terraco: () =>
      ambiente('#8fc1d9', '#a97456', 150) + c(300, 40, 22, '#ffd873') +
      e(60, 148, 70, 34, '#4e7d4a') + e(150, 152, 80, 26, '#5d9156') + e(320, 148, 70, 40, '#4e7d4a') +
      r(0, 150, 360, 90, '#a97456') + [170, 194, 218].map((y) => traco(`M0 ${y} H360`, 'rgba(0,0,0,.2)', 1)).join('') +
      r(0, 112, 360, 7, '#f1e8dc') + [10, 50, 90, 130, 170, 210, 250, 290, 330].map((x) => r(x, 116, 6, 36, '#f1e8dc')).join('') +
      // espreguiçadeira
      p('M72 140 L100 132 L122 168 L188 172 L186 186 L112 184 Z', '#d9674e') + traco('M116 184 L106 212 M180 186 L190 212', '#7a3b2e', 5) +
      // mesa com extrato
      e(238, 154, 40, 10, '#e9e4d8') + r(235, 158, 6, 46, '#c9c2b2') + e(238, 206, 20, 5, '#c9c2b2') +
      r(222, 134, 28, 20, '#fff', 1) + traco('M227 140 h18 M227 145 h14 M227 150 h18', '#777', 1.5) + r(256, 138, 12, 16, '#e0b25a', 3) +
      planta(326, 180),

    jardim: () =>
      ambiente('#8fc1d9', '#5b8a4a', 170) +
      r(150, 34, 210, 140, '#d8c3a0') + p('M140 36 L360 36 L360 12 L170 12 Z', '#9c4a35') +
      janela(170, 66, 46, 50) +
      // porta do escritório
      r(238, 66, 58, 108, '#5a3824', 3) + r(246, 76, 42, 40, '#8fb8cc', 2) + c(286, 126, 4, '#e0b25a') + traco('M304 100 v16', '#4a4a4a', 3) + c(304, 96, 5, 'none', 'stroke="#4a4a4a" stroke-width="3"') +
      // caminho até o portão
      p('M248 174 L290 174 L120 240 L30 240 Z', '#cdbd9b') +
      r(22, 110, 10, 66, '#5a3824') + c(27, 88, 36, '#4e7d4a') + c(52, 108, 24, '#5d9156') +
      planta(116, 170) + [78, 96, 330, 346].map((x) => c(x, 200, 6, '#e27d9a') + c(x, 200, 2, '#ffd873')).join(''),

    piscina: () =>
      ambiente('#8fc1d9', '#d9c6a3', 92) + c(48, 34, 18, '#ffd873') + e(300, 90, 60, 30, '#4e7d4a') + r(0, 90, 360, 150, '#d9c6a3') +
      r(24, 108, 224, 106, '#f4efe4', 26) + r(34, 118, 204, 86, '#3f9fc4', 20) +
      [140, 164, 188].map((y) => traco(`M50 ${y} q12 -7 24 0 t24 0 t24 0 M170 ${y + 8} q12 -7 24 0 t24 0`, 'rgba(255,255,255,.55)', 2)).join('') +
      e(144, 160, 30, 16, 'none', 'stroke="#e0605a" stroke-width="12"') + e(144, 160, 30, 16, 'none', 'stroke="#fff" stroke-width="12" stroke-dasharray="14 22"') +
      p('M262 134 L322 134 L338 182 L278 182 Z', '#e27d9a') + traco('M272 148 L326 148 M278 166 L332 166', '#fff', 4) +
      r(278, 130, 20, 30, '#2b2440', 4) + r(281, 134, 14, 20, '#9fd0e8', 2),

    portao: () =>
      ambiente('#8fc1d9', '#6f6a66', 180) + e(30, 90, 60, 44, '#4e7d4a') + e(340, 96, 60, 40, '#5d9156') +
      r(46, 66, 76, 130, '#cbb48f', 3) + r(248, 66, 56, 130, '#cbb48f', 3) + r(40, 56, 88, 12, '#9c4a35', 2) + r(242, 56, 68, 12, '#9c4a35', 2) +
      [132, 150, 168, 186, 204, 222, 234].map((x) => r(x, 82, 6, 112, '#2c2f34', 2) + p(`M${x - 2} 82 L${x + 3} 72 L${x + 8} 82 Z`, '#e0b25a')).join('') +
      r(122, 98, 126, 6, '#2c2f34') + r(122, 168, 126, 6, '#2c2f34') +
      // painel
      r(64, 100, 46, 50, '#3b3f46', 4) + r(70, 106, 34, 18, '#7fd39a', 2) + [72, 84, 96].map((x) => c(x + 3, 138, 4, '#cfd3d8')).join('') +
      // interfone
      r(262, 100, 28, 44, '#b9bcc0', 4) + c(276, 112, 6, '#23262b') + [124, 130].map((y) => traco(`M268 ${y} h16`, '#23262b', 2)).join('') +
      r(0, 204, 360, 4, '#e9e4d8'),
  };

  window.ARTE = {
    retrato,
    comodo: (id) => (comodos[id] ? svg('0 0 360 240', comodos[id]()) : ''),
  };
})();
