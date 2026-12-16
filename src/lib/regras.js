// regras.js — o roteiro do golpe e as fontes, com data.
//
// Tudo o que o app afirma sobre o mundo real mora aqui, rotulado:
// fato de fonte nomeada (com data) nunca se mistura com orientação
// prática. O veredito (verificacao.js) só combina estes rótulos com
// as respostas da pessoa — nenhum número é inventado na tela.

export const REGRA_DE_OURO =
  'A Justiça e a Defensoria Pública não liberam dinheiro de processo com Pix de custas, taxa ou qualquer pagamento antecipado. Se pediram Pix para “liberar” o valor, pare: é o roteiro do golpe.';

export const FONTES = [
  {
    id: 'oab-sp',
    rotulo: 'OAB-SP — denúncias do golpe do falso advogado',
    fato: '4.388 denúncias registradas até o começo de 2026, segundo a OAB-SP.',
    data: 'começo de 2026',
  },
  {
    id: 'oab-pr',
    rotulo: 'OAB-PR — denúncias do mesmo golpe',
    fato: '2.677 denúncias até junho de 2026, segundo a OAB-PR.',
    data: 'junho de 2026',
  },
  {
    id: 'dpu-audiencia',
    rotulo: 'Defensoria Pública da União (DPU) — alerta da falsa audiência',
    fato: 'Em 11/12/2026 a DPU alertou para videochamadas falsas de “audiência” que pedem Pix, senha ou biometria. Audiência de verdade acontece só pelo canal oficial informado no processo.',
    data: '11/12/2026',
  },
  {
    id: 'regra-justica',
    rotulo: 'Regra prática dos tribunais e da DPU',
    fato: 'Nenhum valor de processo (trabalhista, previdenciário, precatório ou outro) é liberado mediante Pix de custas pago a advogado, defensor ou servidor por mensagem. Custas reais são pagas por guia oficial, nunca por chave Pix enviada no WhatsApp.',
    data: 'orientação permanente',
  },
];

export const CANAIS = [
  { id: 'whatsapp-novo', rotulo: 'WhatsApp de um número novo, que eu não conhecia' },
  { id: 'whatsapp-conhecido', rotulo: 'WhatsApp do número que eu já conhecia' },
  { id: 'ligacao', rotulo: 'Ligação de voz' },
  { id: 'videochamada', rotulo: 'Videochamada (disseram que era audiência ou reunião)' },
  { id: 'email', rotulo: 'E-mail' },
  { id: 'outro', rotulo: 'Outro canal (SMS, rede social, presencial…)' },
];

export const QUEM_DIZ = [
  { id: 'advogado', rotulo: 'Meu advogado / minha advogada' },
  { id: 'escritorio', rotulo: 'Alguém do escritório do meu advogado' },
  { id: 'defensor', rotulo: 'Defensor público (DPU ou Defensoria estadual)' },
  { id: 'juiz-servidor', rotulo: 'Juiz, servidor do tribunal ou “setor de liberação”' },
  { id: 'outro', rotulo: 'Outra pessoa / não sei' },
];

// Pedidos: os marcados golpe=true são a assinatura do golpe — nenhum
// profissional legítimo pede isso por mensagem para liberar valor.
export const PEDIDOS = [
  { id: 'pix-custas', rotulo: 'Pix para pagar “custas”, “taxa” ou “emolumentos”', golpe: true },
  { id: 'pix-liberar', rotulo: 'Pix para “liberar”, “desbloquear” ou “agilizar” o valor do processo', golpe: true },
  { id: 'senha', rotulo: 'Senha do banco, do Gov.br ou de qualquer conta', golpe: true },
  { id: 'biometria', rotulo: 'Biometria, selfie de reconhecimento facial ou “validação” por vídeo', golpe: true },
  { id: 'codigo-sms', rotulo: 'Código que chegou por SMS ou no aplicativo', golpe: true },
  { id: 'instalar-app', rotulo: 'Instalar aplicativo ou compartilhar a tela do celular', golpe: true },
  { id: 'dados-bancarios', rotulo: 'Dados bancários completos (agência, conta, cartão)', golpe: false },
  { id: 'link-cadastro', rotulo: 'Clicar em link para “cadastrar a conta” ou “confirmar dados”', golpe: false },
  { id: 'nada', rotulo: 'Nada ainda — só avisaram que o valor saiu / vai sair', golpe: false },
];

export const SINAIS = [
  {
    id: 'numero-diferente', peso: 25,
    rotulo: 'O número é diferente do que eu tinha salvo',
    explicacao: 'É o sinal mais comum: o golpista usa um número novo com a foto e o nome do advogado. Foto e nome qualquer um copia.',
  },
  {
    id: 'sigilo', peso: 20,
    rotulo: 'Pediu para não ligar no escritório / manter sigilo',
    explicacao: 'Quem é de verdade não tem medo de você confirmar. Pedir sigilo serve para você não descobrir a tempo.',
  },
  {
    id: 'urgencia', peso: 15,
    rotulo: 'Pressa: “tem que ser agora”, “hoje é o último dia”',
    explicacao: 'A pressa é a ferramenta do golpe: com calma, você conferiria. Valor de processo não some porque você demorou uma hora para confirmar.',
  },
  {
    id: 'valor-hoje', peso: 15,
    rotulo: 'Disse que o valor já está liberado e cai hoje',
    explicacao: 'Liberação de valor segue o andamento do processo e cai na conta indicada nos autos — não depende de um pagamento seu no mesmo dia.',
  },
  {
    id: 'ameaca-perder', peso: 15,
    rotulo: 'Ameaçou que vou perder o valor se não pagar',
    explicacao: 'Ameaça de perda imediata é pressão psicológica, não procedimento da Justiça.',
  },
  {
    id: 'sabia-processo', peso: 10,
    rotulo: 'Sabia número do processo, vara, juiz e valores corretos',
    explicacao: 'Isso não prova nada: dados de processo vazam e são vendidos, e muita informação é pública. O golpista chega sabendo tudo justamente para parecer de verdade.',
  },
  {
    id: 'voz-igual', peso: 10,
    rotulo: 'A voz era igual à do meu advogado (áudio ou ligação)',
    explicacao: 'Voz hoje é clonada com poucos segundos de áudio público. Voz igual não é prova de identidade.',
  },
  {
    id: 'foto-logo', peso: 5,
    rotulo: 'Tinha foto do advogado / logo do escritório',
    explicacao: 'Foto e logo são públicos nas redes sociais. Não provam quem está do outro lado.',
  },
  {
    id: 'horario-estranho', peso: 5,
    rotulo: 'Chegou em horário estranho (madrugada, domingo, feriado)',
    explicacao: 'Escritório e tribunal trabalham em horário comercial. Mensagem de madrugada sobre liberação de valor é sinal de alerta.',
  },
];

export const CONFERENCIAS = {
  ligouNumeroAntigo: [
    { id: 'confirmou', rotulo: 'Liguei no número antigo e confirmaram que foram eles' },
    { id: 'negou', rotulo: 'Liguei no número antigo e disseram que NÃO foram eles' },
    { id: 'sem-resposta', rotulo: 'Tentei o número antigo, mas ninguém atendeu' },
    { id: 'nao', rotulo: 'Ainda não liguei no número antigo' },
  ],
  oab: [
    { id: 'confere', rotulo: 'Conferi o número da OAB no cadastro oficial e confere' },
    { id: 'nao-confere', rotulo: 'O número da OAB não confere / não existe' },
    { id: 'nao-informou', rotulo: 'Não informaram número da OAB' },
    { id: 'nao-conferi', rotulo: 'Ainda não conferi a OAB' },
  ],
  audienciaOficial: [
    { id: 'sim', rotulo: 'A audiência está no canal oficial informado no processo' },
    { id: 'nao', rotulo: 'A “audiência” é só um link que mandaram na mensagem' },
    { id: 'nao-se-aplica', rotulo: 'Não houve audiência / não se aplica' },
  ],
};

export const ROTEIRO_GOLPE = [
  'Não pague nada e não passe senha, código nem biometria.',
  'Não responda mais nesse número e não clique em nenhum link da conversa.',
  'Ligue você mesmo para o número antigo do advogado ou do escritório — o que você já tinha salvo antes dessa mensagem — e conte o que aconteceu.',
  'Guarde as evidências: prints da conversa com o número visível, áudios, o valor e a chave Pix que pediram. Use a aba Evidências deste app para registrar tudo.',
  'Denuncie: registre boletim de ocorrência (pode ser online, na delegacia virtual do seu estado) e avise a OAB do seu estado sobre o uso do nome do advogado.',
  'Bloqueie o número depois de guardar os prints.',
];

export const ROTEIRO_JA_PAGOU = [
  'Ligue AGORA para o seu banco, pelo número oficial do cartão ou do aplicativo, e peça a contestação do Pix pelo MED (Mecanismo Especial de Devolução) — quanto antes, maior a chance de bloquear o dinheiro na conta de destino.',
  'Não pague nenhum “valor adicional” para recuperar o primeiro: isso é a segunda parte do golpe.',
  'Guarde comprovante, prints, número, chave Pix de destino e horários. Registre tudo na aba Evidências.',
  'Registre boletim de ocorrência e leve o registro do banco junto.',
  'Avise o advogado de verdade, pelo número antigo: o nome dele está sendo usado.',
];

export const ROTEIRO_JA_PASSOU_SENHA = [
  'Troque a senha imediatamente pelo aplicativo oficial do banco (nunca pelo link da conversa) e encerre as sessões abertas.',
  'Ligue para o banco pelo número oficial e peça o bloqueio preventivo e a revisão das movimentações.',
  'Se passou senha do Gov.br, troque também e ative a verificação em duas etapas.',
  'Registre boletim de ocorrência e guarde as evidências na aba Evidências.',
];

export const MENSAGEM_ESCRITORIO =
  'Olá, recebi uma mensagem de um número que diz ser vocês, falando que meu processo foi liberado e pedindo um pagamento. Antes de fazer qualquer coisa, quero confirmar por aqui: foram vocês que me chamaram? Podem me passar o andamento do meu processo por este número mesmo?';

export const AVISO_SIMULACAO =
  'Ferramenta educativa de conferência: ela organiza os sinais do roteiro conhecido do golpe e não substitui a confirmação com o seu advogado pelo número conhecido, com a Defensoria ou com o tribunal. Nenhum resultado aqui é garantia absoluta — na dúvida, não pague e confirme pelo canal antigo.';
