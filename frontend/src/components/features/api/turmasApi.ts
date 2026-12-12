import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { PaginaTurmas } from './tipos.ts';

/** GET /api/class */
export function listarTurmas(page = 1, limit = 100): Promise<PaginaTurmas> {
  return pedidoApi<PaginaTurmas>(comConsulta('/class', { page, limit }));
}
