/**
 * Cliente do Módulo 3 — ocorrências.
 * Contrato: /api/incidents.
 */

import { pedido } from '../api/client.ts';

export type Gravidade = 'LOW' | 'MEDIUM' | 'HIGH';
export type PapelAluno = 'SUSPECT' | 'VICTIM' | 'WITNESS';
export type LigacaoTestemunha = 'PARENT' | 'TEACHER' | 'STUDENT' | 'OTHER';

export type AlunoNaOcorrencia = {
  student: { id: string; name: string; processNumber: string };
  classAtIncident: { id: string; name: string };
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
  status: 'PENDING' | 'RESOLVED' | 'REJECTED';
  date: string;
  canceled: boolean;
  incidentStudents: AlunoNaOcorrencia[];
  witnesses: Testemunha[];
  registeredByUser?: { id: string; name: string };
};

export type FiltrosOcorrencia = {
  classId?: string;
  studentId?: string;
  from?: string;
  to?: string;
  severity?: Gravidade;
};

export type AlunoAEscolher = { studentId: string; role: PapelAluno };
export type TestemunhaAAdicionar = { name: string; bond: LigacaoTestemunha };

export type NovaOcorrencia = {
  description: string;
  local: string;
  severity: Gravidade;
  date?: string;
  students: AlunoAEscolher[];
  witnesses?: TestemunhaAAdicionar[];
};

export const NOMES_GRAVIDADE: Record<Gravidade, string> = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
};

export const NOMES_PAPEL: Record<PapelAluno, string> = {
  SUSPECT: 'Envolvido',
  VICTIM: 'Vítima',
  WITNESS: 'Testemunha (aluno)',
};

export const NOMES_LIGACAO: Record<LigacaoTestemunha, string> = {
  PARENT: 'Encarregado',
  TEACHER: 'Professor',
  STUDENT: 'Aluno',
  OTHER: 'Outro',
};

export function listarOcorrencias(
  token: string,
  filtros: FiltrosOcorrencia = {},
): Promise<Ocorrencia[]> {
  const parametros = new URLSearchParams();
  if (filtros.classId) parametros.set('classId', filtros.classId);
  if (filtros.studentId) parametros.set('studentId', filtros.studentId);
  if (filtros.from) parametros.set('from', filtros.from);
  if (filtros.to) parametros.set('to', filtros.to);
  if (filtros.severity) parametros.set('severity', filtros.severity);
  const query = parametros.toString();

  return pedido<Ocorrencia[]>(`/incidents${query ? `?${query}` : ''}`, { token });
}

export function criarOcorrencia(
  token: string,
  dados: NovaOcorrencia,
): Promise<Ocorrencia> {
  return pedido<Ocorrencia>('/incidents', {
    method: 'POST',
    body: dados,
    token,
  });
}

export function anularOcorrencia(
  token: string,
  id: string,
  reason: string,
): Promise<Ocorrencia> {
  return pedido<Ocorrencia>(`/incidents/${id}/cancel`, {
    method: 'PATCH',
    body: { reason },
    token,
  });
}
