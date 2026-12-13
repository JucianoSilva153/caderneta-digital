import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { Curso, Grau, PaginaCatalogo, Turno } from './tipos.ts';

/** Limites máximos aceites pela API (validação do servidor). */
const LIMITE_CURSOS = 10;
const LIMITE_GRAUS = 15;
const LIMITE_TURNOS = 15;

/* Cursos — /api/course (apenas ADMIN). */

export function listarCursos(limit = LIMITE_CURSOS): Promise<PaginaCatalogo<Curso>> {
  return pedidoApi<PaginaCatalogo<Curso>>(comConsulta('/course', { limit }));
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

export function listarGraus(limit = LIMITE_GRAUS): Promise<PaginaCatalogo<Grau>> {
  return pedidoApi<PaginaCatalogo<Grau>>(comConsulta('/grade', { limit }));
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

export function listarTurnos(limit = LIMITE_TURNOS): Promise<PaginaCatalogo<Turno>> {
  return pedidoApi<PaginaCatalogo<Turno>>(comConsulta('/shift', { limit }));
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
