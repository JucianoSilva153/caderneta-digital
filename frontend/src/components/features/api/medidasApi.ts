import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { EstadoMedida, Medida, PaginaMedidas } from './tipos.ts';

/**
 * O `GET /api/measure` não aceita filtros por aluno nem por ocorrência e limita
 * a resposta a 10 registos por página (validação do servidor). As páginas que
 * precisam do conjunto completo leem as páginas em sequência com
 * `carregarTodasAsMedidas` e filtram localmente.
 */
export const LIMITE_MEDIDAS = 10;
const MAXIMO_PAGINAS = 50;

/** GET /api/measure */
export function listarMedidas(
  page = 1,
  limit = LIMITE_MEDIDAS,
): Promise<PaginaMedidas> {
  return pedidoApi<PaginaMedidas>(comConsulta('/measure', { page, limit }));
}

/** GET /api/measure/:id */
export function obterMedida(id: string): Promise<Medida> {
  return pedidoApi<Medida>(`/measure/${encodeURIComponent(id)}`);
}

/** PATCH /api/measure/:id — só ADMIN e COORDINATOR. */
export function alterarEstadoMedida(
  id: string,
  state: EstadoMedida,
  reason?: string,
): Promise<Medida> {
  return pedidoApi<Medida>(`/measure/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: reason ? { state, reason } : { state },
  });
}

/** Lê todas as medidas paginando de 10 em 10 (limite aceite pela API). */
export async function carregarTodasAsMedidas(): Promise<Medida[]> {
  const primeira = await listarMedidas(1);
  const medidas = [...primeira.data];
  const totalPaginas = Math.min(
    Math.ceil(primeira.total / primeira.limit),
    MAXIMO_PAGINAS,
  );

  for (let pagina = 2; pagina <= totalPaginas; pagina += 1) {
    const seguinte = await listarMedidas(pagina);
    medidas.push(...seguinte.data);
  }

  return medidas;
}

/** Medidas de um aluno, a partir da lista paginada da API. */
export async function listarMedidasDoAluno(studentId: string): Promise<Medida[]> {
  const medidas = await carregarTodasAsMedidas();
  return medidas.filter((medida) => medida.incidentStudent.student.id === studentId);
}

/** Medidas de uma ocorrência, a partir da lista paginada da API. */
export async function listarMedidasDaOcorrencia(
  ocorrenciaId: string,
): Promise<Medida[]> {
  const medidas = await carregarTodasAsMedidas();
  return medidas.filter(
    (medida) => medida.incidentStudent.incident.id === ocorrenciaId,
  );
}
