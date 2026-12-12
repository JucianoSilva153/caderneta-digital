import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { Aluno, PaginaAlunos } from './tipos.ts';

export type FiltrosAlunos = {
  page?: number;
  limit?: number;
  classId?: string;
  name?: string;
  processNumber?: string;
};

/** GET /api/student */
export function listarAlunos({
  page = 1,
  limit = 100,
  classId,
}: FiltrosAlunos = {}): Promise<PaginaAlunos> {
  return pedidoApi<PaginaAlunos>(
    comConsulta('/student', { page, limit, classId }),
  );
}

/** GET /api/student/search — exige pelo menos um critério. */
export function pesquisarAlunos({
  page = 1,
  limit = 100,
  classId,
  name,
  processNumber,
}: FiltrosAlunos = {}): Promise<PaginaAlunos> {
  return pedidoApi<PaginaAlunos>(
    comConsulta('/student/search', { page, limit, classId, name, processNumber }),
  );
}

/** GET /api/student/:id */
export function obterAluno(id: string): Promise<Aluno> {
  return pedidoApi<Aluno>(`/student/${encodeURIComponent(id)}`);
}
