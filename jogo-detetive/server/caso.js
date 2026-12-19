// Caso 2: "O Broche da Vovó Celeste"
// Obra de ficção. Pessoas, empresas, lugares e fatos são inventados.

const suspeitos = [
  { id: 'beatriz', nome: 'Beatriz Andrade', idade: 27, papel: 'Neta, noiva', emoji: '💐',
    ficha: 'Vai se casar em março e receberia o broche naquela noite. Nos últimos dias disse que preferia dinheiro para a festa a uma joia antiga.' },
  { id: 'otavio', nome: 'Otávio Andrade', idade: 58, papel: 'Filho mais velho de Celeste', emoji: '🍷',
    ficha: 'Sempre achou que o broche deveria ficar com ele. Entende de vinhos e anda gastando muito com a adega.' },
  { id: 'lucia', nome: 'Lúcia Andrade', idade: 52, papel: 'Nora, organizou a festa', emoji: '🎉',
    ficha: 'Dona de uma pequena empresa de festas. Cuidou de cada detalhe dos 90 anos da sogra, do bolo às flores.' },
  { id: 'caio', nome: 'Caio Andrade', idade: 24, papel: 'Neto, fotógrafo', emoji: '📷',
    ficha: 'Registrou a festa inteira. Há um mês pediu dinheiro à avó para comprar equipamento e não conseguiu.' },
  { id: 'ivone', nome: 'Ivone Ramos', idade: 45, papel: 'Cuidadora de Celeste', emoji: '🫖',
    ficha: 'Mora na chácara há seis anos. Sabe onde fica cada coisa, inclusive a chave reserva.' },
  { id: 'sergio', nome: 'Sérgio Lemos', idade: 63, papel: 'Joalheiro, amigo da família', emoji: '💎',
    ficha: 'Limpa e avalia as joias de Celeste há anos. Ficou inquieto quando soube do sumiço e quis ir embora.' },
];

const introducao = {
  titulo: 'O Broche da Vovó Celeste',
  texto: [
    'Sábado, 18h. Na Chácara Boa Vista, a família Andrade comemora os 90 anos de Dona Celeste. Chegou a hora de ela entregar à neta o broche de safira que está na família há quatro gerações.',
    'Ela abre a gaveta do escritório, abre a caixa, segura a joia contra a luz e fica muda. Aquilo não é o seu broche.',
    'Antes de chamar a polícia, Dona Celeste pediu a vocês que descubram, em família, o que aconteceu. O Delegado, velho amigo dela, vai ouvir as teorias.',
  ],
};

const c = (id, fase, tipo, icone, titulo, texto) => ({ id, fase, tipo, icone, titulo, texto });
const pistas = [
  c('p01', 1, 'Depoimento', '🎙️', 'Depoimento de Dona Celeste', '"Às três da tarde eu abri a caixa e olhei o meu broche, o verdadeiro, com o risquinho no fecho. Tranquei a gaveta. A minha chave fica no meu pescoço. A reserva fica num esconderijo que só quem é de casa conhece."'),
  c('p02', 1, 'Laudo', '🔬', 'Exame da joia encontrada', 'A pedra da caixa é vidro azul. O fecho é novo, sem risco nenhum. É uma cópia bem feita, do tipo que só se faz tendo o original para medir ou fotografias detalhadas.'),
  c('p03', 1, 'Evidência', '🔑', 'A gaveta do escritório', 'Nenhum sinal de arrombamento. A fechadura está perfeita. Dona Celeste não tirou a chave do pescoço. No esconderijo, a chave reserva está virada ao contrário.'),
  c('p04', 1, 'Documento', '📄', 'Programa da festa', '15h: fotos com a aniversariante no escritório. 16h: tarde livre na chácara. 18h: entrega do broche. 19h: bolo e parabéns. Organização: Lúcia Andrade.'),
  c('p05', 1, 'Depoimento', '🎙️', 'Depoimento de Beatriz', '"Vim de vestido amarelo, o único amarelo da festa. Passei a tarde cuidando das flores, lá fora. Vi meu pai pela janela, na sala de jantar, às voltas com o vinho."'),
  c('p06', 1, 'Depoimento', '🎙️', 'Depoimento de Otávio', '"Vinho tinto precisa respirar. Por volta das quatro e meia eu abri as garrafas e provei, sim. Não fui ao escritório depois das fotos."'),
  c('p07', 1, 'Depoimento', '🎙️', 'Depoimento de Lúcia', '"Das quatro às cinco não saí da cozinha, cuidando do bolo. Organizar festa é isso: ninguém vê, mas a gente não para."'),

  c('p08', 2, 'Foto', '📷', 'Foto das 16h30', 'A foto foi tirada de dentro da área da piscina. Ao fundo, no terraço, alguém de vestido amarelo segura um buquê de flores.'),
  c('p09', 2, 'Registro', '💾', 'Cartão de memória da câmera', 'Quarenta fotos entre 16h10 e 16h50, todas feitas da beira da piscina, com a câmera à prova d\'água de Caio. A senha do aparelho só ele sabe.'),
  c('p10', 2, 'Depoimento', '🎙️', 'Depoimento de Ivone', '"Às quatro e meia eu estava na cozinha fazendo o chá de Dona Celeste, como todo dia. Às 16h35 levei a xícara para ela na varanda do quarto, e ela pode confirmar."'),
  c('p11', 2, 'Registro', '📞', 'Chamada de vídeo de Otávio', 'Das 16h22 às 16h41, chamada com uma loja de vinhos. A gravação da loja mostra Otávio o tempo todo à mesa de jantar, com uma taça na mão.'),
  c('p12', 2, 'Depoimento', '🎙️', 'Depoimento de Sérgio', '"Cheguei de carro às 16h20 e parei no portão. Um cliente tinha me entregado um anel, e fiquei ali olhando a pedra com a minha lupa antes de entrar."'),
  c('p13', 2, 'Recibo', '🧾', 'Nota da oficina de Sérgio', '"Réplica em vidro de broche de safira, para exposição do seguro." Feita em agosto, a partir de fotografias. Paga em dinheiro. Retirada por: "Sra. Andrade".'),
  c('p14', 2, 'Mensagem', '📱', 'Conversa de Sérgio em agosto', 'Lúcia: "Não comente com a família, minha sogra fica aflita com essas coisas de seguro." Sérgio: "Pode deixar. A cópia fica pronta sexta."'),

  c('p15', 3, 'Registro', '🚗', 'Câmera do portão', 'O carro de Sérgio para diante do portão às 16h20. O motorista não desce até 16h49, quando o portão se abre e o carro entra.'),
  c('p16', 3, 'Recibo', '🧾', 'Comprovante da confeitaria', 'Bolo de 90 anos, três andares. Entregue na cozinha da chácara às 16h55. Recebido por: Ivone.'),
  c('p17', 3, 'Evidência', '✨', 'Lantejoula dourada', 'Presa na quina de dentro da gaveta do escritório. Nas fotos das 15h a gaveta está aberta e limpa. O tecido bate com o vestido de festa de Lúcia.'),
  c('p18', 3, 'Depoimento', '🎙️', 'Segundo depoimento de Ivone', '"Na cozinha, às quatro e meia, era só eu e a chaleira. O bolo nem tinha chegado. Dona Lúcia só apareceu quase às cinco, perguntando por ele."'),
  c('p19', 3, 'Documento', '✉️', 'Carta na bolsa de Lúcia', 'Cobrança de R$ 80 mil da empresa de festas, com prazo até segunda-feira. No verso, anotado à mão: "Comprador da pedra: segunda, 10h. Levar em mãos."'),
];

// Grade de dedução: onde cada um estava, e com o quê, na hora da troca.
const grade = {
  hora: '16h30',
  grupos: [
    {
      titulo: 'Onde estava',
      itens: [
        { id: 'terraco', nome: 'Terraço', icone: '⛱️' },
        { id: 'piscina', nome: 'Piscina', icone: '🏊' },
        { id: 'escritorio', nome: 'Escritório', icone: '🗄️' },
        { id: 'cozinha', nome: 'Cozinha', icone: '🍳' },
        { id: 'jantar', nome: 'Sala de jantar', icone: '🍽️' },
        { id: 'portao', nome: 'Portão', icone: '🚧' },
      ],
    },
    {
      titulo: 'Com o quê',
      itens: [
        { id: 'camera', nome: 'Câmera', icone: '📷' },
        { id: 'lupa', nome: 'Lupa', icone: '🔎' },
        { id: 'buque', nome: 'Buquê', icone: '💐' },
        { id: 'cha', nome: 'Xícara de chá', icone: '🫖' },
        { id: 'chave', nome: 'Chave reserva', icone: '🔑' },
        { id: 'taca', nome: 'Taça de vinho', icone: '🍷' },
      ],
    },
  ],
};

const nomes = suspeitos.map((s) => s.nome);

const objetivos = [
  {
    id: 'o1', fase: 1, titulo: 'Objetivo 1: o que aconteceu com o broche?',
    enunciado: 'A joia da caixa não é a de Dona Celeste. Descubram o que foi feito e como a gaveta foi aberta.',
    perguntas: [
      { id: 'q1', tipo: 'unica', texto: 'O que aconteceu?', opcoes: ['Dona Celeste se confundiu', 'O broche foi trocado por uma cópia', 'O broche sempre foi falso', 'A caixa caiu e a pedra quebrou'], correta: 1 },
      { id: 'q2', tipo: 'unica', texto: 'Como a gaveta foi aberta?', opcoes: ['Arrombada', 'Com a chave do pescoço de Celeste', 'Com a chave reserva', 'Ficou destrancada desde as fotos'], correta: 2 },
    ],
    dicas: [
      'Comparem o que Dona Celeste descreveu com o exame da joia.',
      'O fecho verdadeiro tem um risco. E a fechadura da gaveta não foi forçada.',
      'A chave dela não saiu do pescoço. Há outra chave, e ela foi mexida.',
    ],
    sucesso: 'Isso! Alguém da casa usou a chave reserva e pôs uma cópia no lugar. Quem estava livre para isso?',
  },
  {
    id: 'o2', fase: 2, titulo: 'Objetivo 2: álibis e segredos',
    enunciado: 'A troca foi por volta das 16h30. Vejam quem tem prova de onde estava e quem sabia que existia uma cópia.',
    perguntas: [
      { id: 'q1', tipo: 'multipla', texto: 'Quem tem prova de onde estava às 16h30? (marquem todos)', opcoes: nomes, correta: [0, 1, 3, 4] },
      { id: 'q2', tipo: 'multipla', texto: 'Quem já sabia da cópia antes da festa? (marquem todos)', opcoes: nomes, correta: [2, 5] },
    ],
    dicas: [
      'Palavra não é prova. Procurem fotos, gravações ou alguém que confirme.',
      'Quatro têm prova. Para o chá, lembrem que a própria aniversariante confirma o que Ivone diz.',
      'Leiam a nota da oficina junto com a conversa de agosto.',
    ],
    sucesso: 'Restam duas pessoas sem prova, e as duas sabiam da cópia. Uma delas está mentindo.',
  },
  {
    id: 'o3', fase: 3, titulo: 'Objetivo 3: a acusação final',
    enunciado: 'Apontem quem trocou o broche, por quê, qual prova derruba a mentira, onde a pessoa estava e o que tinha na mão.',
    perguntas: [
      { id: 'q1', tipo: 'unica', texto: 'Quem trocou o broche?', opcoes: nomes, correta: 2 },
      { id: 'q2', tipo: 'unica', texto: 'Qual era o motivo?', opcoes: ['Raiva por não herdar a joia', 'Pagar uma dívida vendendo a pedra', 'Pagar a festa de casamento', 'Comprar equipamento de fotografia'], correta: 1 },
      { id: 'q3', tipo: 'unica', texto: 'Qual prova derruba o álibi falso?', opcoes: ['A lantejoula na gaveta', 'A nota da oficina', 'O comprovante da confeitaria', 'A câmera do portão'], correta: 2 },
      { id: 'q4', tipo: 'unica', texto: 'Onde a pessoa estava às 16h30?', opcoes: grade.grupos[0].itens.map((i) => i.nome), correta: 2 },
      { id: 'q5', tipo: 'unica', texto: 'Com que objeto?', opcoes: grade.grupos[1].itens.map((i) => i.nome), correta: 4 },
    ],
    dicas: [
      'Preencham a Grade: depois de colocar quem tem prova, sobra pouco.',
      'Alguém disse que passou a hora cuidando de uma coisa que ainda nem tinha chegado.',
      'A lantejoula mostra quem mexeu na gaveta, mas quem derruba o álibi é um papel com horário.',
    ],
    sucesso: 'Caso encerrado!',
  },
];

const epilogo = {
  titulo: 'O broche voltou',
  texto: [
    'Lúcia Andrade devia R$ 80 mil. Em agosto, encomendou a Sérgio uma cópia do broche, dizendo que era para o seguro e pedindo segredo.',
    'No dia da festa, que ela mesma planejou com uma tarde livre, pegou a chave reserva, abriu a gaveta por volta das 16h30 e trocou as joias. Uma lantejoula do vestido ficou presa na madeira.',
    'Disse que estava na cozinha cuidando do bolo, mas o bolo só chegou às 16h55. O comprador viria na segunda-feira.',
    'O broche estava no fundo da bolsa dela. Dona Celeste o prendeu no vestido amarelo de Beatriz, pagou a dívida como empréstimo, com contrato e juros, e mandou servir o bolo.',
  ],
};

const comodos = [
  { id: 'escritorio', nome: 'Escritório' }, { id: 'hall', nome: 'Hall' },
  { id: 'jantar', nome: 'Sala de jantar' }, { id: 'cozinha', nome: 'Cozinha' },
  { id: 'terraco', nome: 'Terraço' }, { id: 'jardim', nome: 'Jardim lateral' },
  { id: 'piscina', nome: 'Piscina' }, { id: 'portao', nome: 'Portão' },
];

// Cada objeto aparece a partir da sua fase. x/y = posição (%) no desenho do cômodo.
const o = (id, comodo, fase, x, y, nome, extra) => ({ id, comodo, fase, x, y, nome, ...extra });
const objetos = [
  o('caixa', 'escritorio', 1, 40, 56, 'Caixa do broche', { pista: 'p02' }),
  o('gaveta', 'escritorio', 1, 62, 66, 'Gaveta trancada', { pista: 'p03' }),
  o('poltrona', 'escritorio', 1, 82, 68, 'Poltrona', { comentario: 'O xale de Dona Celeste, dobrado desde as fotos.' }),
  o('programa', 'hall', 1, 66, 62, 'Papel na mesinha', { pista: 'p04' }),
  o('retrato', 'hall', 1, 30, 30, 'Quadro antigo', { comentario: 'A bisavó usando o broche de safira. Que joia bonita.' }),
  o('garrafas', 'jantar', 1, 52, 60, 'Mesa com garrafas', { comentario: 'Três garrafas abertas e uma rolha no chão.' }),
  o('cristaleira', 'jantar', 1, 84, 40, 'Cristaleira', { comentario: 'Falta uma taça no jogo de doze.' }),
  o('chaleira', 'cozinha', 1, 70, 52, 'Fogão', { comentario: 'Uma chaleira ainda com água de erva-doce.' }),
  o('pote', 'cozinha', 1, 30, 68, 'Gaveta de panos', { comentario: 'Panos de prato, velas e um isqueiro. Nada de chave aqui.' }),
  o('flores', 'terraco', 1, 66, 60, 'Mesinha do terraço', { comentario: 'Cabos de flores cortados e uma fita amarela.' }),
  o('toalha', 'piscina', 1, 80, 58, 'Toalha', { comentario: 'Uma toalha molhada e a capa de uma câmera.' }),
  o('interfone', 'portao', 1, 76, 50, 'Interfone', { comentario: 'O portão grava imagens, mas só o Delegado pode liberar.' }),
  o('porta', 'jardim', 1, 74, 50, 'Porta do escritório', { comentario: 'Trancada por dentro desde a manhã. Ninguém entrou por aqui.' }),

  o('camera', 'piscina', 2, 40, 66, 'Câmera na boia', { pista: 'p09' }),
  o('impressora', 'escritorio', 2, 62, 46, 'Fotos no computador', { pista: 'p08' }),
  o('celular', 'jantar', 2, 16, 66, 'Celular carregando', { pista: 'p11' }),
  o('pasta', 'hall', 2, 84, 46, 'Paletó de Sérgio', { pista: 'p13' }),
  o('tablet', 'terraco', 2, 35, 68, 'Celular na espreguiçadeira', { pista: 'p14' }),

  o('painel', 'portao', 3, 24, 52, 'Gravação do portão (liberada)', { pista: 'p15' }),
  o('nota', 'cozinha', 3, 30, 68, 'Papel atrás dos panos', { pista: 'p16' }),
  o('fundo', 'escritorio', 3, 52, 84, 'Fundo da gaveta', { pista: 'p17' }),
  o('bolsa', 'hall', 3, 48, 74, 'Bolsa de festa', { pista: 'p19' }),
];

// Com "pista": a resposta vira um depoimento de quem perguntou. Sem: fica no registro do grupo.
const q = (id, suspeito, fase, texto, extra) => ({ id, suspeito, fase, texto, ...extra });
const perguntas = [
  q('i_ivone_celeste', 'ivone', 1, 'Pode levar a gente até Dona Celeste?', { pista: 'p01' }),
  q('i_beatriz_tarde', 'beatriz', 1, 'Como foi sua tarde?', { pista: 'p05' }),
  q('i_otavio_tarde', 'otavio', 1, 'Onde você esteve?', { pista: 'p06' }),
  q('i_lucia_tarde', 'lucia', 1, 'O que fez entre as quatro e as cinco?', { pista: 'p07' }),
  q('i_caio_dia', 'caio', 1, 'Você viu alguma coisa?', { resposta: 'Vi muita coisa pela lente. Preciso descarregar as fotos no computador, daí a gente olha.' }),
  q('i_sergio_dia', 'sergio', 1, 'Por que ficou tão nervoso?', { resposta: 'Sumiço de joia com joalheiro na casa? Vocês também ficariam.' }),
  q('i_ivone_hora', 'ivone', 2, 'Onde estava às quatro e meia?', { pista: 'p10' }),
  q('i_sergio_hora', 'sergio', 2, 'A que horas você chegou?', { pista: 'p12' }),
  q('i_caio_fotos', 'caio', 2, 'Onde você fotografou?', { resposta: 'Da piscina, até quase cinco. As fotos estão no computador do escritório e o cartão, na câmera.' }),
  q('i_lucia_copia', 'lucia', 2, 'Você sabe fazer a festa sem ninguém notar nada?', { resposta: 'Sou boa no que faço. E vocês estão perdendo tempo comigo.' }),
  q('i_ivone_cozinha', 'ivone', 3, 'Quem mais estava na cozinha?', { pista: 'p18' }),
  q('i_sergio_portao', 'sergio', 3, 'Alguém pode provar que você ficou no carro?', { resposta: 'O portão tem câmera. Peçam ao Delegado.' }),
];

// Mostrar uma prova a um suspeito. Nunca entrega o culpado.
const reacoes = {
  'beatriz:p08': 'Sou eu. Nem vi que o Caio estava fotografando.',
  'otavio:p11': 'Dezenove minutos escolhendo vinho. Caro, mas não é crime.',
  'ivone:p03': 'Eu sei onde fica a reserva, sim. A família quase toda também.',
  'sergio:p02': 'Trabalho bem feito, esse vidro. (Ele desvia os olhos.)',
  'sergio:p13': 'Fiz a cópia, sim. Era para o seguro. Foi o que me disseram.',
  'sergio:p14': 'Guardei segredo porque me pediram. Só isso.',
  'lucia:p13': 'Há três senhoras Andrade nesta família, contando a aniversariante.',
  'lucia:p14': 'Era para o seguro. Preocupação de nora.',
  'lucia:p16': '(Ela demora.) Confeiteiro erra horário o tempo todo.',
  'lucia:p17': 'Meu vestido solta lantejoula pela casa inteira.',
  'lucia:p19': 'Quem mandou mexer na minha bolsa?',
};
const semReacao = 'Não sei o que isso tem a ver comigo.';

module.exports = { suspeitos, introducao, pistas, objetivos, epilogo, comodos, objetos, perguntas, reacoes, semReacao, grade };
