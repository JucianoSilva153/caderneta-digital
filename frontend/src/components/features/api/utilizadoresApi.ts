import { pedidoApi } from './clienteApi.ts';
import type { TipoUtilizador, Utilizador } from '../auth/authApi.ts';

export type DadosUtilizador = {
  name: string;
  email: string;
  password: string;
  userType: TipoUtilizador;
};

/** GET /api/users — ADMIN e COORDINATOR. */
export function listarUtilizadores(): Promise<Utilizador[]> {
  return pedidoApi<Utilizador[]>('/users');
}

/** POST /api/users — apenas ADMIN. */
export function criarUtilizador(dados: DadosUtilizador): Promise<Utilizador> {
  return pedidoApi<Utilizador>('/users', { method: 'POST', body: dados });
}

/** PATCH /api/users/:id — apenas ADMIN. Também desativa e reativa a conta. */
export function atualizarUtilizador(
  id: string,
  dados: Partial<DadosUtilizador & { active: boolean }>,
): Promise<Utilizador> {
  return pedidoApi<Utilizador>(`/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: dados,
  });
}
