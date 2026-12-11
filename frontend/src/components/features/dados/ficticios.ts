/**
 * Dados fictícios dos ecrãs autenticados.
 * Fonte: docs/prototipo/stitch (ecrãs revistos) e CadernetaDigital.jsx.
 * Nenhum destes valores deve ser lido como dado real; a ligação à API
 * será feita nas próximas sprints.
 */

export type EstadoOcorrencia = 'Registada' | 'Em acompanhamento' | 'Concluída';
export type Gravidade = 'Leve' | 'Média' | 'Grave';
export type EstadoAluno = 'Regular' | 'Em acompanhamento' | 'Advertência' | 'Medida em atraso';

export type Ocorrencia = {
  id: number;
  titulo: string;
  turma: string;
  data: string;
  hora: string;
  estado: EstadoOcorrencia;
  gravidade: Gravidade;
  icone: 'forum' | 'relogio' | 'telemovel' | 'material' | 'saida';
  tom: 'destaque' | 'neutro' | 'info';
  avatares: string[];
  alunoId: number;
  local: string;
  descricao: string;
  regulamento: string;
  relatadoPor: string;
  testemunhas: { nome: string; papel: string }[];
};

export type Aluno = {
  id: number;
  nome: string;
  proc: string;
  turma: string;
  curso: string;
  enc: string;
  tel: string;
  email: string;
  estado: EstadoAluno;
  ultima: string | null;
};

export type Turma = {
  id: string;
  codigo: string;
  nome: string;
  ano: '10' | '11' | '12';
  area: string;
  alunos: number;
  sala: string;
  dt: string;
  tel: string;
  delegado: string;
  alerta: string | null;
  ocorr: number;
};

export type ItemHistorico = {
  cat: 'ocorrencias' | 'contactos' | 'reunioes';
  data: string;
  hora: string;
  titulo: string;
  ref: string;
  texto: string;
  estado: string;
  icone: 'saida' | 'telefone' | 'relogio' | 'alunos';
  tom: 'destaque' | 'info' | 'neutro';
  meta: string;
};

export type TipoOcorrencia = {
  nome: string;
  casos: number;
  pct: number;
  tom: 'primaria' | 'secundaria' | 'terciaria' | 'neutra';
  nota: string;
};

export const OCORRENCIAS: Ocorrencia[] = [
  {
    id: 146,
    titulo: 'Discussão acesa entre alunos durante o intervalo',
    turma: '12.º A',
    data: '25/11/2026',
    hora: '15:40',
    estado: 'Em acompanhamento',
    gravidade: 'Média',
    icone: 'forum',
    tom: 'destaque',
    avatares: ['JC', 'BM'],
    alunoId: 3,
    local: 'Pátio Interior (Bloco C)',
    descricao:
      'Dois alunos envolveram-se numa discussão acesa durante o intervalo, com troca de palavras alteradas e empurrões ligeiros. A situação foi contida pelo vigilante de turno e os envolvidos foram encaminhados para a coordenação, tendo o auto sido lavrado após estabilização do ambiente escolar.',
    regulamento: 'Art. 22.º, n.º 1',
    relatadoPor: 'Prof. Arnaldo Benguela',
    testemunhas: [
      { nome: 'Prof. Arnaldo Benguela', papel: 'Docente de serviço' },
      { nome: 'D. Esperança Vanda', papel: 'Auxiliar de Ação Educativa' },
    ],
  },
  {
    id: 145,
    titulo: 'Atraso reiterado no início do bloco de aulas',
    turma: '10.º B',
    data: '25/11/2026',
    hora: '14:15',
    estado: 'Concluída',
    gravidade: 'Leve',
    icone: 'relogio',
    tom: 'neutro',
    avatares: ['TL'],
    alunoId: 4,
    local: 'Sala 206 (Bloco A)',
    descricao:
      'O aluno acumulou atrasos superiores a quinze minutos no início do primeiro bloco de aulas ao longo da semana, sem justificação apresentada no prazo regulamentar de 48 horas. O diretor de turma registou a reincidência e notificou o encarregado de educação.',
    regulamento: 'Art. 12.º, alínea a)',
    relatadoPor: 'Prof. Joaquim Baptista',
    testemunhas: [
      { nome: 'Prof. Joaquim Baptista', papel: 'Diretor de turma' },
      { nome: 'D. Teresa Kiala', papel: 'Encarregada de educação' },
    ],
  },
  {
    id: 144,
    titulo: 'Uso indevido de telemóvel na sala de estudo',
    turma: '11.º C',
    data: '25/11/2026',
    hora: '11:20',
    estado: 'Registada',
    gravidade: 'Média',
    icone: 'telemovel',
    tom: 'info',
    avatares: ['SL'],
    alunoId: 5,
    local: 'Sala de Estudo B (Piso 1)',
    descricao:
      'O aluno foi advertido reiteradamente pelo docente assistente na sala de estudo devido à reprodução de conteúdos áudio sem auscultadores e recusa inicial de guardar o equipamento durante o período de estudo individual obrigatório. Após segunda advertência verbal, entregou o dispositivo sem incidentes adicionais, tendo sido lavrado o auto de ocorrência.',
    regulamento: 'Art. 34.º, n.º 2, al. b)',
    relatadoPor: 'Prof. Sebastião Lima',
    testemunhas: [
      { nome: 'Prof. Sebastião Lima', papel: 'Docente Vigilante' },
      { nome: 'D. Esperança Vanda', papel: 'Auxiliar de Ação Educativa' },
    ],
  },
  {
    id: 143,
    titulo: 'Dano ligeiro em material informático do laboratório',
    turma: '12.º B',
    data: '24/11/2026',
    hora: '16:05',
    estado: 'Em acompanhamento',
    gravidade: 'Leve',
    icone: 'material',
    tom: 'neutro',
    avatares: ['MR'],
    alunoId: 6,
    local: 'Laboratório de Informática 2',
    descricao:
      'Durante a aula prática, o aluno deixou cair um monitor de secretária ao tentar reposicionar o equipamento, provocando um dano ligeiro na estrutura exterior sem afetar o funcionamento. O equipamento foi substituído e o sucedido registado para efeitos de responsabilização pelo material escolar.',
    regulamento: 'Art. 26.º, n.º 3',
    relatadoPor: 'Prof. Eduardo Silva',
    testemunhas: [
      { nome: 'Prof. Eduardo Silva', papel: 'Docente de Informática' },
      { nome: 'D. Helena dos Santos', papel: 'Encarregada de educação' },
    ],
  },
  {
    id: 142,
    titulo: 'Tentativa de saída do recinto escolar sem autorização',
    turma: '10.º A',
    data: '24/11/2026',
    hora: '10:10',
    estado: 'Concluída',
    gravidade: 'Grave',
    icone: 'saida',
    tom: 'destaque',
    avatares: ['AC'],
    alunoId: 1,
    local: 'Portaria secundária (Portão B)',
    descricao:
      'Aluna intercetada na portaria secundária durante a transição de tempo letivo quando tentava abandonar o recinto sem autorização. Foi advertida verbalmente e reconduzida à sala, tendo o encarregado de educação sido informado formalmente no mesmo dia.',
    regulamento: 'Art. 19.º, n.º 2',
    relatadoPor: 'Coord. Mayele da Cruz',
    testemunhas: [
      { nome: 'Coord. Mayele da Cruz', papel: 'Coordenação de turno' },
      { nome: 'D. Rosa Pena', papel: 'Auxiliar de portaria' },
    ],
  },
];

export const ALUNOS: Aluno[] = [
  {
    id: 1,
    nome: 'Ana Rita da Costa',
    proc: '2026-0142',
    turma: '10.º A',
    curso: 'Ciências Físicas e Biológicas',
    enc: 'Maria Costa',
    tel: '+244 923 000 142',
    email: 'm.costa.exemplo@isptec.co.ao',
    estado: 'Em acompanhamento',
    ultima: '30/11/2026 · #147',
  },
  {
    id: 2,
    nome: 'António Pena',
    proc: '2025-0814',
    turma: '11.º B',
    curso: 'Ciências Económicas e Jurídicas',
    enc: 'Rosa Pena',
    tel: '+244 912 345 678',
    email: 'r.pena.exemplo@isptec.co.ao',
    estado: 'Regular',
    ultima: null,
  },
  {
    id: 3,
    nome: 'Carlos Manuel Eduardo',
    proc: '2024-0329',
    turma: '12.º A',
    curso: 'Ciências Físicas e Biológicas',
    enc: 'Eduardo Manuel',
    tel: '+244 931 889 001',
    email: 'e.manuel.exemplo@isptec.co.ao',
    estado: 'Regular',
    ultima: '12/09/2026 · Arquivada',
  },
  {
    id: 4,
    nome: 'Daniel Kiala',
    proc: '2026-0511',
    turma: '10.º B',
    curso: 'Ciências Económicas e Jurídicas',
    enc: 'Teresa Kiala',
    tel: '+244 924 771 202',
    email: 't.kiala.exemplo@isptec.co.ao',
    estado: 'Advertência',
    ultima: '24/11/2026 · #143',
  },
  {
    id: 5,
    nome: 'Sofia Lopes',
    proc: '2025-0891',
    turma: '11.º C',
    curso: 'Ciências Sociais',
    enc: 'Manuel Lopes',
    tel: '+244 923 881 204',
    email: 'm.lopes.familiar@isptec.ao',
    estado: 'Medida em atraso',
    ultima: '25/11/2026 · #144',
  },
  {
    id: 6,
    nome: 'Yuri dos Santos',
    proc: '2024-0105',
    turma: '12.º B',
    curso: 'Ciências Sociais',
    enc: 'Helena dos Santos',
    tel: '+244 945 112 334',
    email: 'h.santos.exemplo@isptec.co.ao',
    estado: 'Regular',
    ultima: null,
  },
];

export const TURMAS: Turma[] = [
  {
    id: '10A',
    codigo: '10A',
    nome: '10.º A',
    ano: '10',
    area: 'Ciências Físicas e Biológicas',
    alunos: 26,
    sala: 'Sala 204 (Bloco A)',
    dt: 'Prof. Joaquim Baptista',
    tel: '+244 923 110 402',
    delegado: 'Pedro Afonso',
    alerta: '2 ocorrências ativas',
    ocorr: 7,
  },
  {
    id: '10B',
    codigo: '10B',
    nome: '10.º B',
    ano: '10',
    area: 'Ciências Económicas e Jurídicas',
    alunos: 24,
    sala: 'Sala 206 (Bloco A)',
    dt: 'Prof.ª Helena dos Santos',
    tel: '+244 924 331 890',
    delegado: 'Daniel Kiala',
    alerta: '1 advertência recente',
    ocorr: 5,
  },
  {
    id: '11B',
    codigo: '11B',
    nome: '11.º B',
    ano: '11',
    area: 'Ciências Económicas e Jurídicas',
    alunos: 25,
    sala: 'Sala 102 (Bloco B)',
    dt: 'Prof. Manuel Sebastião',
    tel: '+244 912 345 670',
    delegado: 'António Pena',
    alerta: null,
    ocorr: 2,
  },
  {
    id: '11C',
    codigo: '11C',
    nome: '11.º C',
    ano: '11',
    area: 'Ciências Sociais',
    alunos: 23,
    sala: 'Sala 105 (Bloco B)',
    dt: 'Prof.ª Rosa Mateus',
    tel: '+244 925 889 120',
    delegado: 'Marta Simão',
    alerta: '1 medida disciplinar',
    ocorr: 6,
  },
  {
    id: '12A',
    codigo: '12A',
    nome: '12.º A',
    ano: '12',
    area: 'Ciências Físicas e Biológicas',
    alunos: 25,
    sala: 'Sala 301 (Bloco C)',
    dt: 'Prof. Eduardo Silva',
    tel: '+244 931 002 991',
    delegado: 'Carlos M. Eduardo',
    alerta: null,
    ocorr: 4,
  },
  {
    id: '12B',
    codigo: '12B',
    nome: '12.º B',
    ano: '12',
    area: 'Ciências Sociais e Humanidades',
    alunos: 25,
    sala: 'Sala 304 (Bloco C)',
    dt: 'Prof. Arnaldo Benguela',
    tel: '+244 922 400 118',
    delegado: 'Kieza Nzinga',
    alerta: null,
    ocorr: 4,
  },
];

export const HISTORICO_ALUNO: ItemHistorico[] = [
  {
    cat: 'ocorrencias',
    data: '24/11',
    hora: '10:45',
    titulo: 'Tentativa de saída do recinto escolar sem autorização',
    ref: '#142',
    texto:
      'Intercetada na portaria secundária durante a transição de tempo letivo. Advertência verbal e comunicação formal ao encarregado.',
    estado: 'Concluída',
    icone: 'saida',
    tom: 'destaque',
    meta: 'Coord. Mayele da Cruz · Portão B',
  },
  {
    cat: 'contactos',
    data: '18/11',
    hora: '14:20',
    titulo: 'Contacto com encarregada de educação',
    ref: '(4 min)',
    texto:
      'Chamada telefónica estabelecida com Maria Costa. Notificação de ocorrência comportamental e reforço de horários de entrada.',
    estado: 'Realizado',
    icone: 'telefone',
    tom: 'info',
    meta: '+244 923 000 142 · Encarregada informada',
  },
  {
    cat: 'ocorrencias',
    data: '04/11',
    hora: '08:15',
    titulo: 'Atraso injustificado no 1.º tempo de aula',
    ref: '#118',
    texto:
      'Entrada na sala de aula às 08h15 na disciplina de Matemática. Justificação não apresentada no prazo regulamentar de 48 horas.',
    estado: 'Concluída',
    icone: 'relogio',
    tom: 'neutro',
    meta: 'Sala 204 · Prof. J. Baptista',
  },
  {
    cat: 'reunioes',
    data: '15/10',
    hora: '11:00',
    titulo: 'Reunião presencial com encarregada e direção',
    ref: 'ACTA-08',
    texto:
      'Comparecimento da mãe Maria Costa. Alinhamento disciplinar do início de trimestre e definição de plano de acompanhamento de assiduidade.',
    estado: 'Realizada',
    icone: 'alunos',
    tom: 'neutro',
    meta: 'Gabinete de Coordenação · Diretor de Turma e Coord. de Turno',
  },
];

export const MEDIDAS_ALUNO = [
  {
    titulo: 'Advertência registada',
    estado: 'Concluída',
    tom: 'sucesso' as const,
    detalhe: 'Referente a ocorrência #142 · Registo oficial',
  },
  {
    titulo: 'Acompanhamento de assiduidade',
    estado: 'Em curso',
    tom: 'info' as const,
    detalhe: 'Turno da manhã · Válido até fim do 1.º Trimestre',
  },
];

export const TIPOS_OCORRENCIA: TipoOcorrencia[] = [
  {
    nome: 'Uso indevido de telemóvel / aparelhos eletrónicos',
    casos: 12,
    pct: 42.8,
    tom: 'primaria',
    nota: 'Artigo 18.º, alínea b) · Ocorrências ligeiras e moderadas com retenção temporária',
  },
  {
    nome: 'Atrasos reiterados / Saídas antecipadas não autorizadas',
    casos: 8,
    pct: 28.6,
    tom: 'secundaria',
    nota: 'Artigo 12.º · Incidência pontual nos primeiros tempos letivos (07:30–08:15)',
  },
  {
    nome: 'Perturbação da aula / Desrespeito a instruções docentes',
    casos: 5,
    pct: 17.9,
    tom: 'terciaria',
    nota: 'Artigo 22.º · Encaminhamento obrigatório ao Coordenador de Turno',
  },
  {
    nome: 'Não comparência a apoio pedagógico / estudo obrigatório',
    casos: 3,
    pct: 10.7,
    tom: 'neutra',
    nota: 'Artigo 15.º · Convocatória direta de encarregado de educação associada',
  },
];

export const RELATORIOS_OFICIAIS = [
  {
    titulo: 'Boletim disciplinar semanal',
    meta: 'Semana 48 · Gerado hoje às 08:00',
    icone: 'calendario' as const,
    tom: 'primaria' as const,
  },
  {
    titulo: 'Medidas pedagógicas em atraso',
    meta: '2 casos pendentes de cumprimento',
    icone: 'relogio' as const,
    tom: 'erro' as const,
  },
  {
    titulo: 'Mapa para conselho de disciplina',
    meta: 'Consolidado trimestral para homologação',
    icone: 'grafico' as const,
    tom: 'info' as const,
  },
];

export const EFICACIA_MEDIDAS = [
  {
    titulo: 'Advertências verbais registadas',
    selo: '100% CUMPRIDAS',
    tom: 'sucesso' as const,
    pct: 100,
    detalhe: '14 medidas aplicadas no trimestre',
    contagem: '14 / 14',
  },
  {
    titulo: 'Tarefas comunitárias (Biblioteca / Apoio)',
    selo: '75% CONCLUÍDAS',
    tom: 'info' as const,
    pct: 75,
    detalhe: '8 aplicadas (6 concluídas, 2 em decurso)',
    contagem: '6 / 8',
  },
  {
    titulo: 'Audiências com encarregados de educação',
    selo: '83,3% REALIZADAS',
    tom: 'erro' as const,
    pct: 83.3,
    detalhe: '6 convocadas (5 realizadas, 1 pendente)',
    contagem: '5 / 6',
  },
];
