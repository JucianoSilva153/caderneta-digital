import { pedidoApi } from './clienteApi.ts';
import type { Gravidade } from './tipos.ts';

export type DistribuicaoGravidade = {
  severity: Gravidade;
  count: number;
  percentage: number;
};

export type TurmaResumo = {
  id: string;
  name: string;
  grade: string;
  course: string;
  shift: string;
  studentCount: number;
  incidentCount: number;
  openIncidentCount: number;
  academicYear?: string;
};

export type ResumoRelatorios = {
  generatedAt: string;
  academicYear: string | null;
  incidents: {
    total: number;
    resolved: number;
    pending: number;
    rejected: number;
    last30Days: number;
    previous30Days: number;
    changePercentage: number | null;
    severityDistribution: DistribuicaoGravidade[];
    topClass: (TurmaResumo & { academicYear: string }) | null;
  };
  students: {
    total: number;
    withRecurrence: number;
    recurrenceRate: number;
  };
  measures: {
    total: number;
    fulfilled: number;
    pending: number;
    unfulfilled: number;
    overdue: number;
    complianceRate: number;
  };
  classes: TurmaResumo[];
};

/** GET /api/report/summary */
export function obterResumoRelatorios(): Promise<ResumoRelatorios> {
  return pedidoApi<ResumoRelatorios>('/report/summary');
}
