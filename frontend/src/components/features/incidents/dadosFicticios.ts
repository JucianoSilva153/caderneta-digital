/**
 * Dados fictícios do Módulo 3 — ocorrências (RNF-05).
 *
 * O ecrã está escrito contra o contrato de `/api/incidents`, mas a API do M3
 * (issue #47) ainda não existe. Enquanto não existir, a página trabalha sobre
 * estes dados em memória: nada é enviado ao servidor e recarregar repõe o
 * estado inicial.
 *
 * Quando o backend do #47 estiver pronto, cada função usada pela página passa
 * a ser um `pedido()` HTTP com os mesmos tipos.
 */

export type Gravidade = 'LOW' | 'MEDIUM' | 'HIGH';
export type PapelAluno = 'SUSPECT' | 'VICTIM' | 'WITNESS';
export type LigacaoTestemunha = 'PARENT' | 'TEACHER' | 'STUDENT' | 'OTHER';

export type Turma = {
  id: string;
  name: string;
};

export type Aluno = {
  id: string;
  name: string;
  processNumber: string;
  classId: string;
};

export type AlunoNaOcorrencia = {
  student: Aluno;
  /** Turma do aluno no momento da ocorrência: não muda com transições. */
  classAtIncident: Turma;
  role: PapelAluno;
};

export type Testemunha = {
  id: string;
  name: string;
  bond: LigacaoTestemunha;
};

export type Ocorrencia = {
  id: string;
  description: string;
  local: string;
  severity: Gravidade;
  date: string;
  canceled: boolean;
  cancelReason?: string;
  canceladaPor?: string;
  incidentStudents: AlunoNaOcorrencia[];
  witnesses: Testemunha[];
};

export const NOMES_GRAVIDADE: Record<Gravidade, string> = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
};

export const NOMES_PAPEL: Record<PapelAluno, string> = {
  SUSPECT: 'Suspeito',
  VICTIM: 'Vítima',
  WITNESS: 'Testemunha',
};

export const NOMES_LIGACAO: Record<LigacaoTestemunha, string> = {
  PARENT: 'Encarregado de educação',
  TEACHER: 'Professor',
  STUDENT: 'Aluno',
  OTHER: 'Outro',
};

export const TURMAS: Turma[] = [
  { id: 'turma-i1', name: '10.º I1' },
  { id: 'turma-g1', name: '10.º G1' },
];

export const ALUNOS: Aluno[] = [
  { id: 'aluno-01', name: 'Ana Costa', processNumber: '2026/001', classId: 'turma-i1' },
  { id: 'aluno-02', name: 'Bruno Neto', processNumber: '2026/002', classId: 'turma-i1' },
  { id: 'aluno-03', name: 'Carla Domingos', processNumber: '2026/003', classId: 'turma-i1' },
  { id: 'aluno-04', name: 'Diogo Manuel', processNumber: '2026/004', classId: 'turma-g1' },
  { id: 'aluno-05', name: 'Eva Ramos', processNumber: '2026/005', classId: 'turma-g1' },
];

export function turmaDoAluno(aluno: Aluno): Turma {
  return TURMAS.find((turma) => turma.id === aluno.classId) ?? TURMAS[0];
}

export const OCORRENCIAS: Ocorrencia[] = [
  {
    id: 'oc-0001',
    description:
      'Discussão no intervalo, com empurrões junto ao portão. Separados pelo funcionário de serviço.',
    local: 'Pátio',
    severity: 'MEDIUM',
    date: '2026-12-09',
    canceled: false,
    incidentStudents: [
      { student: ALUNOS[0], classAtIncident: TURMAS[0], role: 'SUSPECT' },
      { student: ALUNOS[1], classAtIncident: TURMAS[0], role: 'VICTIM' },
    ],
    witnesses: [
      { id: 'test-0001', name: 'Professor Silva', bond: 'TEACHER' },
    ],
  },
  {
    id: 'oc-0002',
    description:
      'Telemóvel usado durante a aula, com recusa em guardá-lo quando solicitado.',
    local: 'Sala 3',
    severity: 'LOW',
    date: '2026-12-05',
    canceled: false,
    incidentStudents: [
      { student: ALUNOS[3], classAtIncident: TURMAS[1], role: 'SUSPECT' },
    ],
    witnesses: [],
  },
];
