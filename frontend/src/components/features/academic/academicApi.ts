/**
 * Cliente do Módulo 2 — estrutura escolar e alunos.
 * Contrato: /api/shifts, /api/courses, /api/grades, /api/classes e /api/students.
 */

import { pedido } from '../api/client.ts';

export type Turno = {
  id: string;
  name: string;
  _count?: { classes: number };
};

export type Curso = {
  id: string;
  name: string;
  grades?: Classe[];
};

/** Classe = 10.ª, 11.ª... dentro de um curso (rota /grades no backend). */
export type Classe = {
  id: string;
  name: string;
  courseId: string;
  course?: { id: string; name: string };
  _count?: { classes: number };
};

/** Turma = 10.ª I1 (rota /classes no backend). */
export type Turma = {
  id: string;
  name: string;
  academicYear: string;
  gradeId: string;
  shiftId: string;
  grade: { id: string; name: string; course: { id: string; name: string } };
  shift: { id: string; name: string };
  _count?: { students: number };
};

export type Aluno = {
  id: string;
  name: string;
  processNumber: string;
  birthYear: string;
  classId: string;
  class?: {
    id: string;
    name: string;
    academicYear: string;
    grade: { name: string; course: { name: string } };
    shift: { name: string };
  };
};

export type NovoTurno = { name: string };
export type NovoCurso = { name: string };
export type NovaClasse = { name: string; courseId: string };
export type NovaTurma = {
  name: string;
  academicYear: string;
  gradeId: string;
  shiftId: string;
};
export type NovoAluno = {
  name: string;
  processNumber: string;
  birthYear: string;
  classId: string;
};

export function listarTurnos(token: string): Promise<Turno[]> {
  return pedido<Turno[]>('/shifts', { token });
}

export function criarTurno(token: string, dados: NovoTurno): Promise<Turno> {
  return pedido<Turno>('/shifts', { method: 'POST', body: dados, token });
}

export function listarCursos(token: string): Promise<Curso[]> {
  return pedido<Curso[]>('/courses', { token });
}

export function criarCurso(token: string, dados: NovoCurso): Promise<Curso> {
  return pedido<Curso>('/courses', { method: 'POST', body: dados, token });
}

export function listarClasses(token: string): Promise<Classe[]> {
  return pedido<Classe[]>('/grades', { token });
}

export function criarClasse(token: string, dados: NovaClasse): Promise<Classe> {
  return pedido<Classe>('/grades', { method: 'POST', body: dados, token });
}

export function listarTurmas(token: string): Promise<Turma[]> {
  return pedido<Turma[]>('/classes', { token });
}

export function criarTurma(token: string, dados: NovaTurma): Promise<Turma> {
  return pedido<Turma>('/classes', { method: 'POST', body: dados, token });
}

export function apagarTurma(token: string, id: string): Promise<{ id: string }> {
  return pedido<{ id: string }>(`/classes/${id}`, { method: 'DELETE', token });
}

export function listarAlunos(
  token: string,
  filtros: { search?: string; classId?: string } = {},
): Promise<Aluno[]> {
  const parametros = new URLSearchParams();
  if (filtros.search?.trim()) parametros.set('search', filtros.search.trim());
  if (filtros.classId) parametros.set('classId', filtros.classId);
  const query = parametros.toString();

  return pedido<Aluno[]>(`/students${query ? `?${query}` : ''}`, { token });
}

export function criarAluno(token: string, dados: NovoAluno): Promise<Aluno> {
  return pedido<Aluno>('/students', { method: 'POST', body: dados, token });
}

export function apagarAluno(token: string, id: string): Promise<{ id: string }> {
  return pedido<{ id: string }>(`/students/${id}`, { method: 'DELETE', token });
}
