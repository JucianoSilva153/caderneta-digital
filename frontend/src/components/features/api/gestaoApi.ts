import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { Curso, Grau, PaginaCatalogo, Turno } from './tipos.ts';

/** Limites máximos aceites pela API (validação do servidor). */
const LIMITE_CURSOS = 10;
const LIMITE_GRAUS = 15;
const LIMITE_TURNOS = 15;

/** Junta todas as páginas do catálogo, para nenhum registo ficar fora dos formulários. */
async function listarTudo<T>(rota: string, limit: number): Promise<PaginaCatalogo<T>> {
  const primeira = await pedidoApi<PaginaCatalogo<T>>(comConsulta(rota, { page: 1, limit }));
  const paginas = Math.ceil(primeira.total / limit);
  const restantes = await Promise.all(
    Array.from({ length: Math.max(0, paginas - 1) }, (_, indice) =>
      pedidoApi<PaginaCatalogo<T>>(comConsulta(rota, { page: indice + 2, limit })),
    ),
  );

  return { ...primeira, data: [primeira, ...restantes].flatMap((pagina) => pagina.data) };
}

/* Cursos — /api/course (apenas ADMIN). */

export function listarCursos(): Promise<PaginaCatalogo<Curso>> {
  return listarTudo<Curso>('/course', LIMITE_CURSOS);
}

export function criarCurso(name: string): Promise<Curso> {
  return pedidoApi<Curso>('/course', { method: 'POST', body: { name } });
}

export function atualizarCurso(id: string, name: string): Promise<Curso> {
  return pedidoApi<Curso>(`/course/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { name },
  });
}

export function apagarCurso(id: string): Promise<void> {
  return pedidoApi<void>(`/course/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/* Classes/graus — /api/grade (ADMIN e COORDINATOR). */

export function listarGraus(): Promise<PaginaCatalogo<Grau>> {
  return listarTudo<Grau>('/grade', LIMITE_GRAUS);
}

export function criarGrau(name: string, courseId: string): Promise<Grau> {
  return pedidoApi<Grau>('/grade', { method: 'POST', body: { name, courseId } });
}

export function atualizarGrau(
  id: string,
  dados: { name?: string; courseId?: string },
): Promise<Grau> {
  return pedidoApi<Grau>(`/grade/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: dados,
  });
}

export function apagarGrau(id: string): Promise<void> {
  return pedidoApi<void>(`/grade/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/* Turnos — /api/shift (leitura para ADMIN e COORDINATOR; escrita apenas ADMIN). */

export function listarTurnos(): Promise<PaginaCatalogo<Turno>> {
  return listarTudo<Turno>('/shift', LIMITE_TURNOS);
}

export function criarTurno(name: string): Promise<Turno> {
  return pedidoApi<Turno>('/shift', { method: 'POST', body: { name } });
}

export function atualizarTurno(id: string, name: string): Promise<Turno> {
  return pedidoApi<Turno>(`/shift/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { name },
  });
}

export function apagarTurno(id: string): Promise<void> {
  return pedidoApi<void>(`/shift/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
