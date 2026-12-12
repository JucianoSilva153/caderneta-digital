import { comConsulta, pedidoApi } from './clienteApi.ts';
import type { Gravidade, Ocorrencia, PapelAluno } from './tipos.ts';

export type FiltrosOcorrencias = {
  classId?: string;
  studentId?: string;
  fromDate?: string;
  toDate?: string;
};

export type DadosNovaOcorrencia = {
  description: string;
  local: string;
  severity: Gravidade;
  date?: string;
};

/** GET /api/incident */
export function listarOcorrencias(filtros: FiltrosOcorrencias = {}): Promise<Ocorrencia[]> {
  return pedidoApi<Ocorrencia[]>(
    comConsulta('/incident', {
      classId: filtros.classId,
      studentId: filtros.studentId,
      fromDate: filtros.fromDate,
      toDate: filtros.toDate,
    }),
  );
}

/** GET /api/incident/:id */
export function obterOcorrencia(id: string): Promise<Ocorrencia> {
  return pedidoApi<Ocorrencia>(`/incident/${encodeURIComponent(id)}`);
}

/** POST /api/incident */
export function criarOcorrencia(dados: DadosNovaOcorrencia): Promise<Ocorrencia> {
  return pedidoApi<Ocorrencia>('/incident', { method: 'POST', body: dados });
}

/** POST /api/incident/:id/students */
export function associarAluno(
  ocorrenciaId: string,
  studentId: string,
  role: PapelAluno = 'SUSPECT',
) {
  return pedidoApi(`/incident/${encodeURIComponent(ocorrenciaId)}/students`, {
    method: 'POST',
    body: { studentId, role },
  });
}
