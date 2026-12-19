// Caso 1: "O Último Almoço de Domingo"
// Obra de ficção. Pessoas, empresas, lugares e fatos são inventados.
// Inspirado apenas em padrões comuns de histórias de herança e fraude em empresa familiar.

const suspeitos = [
  {
    id: 'helena',
    nome: 'Helena Ferraz',
    idade: 42,
    papel: 'Filha mais velha, diretora financeira da empresa',
    emoji: '👩‍💼',
    ficha:
      'Braço direito do pai nos negócios. Discutiu com ele no almoço porque ele falou em "mudar tudo" na empresa. Diz que passou a tarde no terraço, ao telefone com o marido.',
  },
  {
    id: 'rogerio',
    nome: 'Rogério Ferraz',
    idade: 38,
    papel: 'Filho caçula',
    emoji: '🧢',
    ficha:
      'Vive de bicos e deve dinheiro a várias pessoas. Pediu um empréstimo ao pai durante o almoço e ouviu um "não" na frente de todos. Saiu da casa logo depois, bravo.',
  },
  {
    id: 'marta',
    nome: 'Marta Ferraz',
    idade: 55,
    papel: 'Segunda esposa de Augusto',
    emoji: '💐',
    ficha:
      'Casada com Augusto há 12 anos. Cuida da rotina de remédios dele e enche o porta-comprimidos toda manhã de domingo. Diz que passou a tarde no salão de beleza.',
  },
  {
    id: 'tiago',
    nome: 'Tiago Ferraz Lima',
    idade: 29,
    papel: 'Sobrinho, analista de sistemas da empresa',
    emoji: '💻',
    ficha:
      'Filho do falecido irmão de Augusto. Cuida dos sistemas da distribuidora. Passou a tarde na piscina com os primos pequenos. Parece nervoso e foge de perguntas.',
  },
  {
    id: 'neide',
    nome: 'Neide Souza',
    idade: 60,
    papel: 'Cozinheira da família há 30 anos',
    emoji: '👩‍🍳',
    ficha:
      'Conhece cada canto da casa e cada segredo da família. Foi quem levou o café ao escritório e quem encontrou o corpo.',
  },
  {
    id: 'claudio',
    nome: 'Dr. Cláudio Prado',
    idade: 61,
    papel: 'Advogado e amigo de longa data de Augusto',
    emoji: '⚖️',
    ficha:
      'Cuida dos contratos da empresa e do testamento da família há mais de 20 anos. Não ficou para o almoço. Diz que passou só no fim da tarde para tomar um café.',
  },
];

const introducao = {
  titulo: 'O Último Almoço de Domingo',
  texto: [
    'Domingo, 17h40. Na casa da família Ferraz, em Vila Serena, o almoço mensal já terminou há horas. Neide, a cozinheira, vai buscar a bandeja de café no escritório e encontra Augusto Ferraz, 68 anos, dono da Ferraz Distribuidora, caído ao lado da mesa.',
    'O médico fala em mal súbito. Ele tinha problema no coração. Mas o legista não gostou de alguns detalhes e a delegacia pediu ajuda de um grupo de detetives: vocês.',
    'Este é um caso cooperativo. Conversem, comparem as pistas e levem as teorias ao Delegado. Ele só libera o próximo passo quando vocês acertarem.',
  ],
};

// Pistas. "fase" indica em qual momento a pista aparece.
const pistas = [
  // ---- Fase 1 ----
  {
    id: 'p01',
    fase: 1,
    tipo: 'Documento',
    icone: '📄',
    titulo: 'Boletim de ocorrência',
    texto:
      'Chamado às 17h46. Vítima: Augusto Ferraz, 68 anos, encontrada sentada no chão do escritório, encostada na mesa. Sem sinais de luta. Janelas fechadas por dentro. Porta do escritório aberta. Histórico de problemas cardíacos em tratamento. Observação do legista: "O quadro é compatível com mal súbito, mas há um ponto que precisa de exame."',
  },
  {
    id: 'p02',
    fase: 1,
    tipo: 'Depoimento',
    icone: '🎙️',
    titulo: 'Depoimento de Neide Souza',
    texto:
      '"Servi o almoço às 13h. Depois o seu Augusto se trancou no escritório, como todo domingo, para tomar o remédio da tarde e ler o jornal. Às 15h30 ele pediu café por interfone, e eu levei a bandeja com duas xícaras, porque ele pediu duas. Ele estava sozinho quando entrei. Deixei a bandeja e saí. Voltei às 17h40 para recolher e... o encontrei."',
  },
  {
    id: 'p03',
    fase: 1,
    tipo: 'Documento',
    icone: '💊',
    titulo: 'Receita médica de Augusto',
    texto:
      'Tratamento cardíaco. Posologia: 1 comprimido branco, redondo, gravado "10", às 8h e outro às 16h. Em caso de dose dobrada ou trocada, o risco é de arritmia grave. Assinada pelo cardiologista Dr. Menezes.',
  },
  {
    id: 'p04',
    fase: 1,
    tipo: 'Mensagem',
    icone: '📱',
    titulo: 'Foto do grupo "Família Ferraz" (domingo, 8h12)',
    texto:
      'Marta enviou uma foto do porta-comprimidos semanal aberto, com a legenda "Remédios do Augusto organizados, bom domingo, gente!". Na foto, o compartimento "DOM" mostra dois comprimidos brancos, redondos e gravados.',
  },
  {
    id: 'p05',
    fase: 1,
    tipo: 'Laudo',
    icone: '🔬',
    titulo: 'Laudo preliminar da perícia',
    texto:
      'O porta-comprimidos foi recolhido da mesa do escritório. O compartimento "DOM" ainda tinha um comprimido da tarde, azul e oblongo, que não corresponde ao medicamento receitado. A análise indica potência muito acima do tratamento. A perícia conclui que os comprimidos originais foram trocados.',
  },
  {
    id: 'p06',
    fase: 1,
    tipo: 'Depoimento',
    icone: '🎙️',
    titulo: 'Depoimento de Marta Ferraz',
    texto:
      '"Eu encho o porta-comprimidos todo domingo de manhã, às 8h. Faço isso na cozinha, com a receita na mão, e levo para o escritório dele antes do café da manhã. Naquela hora estava tudo certo, eu mandei até a foto no grupo. Depois do almoço fui ao salão de beleza. Voltei perto das 17h30."',
  },
  {
    id: 'p07',
    fase: 1,
    tipo: 'Planta',
    icone: '🏠',
    titulo: 'Planta da casa e horários',
    texto:
      'A casa tem portão eletrônico com portaria virtual, hall de entrada, sala de jantar, cozinha, terraço e jardim lateral. O escritório fica no térreo e tem duas portas: uma para o hall e outra para o jardim lateral. A porta do jardim fica trancada por dentro, mas a chave está pendurada ao lado dela.',
  },
  {
    id: 'p08',
    fase: 1,
    tipo: 'Depoimento',
    icone: '🎙️',
    titulo: 'Depoimento de Helena Ferraz',
    texto:
      '"Meu pai falou no almoço que segunda-feira ia ter novidade, e não quis explicar. Eu fiquei nervosa e discuti com ele, sim. Depois fui para o terraço e fiquei quase uma hora ao telefone com meu marido. Não entrei no escritório a tarde toda."',
  },

  // ---- Fase 2 ----
  {
    id: 'p09',
    fase: 2,
    tipo: 'Recibo',
    icone: '🧾',
    titulo: 'Cupom do posto de gasolina',
    texto:
      'Encontrado na carteira de Rogério: abastecimento no Posto Ouro Verde, Itatiba, às 14h48 de domingo. Itatiba fica a 20 km de Vila Serena. Rogério diz que saiu de casa às 14h10, "para esfriar a cabeça", e passou a tarde fora.',
  },
  {
    id: 'p10',
    fase: 2,
    tipo: 'Mensagem',
    icone: '📱',
    titulo: 'Conversa de Rogério com um credor',
    texto:
      'Domingo, 16h02. Rogério para um contato salvo como "Vagner": "Cara, amanhã eu pago uma parte, prometo. O velho disse não, mas dou um jeito." Vagner responde: "Segunda é o prazo. Depois disso, não respondo mais."',
  },
  {
    id: 'p11',
    fase: 2,
    tipo: 'Registro',
    icone: '📞',
    titulo: 'Extrato de chamadas de Helena',
    texto:
      'Uma ligação de 49 minutos de Helena para o marido, das 15h02 às 15h51. O sinal do celular dela, no mesmo horário, ficou sempre na antena mais próxima do terraço da casa.',
  },
  {
    id: 'p12',
    fase: 2,
    tipo: 'Foto',
    icone: '📷',
    titulo: 'Fotos da piscina',
    texto:
      'Fotos no celular da prima de 8 anos, feitas entre 15h e 16h10: Tiago aparece em todas, ao lado de três crianças, na piscina. Em uma delas, às 15h40, ele segura um copo e faz careta para a câmera. As fotos têm data e hora gravadas.',
  },
  {
    id: 'p13',
    fase: 2,
    tipo: 'Recibo',
    icone: '🧾',
    titulo: 'Comanda do Salão Bella Vita',
    texto:
      'Marta chegou às 15h10 e saiu às 17h15, com serviço de escova e manicure. A recepcionista confirma que ela não saiu em nenhum momento.',
  },
  {
    id: 'p14',
    fase: 2,
    tipo: 'Depoimento',
    icone: '🎙️',
    titulo: 'Depoimento do Dr. Cláudio Prado',
    texto:
      '"Eu não ia ficar para o almoço, estava com outro compromisso. Passei na casa só no fim da tarde, perto das 16h30, para tomar um café com o Augusto. Ele estava um pouco estranho, mas conversamos pouco. Fiquei uns 30 minutos e fui embora às 17h. Nem entrei no escritório: cumprimentei a família na sala e saí."',
  },
  {
    id: 'p15',
    fase: 2,
    tipo: 'Depoimento',
    icone: '🎙️',
    titulo: 'Segundo depoimento de Neide',
    texto:
      '"Quando recolhi a bandeja às 17h40, as duas xícaras estavam usadas. Alguém tomou café com o seu Augusto. Ah, e por volta das 16h eu vi pela janela da cozinha um homem de paletó cinza andando pelo jardim lateral, na direção do portão. Só vi de costas."',
  },

  // ---- Fase 3 ----
  {
    id: 'p16',
    fase: 3,
    tipo: 'Registro',
    icone: '🚗',
    titulo: 'Registro do portão eletrônico',
    texto:
      'Entradas de domingo: 12h40 (Helena), 12h45 (Rogério), 12h50 (Tiago), 14h52 (carro de placa FRJ-4C21, cadastrada em nome de Cláudio Prado), 17h30 (Marta). Saídas: 14h10 (Rogério), 17h03 (carro de Cláudio Prado).',
  },
  {
    id: 'p17',
    fase: 3,
    tipo: 'Evidência',
    icone: '🖊️',
    titulo: 'Caneta de ouro',
    texto:
      'A perícia encontrou debaixo da mesa do escritório uma caneta de ouro com as iniciais "C.P." gravadas. Augusto usava canetas simples, e Cláudio é conhecido por presentear clientes e se identificar com uma caneta igual.',
  },
  {
    id: 'p18',
    fase: 3,
    tipo: 'Documento',
    icone: '📓',
    titulo: 'Agenda pessoal de Augusto',
    texto:
      'Página de segunda-feira: "9h — Paulo (contador) + extratos do banco. Conversar com Cláudio. Depois disso, acabou." Na página de sábado, com a letra de Augusto: "Tiago tem razão. Não confiar em ninguém além dele."',
  },
  {
    id: 'p19',
    fase: 3,
    tipo: 'Mensagem',
    icone: '✉️',
    titulo: 'E-mail de Tiago para Augusto (sábado)',
    texto:
      '"Tio, os repasses mensais da empresa para o Instituto Vida Plena não batem com nenhuma doação autorizada. São 14 repasses em 18 meses, quase R$ 1,8 milhão. Eu cuido dos sistemas e vi que quem aprovou todos foi o escritório jurídico. Prefiro não falar nada antes de o senhor ver os extratos." Tiago não contou a ninguém por medo de se enganar.',
  },
  {
    id: 'p20',
    fase: 3,
    tipo: 'Registro',
    icone: '🏛️',
    titulo: 'Registro do Instituto Vida Plena',
    texto:
      'Associação aberta há 2 anos. Sócio-administrador: Cláudio Prado. Conta bancária recebe exatamente os repasses citados no e-mail de Tiago. O endereço do instituto é uma sala alugada, sem funcionários.',
  },
];

// ---------- Casa explorável ----------
// Cada objeto aparece a partir da sua fase. x/y = posição (%) no desenho do cômodo.
const comodos = [
  { id: 'escritorio', nome: 'Escritório' },
  { id: 'hall', nome: 'Hall' },
  { id: 'jantar', nome: 'Sala de jantar' },
  { id: 'cozinha', nome: 'Cozinha' },
  { id: 'terraco', nome: 'Terraço' },
  { id: 'jardim', nome: 'Jardim lateral' },
  { id: 'piscina', nome: 'Piscina' },
  { id: 'portao', nome: 'Portão' },
];

const objetos = [
  // fase 1
  { id: 'porta_comprimidos', comodo: 'escritorio', fase: 1, x: 40, y: 56, nome: 'Porta-comprimidos', pista: 'p05' },
  { id: 'poltrona', comodo: 'escritorio', fase: 1, x: 82, y: 68, nome: 'Poltrona', comentario: 'O jornal de domingo, dobrado na página de esportes. Nada fora do lugar.' },
  { id: 'envelope', comodo: 'hall', fase: 1, x: 66, y: 62, nome: 'Envelope da delegacia', pista: 'p01' },
  { id: 'quadro', comodo: 'hall', fase: 1, x: 30, y: 30, nome: 'Quadro na parede', pista: 'p07' },
  { id: 'celular_mesa', comodo: 'jantar', fase: 1, x: 52, y: 60, nome: 'Celular esquecido na mesa', pista: 'p04' },
  { id: 'cristaleira', comodo: 'jantar', fase: 1, x: 84, y: 40, nome: 'Cristaleira', comentario: 'A louça do almoço já foi lavada e guardada.' },
  { id: 'gaveta_receita', comodo: 'cozinha', fase: 1, x: 30, y: 68, nome: 'Gaveta dos remédios', pista: 'p03' },
  { id: 'panelas', comodo: 'cozinha', fase: 1, x: 70, y: 52, nome: 'Panelas do almoço', comentario: 'Sobrou frango com quiabo. A perícia já testou: nada de errado com a comida.' },
  { id: 'cadeira_terraco', comodo: 'terraco', fase: 1, x: 35, y: 68, nome: 'Espreguiçadeira', comentario: 'Daqui não dá para ver a porta do escritório.' },
  { id: 'porta_jardim', comodo: 'jardim', fase: 1, x: 74, y: 50, nome: 'Porta do escritório', comentario: 'Só abre por dentro. A chave fica pendurada ao lado.' },
  { id: 'boia', comodo: 'piscina', fase: 1, x: 40, y: 66, nome: 'Boia', comentario: 'Ainda molhada. As crianças brincaram a tarde toda.' },
  { id: 'interfone', comodo: 'portao', fase: 1, x: 76, y: 50, nome: 'Interfone', comentario: 'A portaria é virtual. O painel do portão guarda registros, mas está bloqueado. A perícia vai liberar.' },
  // fase 2
  { id: 'casaco', comodo: 'hall', fase: 2, x: 84, y: 46, nome: 'Casaco com carteira', pista: 'p09' },
  { id: 'bolsa', comodo: 'hall', fase: 2, x: 48, y: 74, nome: 'Bolsa de Marta', pista: 'p13' },
  { id: 'celular_carregando', comodo: 'jantar', fase: 2, x: 16, y: 66, nome: 'Celular de Rogério carregando', pista: 'p10' },
  { id: 'conta_telefone', comodo: 'terraco', fase: 2, x: 66, y: 60, nome: 'Extrato do telefone', pista: 'p11' },
  { id: 'celular_crianca', comodo: 'piscina', fase: 2, x: 80, y: 58, nome: 'Celular da prima', pista: 'p12' },
  // fase 3
  { id: 'painel_portao', comodo: 'portao', fase: 3, x: 24, y: 52, nome: 'Painel do portão (liberado)', pista: 'p16' },
  { id: 'embaixo_mesa', comodo: 'escritorio', fase: 3, x: 52, y: 84, nome: 'Embaixo da mesa', pista: 'p17' },
  { id: 'gaveta_agenda', comodo: 'escritorio', fase: 3, x: 62, y: 66, nome: 'Gaveta da escrivaninha', pista: 'p18' },
  { id: 'computador', comodo: 'escritorio', fase: 3, x: 62, y: 46, nome: 'Computador', pista: 'p19' },
  { id: 'arquivo', comodo: 'escritorio', fase: 3, x: 14, y: 54, nome: 'Arquivo de pastas', pista: 'p20' },
];

// ---------- Interrogatório ----------
// Com "pista": a resposta vira um depoimento de quem perguntou. Sem: fica no registro do grupo.
const perguntas = [
  { id: 'i_neide_tarde', suspeito: 'neide', fase: 1, texto: 'O que aconteceu à tarde?', pista: 'p02' },
  { id: 'i_marta_remedio', suspeito: 'marta', fase: 1, texto: 'Quem cuida dos remédios?', pista: 'p06' },
  { id: 'i_helena_tarde', suspeito: 'helena', fase: 1, texto: 'Onde você passou a tarde?', pista: 'p08' },
  { id: 'i_rogerio_pai', suspeito: 'rogerio', fase: 1, texto: 'Como foi a conversa com seu pai?', resposta: 'Pedi dinheiro, ele disse não na frente de todo mundo. Fiquei com raiva, sim. Raiva não é crime.' },
  { id: 'i_tiago_tio', suspeito: 'tiago', fase: 1, texto: 'Você era próximo do seu tio?', resposta: 'Ele me criou depois que meu pai morreu. Eu... ando preocupado com umas coisas da empresa. Deixa para lá.' },
  { id: 'i_claudio_amigo', suspeito: 'claudio', fase: 1, texto: 'Há quanto tempo conhecia Augusto?', resposta: 'Mais de vinte anos. Cuidei de cada contrato dele. Perdi um irmão hoje.' },
  { id: 'i_claudio_domingo', suspeito: 'claudio', fase: 2, texto: 'Que horas você esteve na casa?', pista: 'p14' },
  { id: 'i_neide_xicaras', suspeito: 'neide', fase: 2, texto: 'Notou algo estranho ao recolher a bandeja?', pista: 'p15' },
  { id: 'i_rogerio_onde', suspeito: 'rogerio', fase: 2, texto: 'Onde você esteve depois de sair?', resposta: 'Peguei o carro e saí às 14h10 para esfriar a cabeça. Se duvidam, olhem minha carteira. O casaco ficou no hall quando voltei à noite.' },
  { id: 'i_tiago_piscina', suspeito: 'tiago', fase: 2, texto: 'O que fez à tarde?', resposta: 'Fiquei na piscina com as crianças. Minha priminha não largava o celular, deve ter foto.' },
  { id: 'i_claudio_instituto', suspeito: 'claudio', fase: 3, texto: 'Conhece o Instituto Vida Plena?', resposta: 'Uma obra social que o Augusto apoiava. Não vejo o que isso tem a ver com um problema de coração.' },
  { id: 'i_tiago_segredo', suspeito: 'tiago', fase: 3, texto: 'O que estava escondendo?', resposta: 'Mandei um e-mail para o tio no sábado sobre dinheiro saindo da empresa. Está no computador dele. Tive medo de estar errado.' },
];

// Mostrar uma prova a um suspeito. Nunca entrega o culpado.
const reacoes = {
  'marta:p05': 'Azul? Comprido? Eu nunca vi esse comprimido. O que coloquei de manhã era branco e redondo, está na foto!',
  'marta:p13': 'Está vendo? Fiquei no salão. Saí daqui antes das três.',
  'neide:p05': 'Meu Deus. O porta-comprimidos estava na mesa quando levei o café. Não mexi em nada.',
  'neide:p15': 'É o que eu disse: duas xícaras usadas. Eu não tomo café na xícara dos patrões.',
  'helena:p11': 'Quarenta e nove minutos. Meu marido pode confirmar cada um deles.',
  'rogerio:p09': 'Posto em Itatiba, 14h48. Eu falei que estava longe.',
  'rogerio:p10': 'É, devo dinheiro. Por isso precisava do meu pai vivo para mudar de ideia.',
  'tiago:p12': 'Essa careta... fui eu mesmo. Não saí de perto das crianças.',
  'tiago:p19': 'Sim, fui eu que escrevi. Olhem quem aprovava os repasses.',
  'claudio:p16': '(Ele demora a responder.) Esses portões eletrônicos erram o relógio. Não vou discutir isso sem um colega presente.',
  'claudio:p17': 'Minha caneta? Devo ter esquecido em alguma visita antiga. Augusto vivia pegando as minhas coisas.',
  'claudio:p20': '(Ele ajeita os óculos.) Ser administrador de uma associação não é crime.',
  'claudio:p19': 'O rapaz é jovem e se assusta com planilha. Eu explicaria tudo ao Augusto.',
};
const semReacao = 'Não sei o que isso tem a ver comigo.';

// Objetivos. Cada objetivo tem perguntas; o Delegado diz quantas respostas estão certas.
const objetivos = [
  {
    id: 'o1',
    fase: 1,
    titulo: 'Objetivo 1: o que aconteceu com Augusto?',
    enunciado:
      'Todos acham que foi um mal súbito. Descubram o que realmente causou a morte e quando isso foi feito.',
    perguntas: [
      {
        id: 'q1',
        tipo: 'unica',
        texto: 'Qual foi a causa da morte?',
        opcoes: [
          'Mal súbito natural',
          'Medicamento trocado e dose errada',
          'Comida envenenada no almoço',
          'Queda no escritório',
        ],
        correta: 1,
      },
      {
        id: 'q2',
        tipo: 'unica',
        texto: 'Quando foi feita a troca?',
        opcoes: [
          'Quando Marta encheu o porta-comprimidos, de manhã',
          'No escritório, depois das 8h12 e antes das 16h',
          'Na farmácia, antes de o remédio chegar em casa',
          'Depois que Augusto já tinha tomado o remédio',
        ],
        correta: 1,
      },
    ],
    dicas: [
      'Comparem a foto de Marta com o que a perícia achou no porta-comprimidos.',
      'A foto das 8h12 mostra os comprimidos certos. O laudo mostra os errados. Algo mudou entre uma coisa e outra.',
      'O remédio estava certo às 8h12 e Augusto o tomaria às 16h. A troca aconteceu no meio desse intervalo, e o porta-comprimidos ficava no escritório.',
    ],
    sucesso:
      'Isso! Alguém entrou no escritório e trocou os comprimidos. Agora a pergunta é: quem poderia ter feito isso?',
  },
  {
    id: 'o2',
    fase: 2,
    titulo: 'Objetivo 2: quem teve oportunidade?',
    enunciado:
      'A troca aconteceu no escritório entre 8h12 e 16h. Eliminem quem tem álibi e descubram quem esteve perto do porta-comprimidos.',
    perguntas: [
      {
        id: 'q1',
        tipo: 'multipla',
        texto: 'Quem tem álibi confirmado durante a tarde? (marquem todos)',
        opcoes: ['Helena', 'Rogério', 'Marta', 'Tiago', 'Neide', 'Dr. Cláudio'],
        correta: [0, 1, 2, 3],
      },
      {
        id: 'q2',
        tipo: 'multipla',
        texto: 'Quem esteve dentro do escritório com o porta-comprimidos à mão? (marquem todos)',
        opcoes: ['Helena', 'Rogério', 'Marta', 'Tiago', 'Neide', 'Dr. Cláudio'],
        correta: [4, 5],
      },
    ],
    dicas: [
      'Comparem os depoimentos com recibos, fotos e registros. Quem tem uma prova de onde estava?',
      'Quatro pessoas têm provas de onde estavam durante a tarde. Sobraram duas que não conseguem provar nada.',
      'A Neide levou café ao escritório, mas estava sozinha com Augusto? Olhem o depoimento do Cláudio e o segundo depoimento da Neide e vejam o que não bate.',
    ],
    sucesso:
      'Restam duas pessoas que estiveram perto do remédio. Falta provar quem mentiu e por quê.',
  },
  {
    id: 'o3',
    fase: 3,
    titulo: 'Objetivo 3: a acusação final',
    enunciado:
      'Chegou a hora de apontar o culpado, explicar o motivo e dizer qual prova desmonta a mentira.',
    perguntas: [
      {
        id: 'q1',
        tipo: 'unica',
        texto: 'Quem trocou os comprimidos?',
        opcoes: [
          'Helena Ferraz',
          'Rogério Ferraz',
          'Marta Ferraz',
          'Tiago Ferraz Lima',
          'Neide Souza',
          'Dr. Cláudio Prado',
        ],
        correta: 5,
      },
      {
        id: 'q2',
        tipo: 'unica',
        texto: 'Qual era o motivo?',
        opcoes: [
          'Herança da família',
          'Impedir que Augusto descobrisse o desvio de dinheiro da empresa',
          'Vingança por ter sido humilhado em público',
          'Pagar dívidas de jogo',
        ],
        correta: 1,
      },
      {
        id: 'q3',
        tipo: 'unica',
        texto: 'Qual prova desmonta a mentira do culpado sobre o horário?',
        opcoes: [
          'A caneta de ouro debaixo da mesa',
          'O registro do portão eletrônico',
          'O extrato de chamadas de Helena',
          'O e-mail de Tiago para Augusto',
        ],
        correta: 1,
      },
    ],
    dicas: [
      'Quem disse que chegou tarde e não entrou no escritório? Confiram o registro do portão.',
      'Qual é a ligação entre o Instituto Vida Plena, o e-mail do Tiago e a agenda de Augusto para segunda-feira?',
      'A mentira é sobre horário. Só um documento tem o horário real de chegada, e não é a caneta. Ela prova que ele esteve lá, mas não prova que mentiu sobre quando chegou.',
    ],
    sucesso: 'Caso encerrado!',
  },
];

const epilogo = {
  titulo: 'Caso resolvido',
  texto: [
    'Dr. Cláudio Prado desviou quase R$ 1,8 milhão da Ferraz Distribuidora durante 18 meses, usando uma associação de fachada, o Instituto Vida Plena. Tiago, que cuida dos sistemas, percebeu os repasses e avisou Augusto no sábado. Augusto marcou uma reunião com o contador para segunda-feira e anotou na agenda que ia conversar com Cláudio. "Depois disso, acabou."',
    'Cláudio percebeu que tinha pouco tempo. No domingo, chegou às 14h52 sem avisar ninguém e esperou no jardim lateral até Neide levar a bandeja e sair. Então Augusto abriu a porta do jardim para ele (por isso a segunda xícara). Durante a conversa, Cláudio trocou os comprimidos do compartimento da tarde por outros de dose muito mais alta. Perto das 16h saiu pelo jardim, de paletó cinza, deu a volta pela casa e reapareceu na sala às 16h30, fingindo que tinha acabado de chegar para criar um álibi. Perdeu a caneta de ouro debaixo da mesa.',
    'Mas o portão eletrônico não mente: a entrada às 14h52 e a saída às 17h03 desmentem o depoimento dele. Helena, Rogério, Marta e Tiago tinham álibis. Neide levou o café, mas estava na cozinha o resto do tempo, e viu o paletó cinza pela janela.',
    'Cláudio foi preso na segunda-feira de manhã, antes mesmo da reunião com o contador.',
  ],
};

module.exports = { suspeitos, introducao, pistas, objetivos, epilogo, comodos, objetos, perguntas, reacoes, semReacao };
