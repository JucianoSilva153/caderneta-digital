import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { PaginaTurmas, Turma } from './tipos.ts';

export type DadosTurma = {
  name: string;
  academicYear: string;
  gradeId: string;
  shiftId: string;
};

/** GET /api/class */
export function listarTurmas(page = 1, limit = 100): Promise<PaginaTurmas> {
  return pedidoApi<PaginaTurmas>(comConsulta('/class', { page, limit }));
}

/** POST /api/class — ADMIN e COORDINATOR. */
export function criarTurma(dados: DadosTurma): Promise<Turma> {
  return pedidoApi<Turma>('/class', { method: 'POST', body: dados });
}

/** PATCH /api/class/:id — ADMIN e COORDINATOR. */
export function atualizarTurma(
  id: string,
  dados: Partial<DadosTurma>,
): Promise<Turma> {
  return pedidoApi<Turma>(`/class/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: dados,
  });
}

/** DELETE /api/class/:id — ADMIN e COORDINATOR. */
export function apagarTurma(id: string): Promise<void> {
  return pedidoApi<void>(`/class/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
