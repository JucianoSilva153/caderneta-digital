import { pedidoApi } from './clienteApi.ts';
import type { Gravidade } from './tipos.ts';

export type TipoEntradaHistorico =
  | 'INCIDENT'
  | 'MEASURE'
  | 'CONTACT'
  | 'MEETING';

export type AuditoriaHistorico = {
  changedAt: string;
  previousState: string | null;
  newState: string;
  reason?: string;
  actor: { id: string; name: string };
};

export type EntradaHistorico = {
  id?: string;
  type: TipoEntradaHistorico;
  date: string;
  title: string;
  description: string;
  meta: string;
  severity?: Gravidade;
  state?: string;
  isOverdue?: boolean;
  audits?: AuditoriaHistorico[];
};

export type HistoricoAluno = {
  student: {
    id: string;
    name: string;
    processNumber: string;
    className: string;
  };
  timeline: EntradaHistorico[];
};

export type MetodoContacto = 'PHONE' | 'EMAIL' | 'IN_PERSON' | 'OTHER';

export const NOMES_CONTACTO: Record<MetodoContacto, string> = {
  PHONE: 'Telefone',
  EMAIL: 'E-mail',
  IN_PERSON: 'Presencial',
  OTHER: 'Outro',
};

/** GET /api/students/:id/history */
export function obterHistorico(alunoId: string): Promise<HistoricoAluno> {
  return pedidoApi<HistoricoAluno>(
    `/students/${encodeURIComponent(alunoId)}/history`,
  );
}

/** POST /api/student/:id/contacts */
export function registarContacto(
  alunoId: string,
  dados: {
    parentId: string;
    date: string;
    method: MetodoContacto;
    result: string;
  },
) {
  return pedidoApi(`/student/${encodeURIComponent(alunoId)}/contacts`, {
    method: 'POST',
    body: dados,
  });
}

/** POST /api/student/:id/meetings */
export function registarReuniao(
  alunoId: string,
  dados: { parentId: string; date: string; summary: string },
) {
  return pedidoApi(`/student/${encodeURIComponent(alunoId)}/meetings`, {
    method: 'POST',
    body: dados,
  });
}
