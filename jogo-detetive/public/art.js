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
    beatriz: { fundo: '#4a5a6e', pele: '#e8b998', cabelo: '#2b1a12', estilo: 'volume', roupa: '#e8c232', batom: '#b0485a' },
    otavio: { fundo: '#5a3a42', pele: '#dca884', cabelo: '#8a8580', estilo: 'calvo', roupa: '#2f3b4a', bigode: '#8a8580', gola: '#f2ede4' },
    lucia: { fundo: '#2f5548', pele: '#f0c3a0', cabelo: '#7a3f22', estilo: 'chanel', roupa: '#c9a13c', batom: '#a93244', brinco: '#e0b25a' },
    caio: { fundo: '#3d4a63', pele: '#c98f68', cabelo: '#1c1410', estilo: 'bone', roupa: '#4d6b52', barba: '#2b1c14' },
    ivone: { fundo: '#6a5536', pele: '#8d5a3c', cabelo: '#201612', estilo: 'coque', roupa: '#7fa8b5', avental: '#efe6d8', batom: '#7a3a34' },
    sergio: { fundo: '#43384f', pele: '#e3b08c', cabelo: '#c9c4bd', estilo: 'curto', roupa: '#5b5b63', oculos: '#4a4a4a', gravata: '#2e5a7a' },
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

  // ---------- cômodos (Chácara Boa Vista, festa de 90 anos) ----------
  const ambiente = (parede, piso, linha = 165) =>
    r(0, 0, 360, 240, parede) + r(0, linha, 360, 240 - linha, piso) + r(0, linha - 3, 360, 4, 'rgba(0,0,0,.35)');
  const tabuas = (y0) => [y0 + 20, y0 + 42, y0 + 64].map((y) => traco(`M0 ${y} H360`, 'rgba(0,0,0,.2)', 1)).join('');
  const txt = (x, y, texto, cor, tam) =>
    `<text x="${x}" y="${y}" fill="${cor}" font-size="${tam}" font-family="Georgia, serif" font-weight="700" text-anchor="middle">${texto}</text>`;
  const morros = (y) => e(70, y, 130, 40, '#7ba864') + e(280, y + 6, 150, 48, '#5f9150');
  const janela = (x, y, w, h) =>
    r(x, y, w, h, '#a9d4e8', 3) +
    e(x + w * 0.3, y + h - 10, w * 0.28, 10, '#7ba864') + e(x + w * 0.7, y + h - 12, w * 0.28, 12, '#5f9150') +
    r(x, y + h - 10, w, 10, '#5f9150') +
    r(x, y, w, h, 'none', 3, 'stroke="#4a3426" stroke-width="6"') + traco(`M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}`, '#4a3426', 3);
  const balao = (x, y, cor) =>
    traco(`M${x} ${y + 15} q-6 18 1 38`, 'rgba(60,40,30,.55)', 1) + e(x, y, 11, 14, cor) +
    p(`M${x - 3} ${y + 17} L${x} ${y + 12} L${x + 3} ${y + 17} Z`, cor) + e(x - 4, y - 5, 2.5, 4, 'rgba(255,255,255,.55)');
  const cacho = (x, y) => balao(x - 12, y + 8, '#e0605a') + balao(x + 12, y + 6, '#6fa8dc') + balao(x, y - 6, '#e0b25a');
  const cores = ['#e0605a', '#e0b25a', '#6fa8dc', '#f3ecdc', '#8fbf6b'];
  const bandeirinhas = (y) =>
    traco(`M0 ${y} Q90 ${y + 12} 180 ${y} T360 ${y}`, '#4a3426', 1.5) +
    Array.from({ length: 18 }, (_, i) => {
      const x = i * 20 + 4;
      const t = (x % 180) / 180;
      const dy = y + (Math.floor(x / 180) % 2 ? -1 : 1) * 24 * t * (1 - t);
      return p(`M${x} ${dy} L${x + 12} ${dy} L${x + 6} ${dy + 12} Z`, cores[i % cores.length]);
    }).join('');
  const flor = (x, y, cor) => c(x, y, 5, cor) + c(x, y, 2, '#ffd873');
  const vaso = (x, y) =>
    traco(`M${x} ${y} L${x - 9} ${y - 20} M${x} ${y} V${y - 26} M${x} ${y} L${x + 9} ${y - 19}`, '#4e7d4a', 2) +
    flor(x - 9, y - 22, '#e27d9a') + flor(x, y - 28, '#f3ecdc') + flor(x + 9, y - 21, '#e0605a') +
    p(`M${x - 9} ${y - 4} H${x + 9} L${x + 6} ${y + 16} H${x - 6} Z`, '#4f7fa8');
  const tacaVidro = (x, y) => p(`M${x - 4} ${y - 9} H${x + 4} Q${x + 4} ${y} ${x} ${y} Q${x - 4} ${y} ${x - 4} ${y - 9} Z`, '#fff') + traco(`M${x} ${y} v6 M${x - 3} ${y + 6} h6`, '#fff', 1.2);

  const comodos = {
    escritorio: () =>
      ambiente('#3f5a4c', '#6b452c') + tabuas(165) +
      [20, 100, 250, 350].map((x) => traco(`M${x} 0 V162`, 'rgba(255,255,255,.07)', 8)).join('') +
      janela(140, 30, 90, 62) + cacho(103, 56) + bandeirinhas(4) +
      // estante
      r(262, 34, 80, 96, '#4a3022', 3) +
      [40, 70, 100].map((y) => ['#8c3b36', '#c9a24a', '#35566b', '#6b7f4a', '#7a4a6b'].map((cor, i) => r(268 + i * 14, y, 10, 24, cor, 1)).join('')).join('') +
      // relógio de pé
      r(26, 46, 44, 154, '#5a3824', 6) + c(48, 72, 16, '#f3ecdc') + traco('M48 72 V60 M48 72 V82', '#23262b', 2) +
      r(36, 98, 24, 66, '#3b2416', 4) + traco('M48 102 V142', '#c9a24a', 2) + c(48, 148, 8, '#e0b25a') +
      // poltrona com o xale
      r(268, 128, 62, 52, '#7a3b33', 16) + r(262, 158, 74, 34, '#8d463c', 10) +
      p('M278 130 Q299 124 320 130 L314 172 L299 160 L284 172 Z', '#8a6ab0') + traco('M284 172 v6 M290 167 v6 M308 167 v6 M314 172 v6', '#8a6ab0', 2) +
      // escrivaninha
      r(104, 138, 162, 12, '#8a5a36', 3) + r(112, 150, 8, 70, '#6d442a') + r(252, 150, 8, 70, '#6d442a') +
      r(198, 150, 58, 34, '#774c2e', 2) + r(214, 154, 18, 4, '#e0b25a', 2) + c(223, 168, 3.5, '#e0b25a') + r(222, 169, 2, 6, '#e0b25a') +
      // computador com miniaturas das fotos
      r(198, 88, 52, 38, '#23262b', 3) + [0, 1, 2].map((i) => [0, 1].map((j) => r(203 + i * 15, 93 + j * 15, 12, 12, ['#8fc1d9', '#8fbf6b', '#d9c6a3'][(i + j) % 3], 1)).join('')).join('') +
      r(220, 126, 8, 10, '#23262b') + r(210, 134, 28, 5, '#23262b', 2) +
      // caixa do broche, aberta
      r(126, 108, 36, 24, '#5b2a4a', 4) + r(131, 112, 26, 17, '#8a4a72', 2) + r(121, 130, 46, 10, '#7a3860', 3) +
      c(144, 124, 7, '#e0b25a') + c(144, 124, 4.5, '#4f8fd6') + c(142.5, 122.5, 1.5, '#fff') +
      // gaveta retirada, no chão
      e(188, 214, 40, 6, 'rgba(0,0,0,.3)') + r(164, 190, 46, 10, '#4a2c18', 2) + r(160, 198, 54, 16, '#8a5a36', 3) + r(180, 203, 14, 4, '#e0b25a', 2),

    hall: () =>
      ambiente('#d9bd8f', '#9c5b3e') +
      [190, 215].map((y) => traco(`M0 ${y} H360`, 'rgba(0,0,0,.18)', 1.5)).join('') +
      [30, 90, 150, 210, 270, 330].map((x) => traco(`M${x} 166 L${x - 14} 240`, 'rgba(0,0,0,.18)', 1.5)).join('') +
      // porta de entrada com guirlanda
      r(150, 30, 66, 135, '#3f6b8a', 3) + r(158, 46, 50, 44, '#5b88a6') + r(158, 100, 50, 56, '#5b88a6') + c(204, 98, 4, '#e0b25a') +
      traco('M146 46 Q183 8 220 46', '#4e7d4a', 7) + [[150, 42], [166, 30], [183, 27], [200, 30], [216, 42]].map(([x, y], i) => flor(x, y, i % 2 ? '#f3ecdc' : '#e27d9a')).join('') +
      // quadro da bisavó com o broche
      r(74, 38, 68, 70, '#c9a24a', 4) + r(80, 44, 56, 58, '#4a3a4f') +
      c(108, 56, 9, '#cfc9c0') + e(108, 70, 13, 15, '#e8b998') + p('M90 102 C92 84 100 82 108 82 C116 82 124 84 126 102 Z', '#2c2438') +
      c(103, 69, 1.6, '#3b2a20') + c(113, 69, 1.6, '#3b2a20') + traco('M103 77 q5 3 10 0', '#8a4a40', 1.3) + c(108, 91, 5, '#e0b25a') + c(108, 91, 3, '#4f8fd6') +
      // balões e número da festa
      cacho(38, 40) + txt(40, 128, '90', '#8c3b36', 34) +
      // mesinha com o programa
      r(206, 156, 66, 8, '#8a5a36', 2) + r(212, 164, 6, 40, '#6d442a') + r(260, 164, 6, 40, '#6d442a') +
      r(224, 134, 30, 23, '#fff', 2) + txt(239, 143, '90', '#8c3b36', 8) + traco('M229 148 h20 M229 152 h16', '#888', 1.2) + vaso(264, 140) +
      // cabideiro com o paletó
      r(300, 46, 6, 154, '#3b2618') + r(286, 196, 34, 8, '#3b2618', 3) + traco('M286 62 L303 52 L320 62', '#3b2618', 4) +
      p('M288 68 C280 96 282 136 281 160 L325 160 C323 132 326 92 316 68 Z', '#55555f') +
      p('M292 68 L303 102 L314 68 Z', '#f2ede4') + p('M300 74 H306 L308 96 L303 102 L298 96 Z', '#2e5a7a') + r(286, 120, 12, 3, '#3b3b44') +
      // banco com a bolsa de festa
      r(132, 190, 84, 9, '#7a4a2c', 3) + r(138, 198, 6, 24, '#5a3824') + r(204, 198, 6, 24, '#5a3824') +
      traco('M160 172 C160 154 188 154 188 172', '#e0b25a', 2) + r(152, 170, 44, 20, '#c9a13c', 8) + c(174, 178, 4, '#f3ecdc') +
      vaso(36, 192),

    jantar: () =>
      ambiente('#8a4650', '#5a3a28') + tabuas(165) + bandeirinhas(3) +
      r(70, 26, 176, 28, '#f3ecdc', 5) + txt(158, 45, 'VIVA CELESTE · 90', '#8a4650', 14) + cacho(36, 62) +
      // cristaleira: doze taças, falta uma
      r(272, 30, 68, 150, '#5a3824', 3) + r(279, 38, 54, 90, '#7f9ea3', 2) + traco('M279 68 H333 M279 98 H333', '#5a3824', 3) +
      [58, 88, 118].map((y, i) => [287, 300, 313, 326].map((x, j) => (i === 1 && j === 2 ? '' : tacaVidro(x, y))).join('')).join('') +
      r(279, 136, 25, 36, '#7d5133', 2) + r(308, 136, 25, 36, '#7d5133', 2) +
      // aparador com o celular carregando
      r(22, 156, 76, 46, '#6d442a', 3) + r(28, 164, 30, 30, '#7d5133', 2) + r(62, 164, 30, 30, '#7d5133', 2) +
      r(48, 145, 20, 13, '#14161a', 3) + r(51, 148, 14, 7, '#6db0d8', 1) + traco('M50 152 C34 150 30 130 14 128', '#111', 2) +
      // cadeiras e mesa com toalha
      [130, 180, 230].map((x) => r(x - 14, 104, 28, 44, '#6d442a', 8)).join('') +
      p('M90 152 H270 L262 196 H98 Z', '#f3ecdc') + e(180, 152, 90, 18, '#fffaf0') + traco('M100 184 Q120 196 140 184 T180 184 T220 184 T260 184', '#e0b25a', 2) +
      // bolo de três andares
      r(104, 134, 42, 16, '#fbe9ee', 3) + r(110, 121, 30, 13, '#fbe9ee', 3) + r(116, 110, 18, 11, '#fbe9ee', 3) +
      traco('M104 141 h42 M110 127 h30 M116 115 h18', '#e27d9a', 2) + traco('M121 110 v-8 M129 110 v-8', '#6fa8dc', 2) + c(121, 99, 2.5, '#ffb347') + c(129, 99, 2.5, '#ffb347') +
      // três garrafas abertas e a rolha no chão
      [170, 186, 202].map((x) => r(x - 6, 126, 12, 28, '#2f4a32', 3) + r(x - 2.5, 112, 5, 16, '#2f4a32', 1) + r(x - 6, 136, 12, 10, '#f3ecdc')).join('') +
      tacaVidro(224, 144) + p('M220 138 H228 Q228 144 224 144 Q220 144 220 138 Z', '#8c2f3f') +
      r(214, 214, 11, 7, '#c9955a', 2),

    cozinha: () =>
      ambiente('#e3d3ae', '#8a5a3c') +
      [30, 60, 90].map((y) => traco(`M0 ${y} H360`, 'rgba(0,0,0,.1)', 1)).join('') +
      [30, 75, 120, 165, 210, 255, 300, 345].map((x) => traco(`M${x} 0 V130`, 'rgba(0,0,0,.1)', 1)).join('') +
      janela(150, 24, 78, 58) + cacho(326, 40) +
      r(16, 20, 100, 56, '#3f7a8a', 3) + traco('M66 24 V72', '#2b5a68') + c(58, 50, 3, '#f3ecdc') + c(74, 50, 3, '#f3ecdc') +
      // panos pendurados, com um papel escondido atrás
      r(16, 90, 74, 5, '#5a3824', 2) + r(40, 102, 22, 24, '#fff', 1) + traco('M44 112 h14 M44 118 h10', '#888', 1.2) +
      r(22, 94, 24, 32, '#d9564e', 2) + traco('M22 104 h24 M22 112 h24', '#f3ecdc', 2) + r(58, 94, 24, 30, '#5b88c4', 2) + traco('M58 104 h24 M58 112 h24', '#f3ecdc', 2) +
      // bancada
      r(0, 130, 360, 14, '#cfc8ba') + r(0, 144, 360, 72, '#3f7a8a') +
      [8, 68, 128].map((x) => r(x, 152, 52, 56, '#4f90a0', 3)).join('') +
      r(80, 152, 58, 24, '#62a3b2', 2, 'stroke="#f3ecdc" stroke-width="2"') + r(100, 162, 18, 4, '#f3ecdc', 2) +
      // bandeja de docinhos
      r(142, 123, 56, 8, '#c7ccd1', 3) + [150, 161, 172, 183, 192].map((x) => c(x, 120, 5, '#5b3320') + c(x - 1.5, 118.5, 1, '#e0b25a')).join('') +
      // fogão a lenha e chaleira
      r(212, 140, 92, 80, '#a5503a', 3) + [160, 180, 200].map((y) => traco(`M212 ${y} h92`, '#7a3524', 1.5)).join('') +
      r(208, 138, 100, 8, '#2f3033', 2) + r(238, 168, 40, 32, '#1b1512', 4) + p('M248 198 Q250 180 258 186 Q262 172 268 198 Z', '#f08a3c') +
      e(252, 126, 18, 13, '#c3c7cc') + p('M267 122 L284 114 L281 122 L268 130 Z', '#c3c7cc') + traco('M238 118 Q252 98 266 118', '#3b3b40', 3) + c(252, 112, 3, '#3b3b40') +
      traco('M286 108 q-6 -9 1 -18 M296 112 q-6 -9 1 -16', 'rgba(120,120,120,.6)', 3),

    terraco: () =>
      ambiente('#a9d8ec', '#a97456', 150) + c(298, 58, 20, '#ffd873') + morros(148) +
      r(0, 150, 360, 90, '#a97456') + [172, 196, 220].map((y) => traco(`M0 ${y} H360`, 'rgba(0,0,0,.2)', 1)).join('') +
      // telhado, colunas, luzes da festa
      r(0, 0, 360, 16, '#9c4a35') + Array.from({ length: 18 }, (_, i) => c(i * 20 + 10, 16, 10, '#9c4a35')).join('') +
      r(12, 20, 12, 130, '#6d442a') + r(336, 20, 12, 130, '#6d442a') +
      traco('M24 40 Q102 66 180 40 T336 40', '#4a3426', 1.5) + [[50, 49], [76, 53], [102, 53], [128, 49], [154, 45], [206, 35], [232, 28], [258, 27], [284, 30], [310, 35]].map(([x, y]) => c(x, y + 4, 4, '#ffd873') + c(x, y + 4, 7, 'rgba(255,216,115,.35)')).join('') +
      r(0, 112, 360, 7, '#f1e8dc') + [34, 68, 102, 136, 170, 204, 238, 272, 306].map((x) => r(x, 116, 6, 36, '#f1e8dc')).join('') +
      cacho(58, 76) +
      // espreguiçadeira com o celular
      p('M72 142 L100 134 L122 166 L188 170 L186 186 L112 184 Z', '#4f7fa8') + traco('M116 184 L106 212 M180 186 L190 212', '#2f4f6b', 5) +
      r(117, 152, 18, 26, '#23262b', 3) + r(120, 156, 12, 17, '#8fc1d9', 1) +
      // mesinha com cabos de flores e fita amarela
      e(238, 154, 44, 11, '#f3ecdc') + r(235, 160, 6, 44, '#c9c2b2') + e(238, 206, 20, 5, '#c9c2b2') +
      traco('M212 152 L244 140 M218 156 L250 146 M222 148 L252 152', '#4e7d4a', 3) + flor(256, 148, '#e27d9a') + flor(208, 156, '#f3ecdc') +
      traco('M230 140 q14 12 26 0 q8 -8 12 8 M256 140 q-6 14 4 22', '#f0c419', 3) +
      vaso(322, 190),

    jardim: () =>
      ambiente('#a9d8ec', '#6a9a50', 170) + morros(166) + r(0, 170, 360, 70, '#6a9a50') +
      // casa da chácara
      r(150, 40, 210, 134, '#f1e8d4') + p('M136 42 H360 V14 H172 Z', '#a5503a') + [24, 33].map((y) => traco(`M160 ${y} H360`, 'rgba(0,0,0,.2)', 1.5)).join('') +
      r(150, 160, 210, 14, '#3f6b8a') +
      janela(178, 66, 36, 48) + r(164, 63, 12, 54, '#3f6b8a', 2) + r(216, 63, 12, 54, '#3f6b8a', 2) +
      r(238, 66, 58, 108, '#3f6b8a', 3) + r(246, 76, 42, 40, '#a9d4e8', 2) + traco('M267 76 V116 M246 96 H288', '#3f6b8a', 3) + c(284, 130, 4, '#e0b25a') + r(232, 174, 70, 8, '#b9a98c', 2) +
      // caminho de pedras
      [[260, 190], [228, 202], [192, 212], [154, 222], [114, 230]].map(([x, y]) => e(x, y, 17, 7, '#d6cbb2')).join('') +
      // jabuticabeira com balões
      traco('M52 184 V118 M52 146 L30 116 M52 136 L76 108', '#6d4a30', 7) + c(30, 96, 28, '#3f6e3c') + c(72, 90, 30, '#4e7d4a') + c(50, 68, 30, '#5d9156') +
      [[52, 126], [52, 142], [52, 160], [44, 134], [62, 122], [38, 126]].map(([x, y]) => c(x, y, 3.5, '#2a1733')).join('') +
      cacho(112, 110) +
      [16, 84, 100, 316, 332, 348].map((x, i) => traco(`M${x} 214 v-12`, '#3f6e3c', 2) + flor(x, 200, i % 2 ? '#f0c419' : '#e27d9a')).join(''),

    piscina: () =>
      ambiente('#a9d8ec', '#d9c6a3', 92) + c(48, 30, 18, '#ffd873') + morros(92) + r(0, 92, 360, 148, '#d9c6a3') +
      r(24, 108, 224, 108, '#f4efe4', 26) + r(34, 118, 204, 88, '#3f9fc4', 20) +
      [138, 190].map((y) => traco(`M50 ${y} q12 -7 24 0 t24 0 M170 ${y} q12 -7 24 0 t24 0`, 'rgba(255,255,255,.55)', 2)).join('') +
      // boia com a câmera
      e(144, 166, 32, 15, 'none', 'stroke="#f0c419" stroke-width="12"') + e(144, 166, 32, 15, 'none', 'stroke="#e0605a" stroke-width="12" stroke-dasharray="16 24"') +
      r(128, 144, 32, 21, '#2f3033', 4) + r(134, 139, 10, 6, '#2f3033', 1) + c(146, 155, 7.5, '#c3c7cc') + c(146, 155, 4.5, '#27506b') + traco('M128 150 q-14 6 -8 20', '#f0c419', 2) +
      // balões boiando
      e(72, 166, 10, 8, '#6fa8dc') + e(212, 176, 10, 8, '#e27d9a') +
      // guarda-sol, toalha e capa da câmera
      traco('M322 70 V176', '#8a6a4a', 4) + p('M278 78 Q322 30 358 78 Z', '#e0605a') + p('M308 78 Q322 34 336 78 Z', '#f3ecdc') +
      p('M262 132 L318 132 L336 190 L278 190 Z', '#8fbf6b') + traco('M270 150 H324 M282 174 H330', '#f3ecdc', 4) +
      r(276, 130, 24, 19, '#2b2440', 5) + c(288, 140, 5, '#4a4266') + traco('M276 134 q-10 -8 -2 -14', '#2b2440', 2),

    portao: () =>
      ambiente('#a9d8ec', '#b58a62', 180) + morros(150) + r(0, 180, 360, 60, '#b58a62') +
      p('M126 180 H246 L300 240 H66 Z', '#c9a074') +
      // cerca
      [0, 20, 318, 338].map((x) => r(x + 6, 140, 7, 52, '#8a5a36', 2)).join('') + traco('M0 154 H46 M0 176 H46 M304 154 H360 M304 176 H360', '#8a5a36', 4) +
      // pilares de pedra
      r(46, 66, 76, 132, '#bfb5a3', 3) + r(248, 66, 56, 132, '#bfb5a3', 3) + [90, 168, 184].map((y) => traco(`M46 ${y} h76 M248 ${y} h56`, 'rgba(0,0,0,.15)', 1.5)).join('') +
      r(40, 56, 88, 12, '#a5503a', 2) + r(242, 56, 68, 12, '#a5503a', 2) +
      // porteira e placa
      [108, 136, 164].map((y) => r(122, y, 126, 10, '#8a5a36', 2)).join('') + [128, 182, 236].map((x) => r(x, 98, 9, 90, '#6d442a', 2)).join('') +
      traco('M132 170 L184 112 M188 170 L238 112', '#6d442a', 6) +
      traco('M122 40 V58 M248 40 V58', '#6d442a', 4) + r(122, 28, 126, 24, '#f3ecdc', 5) + txt(185, 45, 'Chácara Boa Vista', '#5a3824', 13) +
      // câmera e painel
      r(70, 72, 26, 14, '#3b3f46', 3) + c(98, 79, 5, '#23262b') + r(78, 86, 6, 12, '#3b3f46') +
      r(64, 100, 46, 50, '#3b3f46', 4) + r(70, 106, 34, 18, '#7fd39a', 2) + [72, 84, 96].map((x) => c(x + 3, 138, 4, '#cfd3d8')).join('') +
      // interfone
      r(262, 100, 28, 44, '#c3c7cc', 4) + c(276, 112, 6, '#23262b') + [124, 130].map((y) => traco(`M268 ${y} h16`, '#23262b', 2)).join('') +
      cacho(34, 40) + cacho(316, 40),
  };

  window.ARTE = {
    retrato,
    comodo: (id) => (comodos[id] ? svg('0 0 360 240', comodos[id]()) : ''),
  };
})();
