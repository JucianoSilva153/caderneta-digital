import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { EstadoMedida, Medida, PaginaMedidas } from './tipos.ts';

export type FiltrosMedidas = {
  page?: number;
  limit?: number;
  studentId?: string;
  incidentId?: string;
  state?: EstadoMedida;
};

export type DadosNovaMedida = {
  incidentId: string;
  studentId: string;
  description: string;
  observation?: string;
  dueDate?: string;
};

/** GET /api/measure */
export function listarMedidas(filtros: FiltrosMedidas = {}): Promise<PaginaMedidas> {
  return pedidoApi<PaginaMedidas>(
    comConsulta('/measure', {
      page: filtros.page ?? 1,
      limit: filtros.limit ?? 100,
      studentId: filtros.studentId,
      incidentId: filtros.incidentId,
      state: filtros.state,
    }),
  );
}

/** POST /api/measure */
export function criarMedida(dados: DadosNovaMedida): Promise<Medida> {
  return pedidoApi<Medida>('/measure', { method: 'POST', body: dados });
}

/** PATCH /api/measure/:id */
export function atualizarEstadoMedida(
  id: string,
  state: EstadoMedida,
  reason?: string,
): Promise<Medida> {
  return pedidoApi<Medida>(`/measure/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { state, reason },
  });
}
