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

/** Limite máximo aceite pelo `GET /api/measure`. */
export const LIMITE_MEDIDAS = 100;
const MAXIMO_PAGINAS = 50;

/** GET /api/measure — aceita filtros por aluno, ocorrência e estado. */
export function listarMedidas(
  filtros: FiltrosMedidas = {},
): Promise<PaginaMedidas> {
  return pedidoApi<PaginaMedidas>(
    comConsulta('/measure', {
      page: filtros.page ?? 1,
      limit: filtros.limit ?? LIMITE_MEDIDAS,
      studentId: filtros.studentId,
      incidentId: filtros.incidentId,
      state: filtros.state,
    }),
  );
}

/** GET /api/measure/:id */
export function obterMedida(id: string): Promise<Medida> {
  return pedidoApi<Medida>(`/measure/${encodeURIComponent(id)}`);
}

/** POST /api/measure — só ADMIN e COORDINATOR. */
export function criarMedida(dados: DadosNovaMedida): Promise<Medida> {
  return pedidoApi<Medida>('/measure', { method: 'POST', body: dados });
}

/** PATCH /api/measure/:id — só ADMIN e COORDINATOR. */
export function atualizarEstadoMedida(
  id: string,
  state: EstadoMedida,
  reason?: string,
): Promise<Medida> {
  return pedidoApi<Medida>(`/measure/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: reason ? { state, reason } : { state },
  });
}

/** Nome usado pelos ecrãs do Mayele. */
export const alterarEstadoMedida = atualizarEstadoMedida;

/** Lê todas as medidas paginando de 100 em 100. */
export async function carregarTodasAsMedidas(): Promise<Medida[]> {
  const primeira = await listarMedidas({ page: 1, limit: LIMITE_MEDIDAS });
  const medidas = [...primeira.data];
  const totalPaginas = Math.min(
    Math.ceil(primeira.total / primeira.limit),
    MAXIMO_PAGINAS,
  );

  for (let pagina = 2; pagina <= totalPaginas; pagina += 1) {
    const seguinte = await listarMedidas({
      page: pagina,
      limit: LIMITE_MEDIDAS,
    });
    medidas.push(...seguinte.data);
  }

  return medidas;
}

/** Medidas de um aluno (filtro no servidor). */
export async function listarMedidasDoAluno(
  studentId: string,
): Promise<Medida[]> {
  const resposta = await listarMedidas({ studentId, limit: LIMITE_MEDIDAS });
  return resposta.data;
}

/** Medidas de uma ocorrência (filtro no servidor). */
export async function listarMedidasDaOcorrencia(
  ocorrenciaId: string,
): Promise<Medida[]> {
  const resposta = await listarMedidas({
    incidentId: ocorrenciaId,
    limit: LIMITE_MEDIDAS,
  });
  return resposta.data;
}
