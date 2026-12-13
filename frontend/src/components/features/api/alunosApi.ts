import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { Aluno, DadosNovoAluno, PaginaAlunos } from './tipos.ts';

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
  return pedidoApi<PaginaAlunos>(comConsulta('/student', { page, limit, classId }));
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

/** POST /api/student — cria o aluno e os encarregados de educação. */
export function criarAluno(dados: DadosNovoAluno): Promise<Aluno> {
  return pedidoApi<Aluno>('/student', { method: 'POST', body: dados });
}

/**
 * PATCH /api/student/:id — só aceita os campos de identificação e turma;
 * os encarregados são geridos no registo de criação.
 */
export function atualizarAluno(
  id: string,
  dados: Partial<Pick<DadosNovoAluno, 'name' | 'processNumber' | 'birthDate' | 'classId'>>,
): Promise<Aluno> {
  return pedidoApi<Aluno>(`/student/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: dados,
  });
}
