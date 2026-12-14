/**
 * Tipos do contrato da API, alinhados com os DTOs do backend NestJS.
 */

export type Gravidade = 'LOW' | 'MEDIUM' | 'HIGH';
export type EstadoOcorrencia = 'PENDING' | 'RESOLVED' | 'REJECTED';
export type PapelAluno = 'SUSPECT' | 'VICTIM' | 'WITNESS';
export type LigacaoTestemunha = 'PARENT' | 'TEACHER' | 'STUDENT' | 'OTHER';

export type AlunoNaOcorrencia = {
  id: string;
  studentId: string;
  classId: string;
  role: PapelAluno;
  student: {
    id: string;
    name: string;
    processNumber: string;
  };
  /** Turma no momento da ocorrência; não muda se o aluno mudar de turma. */
  classAtIncident: {
    id: string;
    name: string;
  };
};

export type Testemunha = {
  id: string;
  name: string;
  bond: LigacaoTestemunha;
};

export type Ocorrencia = {
  id: string;
  description: string;
  date: string;
  local: string;
  severity: Gravidade;
  status: EstadoOcorrencia;
  canceled: boolean;
  canceledReason: string | null;
  canceledAt: string | null;
  registeredByUser: {
    id: string;
    name: string;
  };
  incidentStudents: AlunoNaOcorrencia[];
  witnesses: Testemunha[];
};

export type Aluno = {
  id: string;
  name: string;
  processNumber: string;
  birthDate: string;
  classId: string;
  parents?: Encarregado[];
};

export type Encarregado = {
  id: string;
  name: string;
  phone: string;
  relationship: string;
};

export type PaginaAlunos = {
  data: Aluno[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Turma = {
  id: string;
  name: string;
  academicYear: string;
  grade: {
    id: string;
    name: string;
  };
  shift: {
    id: string;
    name: string;
  };
  studentCount: number;
};

export type PaginaTurmas = {
  data: Turma[];
  total: number;
  page: number;
  limit: number;
};

export type EstadoMedida = 'PENDING' | 'FULFILLED' | 'UNFULFILLED';

export type AuditoriaMedida = {
  id: string;
  previousState: EstadoMedida | null;
  newState: EstadoMedida;
  reason: string | null;
  changedAt: string;
  actor: {
    id: string;
    name: string;
  };
};

export type Medida = {
  id: string;
  description: string;
  observation: string | null;
  state: EstadoMedida;
  date: string;
  dueDate: string | null;
  dateOfFulfillment: string | null;
  isOverdue: boolean;
  user: {
    id: string;
    name: string;
  };
  incidentStudent: {
    student: {
      id: string;
      name: string;
      processNumber: string;
    };
    incident: {
      id: string;
      description: string;
      date: string;
      local: string;
    };
    classAtIncident: {
      id: string;
      name: string;
    };
  };
  measureAudits: AuditoriaMedida[];
};

export type PaginaMedidas = {
  data: Medida[];
  total: number;
  page: number;
  limit: number;
};

export type Curso = {
  id: string;
  name: string;
};

export type Grau = {
  id: string;
  name: string;
  course: {
    id: string;
    name: string;
  };
};

export type Turno = {
  id: string;
  name: string;
};

export type PaginaCatalogo<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
};

export type DadosNovoAluno = {
  name: string;
  processNumber: string;
  birthDate: string;
  classId: string;
  parents?: {
    name: string;
    phone: string;
    relationship: string;
    email?: string;
  }[];
};

export const NOMES_GRAVIDADE: Record<Gravidade, string> = {
  LOW: 'Leve',
  MEDIUM: 'Média',
  HIGH: 'Grave',
};

export const NOMES_ESTADO: Record<EstadoOcorrencia, string> = {
  PENDING: 'Registada',
  RESOLVED: 'Concluída',
  REJECTED: 'Cancelada',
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

export const NOMES_ESTADO_MEDIDA: Record<EstadoMedida, string> = {
  PENDING: 'Por cumprir',
  FULFILLED: 'Cumprida',
  UNFULFILLED: 'Não cumprida',
};

/** Nome antigo mantido para os ecrãs do M4. */
export const NOMES_MEDIDA = NOMES_ESTADO_MEDIDA;

/** Iniciais para avatares (ex.: "Ana Costa" → "AC"). */
export function iniciais(nome: string): string {
  return nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('');
}
