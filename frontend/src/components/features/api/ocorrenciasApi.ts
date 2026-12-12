import { comConsulta, pedidoApi } from './clienteApi.ts';
import type {
  Gravidade,
  LigacaoTestemunha,
  Ocorrencia,
  PapelAluno,
} from './tipos.ts';

export type FiltrosOcorrencias = {
  classId?: string;
  studentId?: string;
  fromDate?: string;
  toDate?: string;
};

export type AlunoEnvolvido = {
  studentId: string;
  role: PapelAluno;
};

export type TestemunhaNova = {
  name: string;
  bond: LigacaoTestemunha;
};

export type DadosNovaOcorrencia = {
  description: string;
  local: string;
  severity: Gravidade;
  date?: string;
  /** RN-02: pelo menos um aluno, criado na mesma transacção. */
  students: AlunoEnvolvido[];
  witnesses?: TestemunhaNova[];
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

/** PATCH /api/incident/:id/cancel */
export function cancelarOcorrencia(
  id: string,
  canceledReason: string,
): Promise<Ocorrencia> {
  return pedidoApi<Ocorrencia>(
    `/incident/${encodeURIComponent(id)}/cancel`,
    { method: 'PATCH', body: { canceledReason } },
  );
}

/** POST /api/incident/:id/students */
export function associarAluno(
  ocorrenciaId: string,
  studentId: string,
  role: PapelAluno,
) {
  return pedidoApi(`/incident/${encodeURIComponent(ocorrenciaId)}/students`, {
    method: 'POST',
    body: { studentId, role },
  });
}
