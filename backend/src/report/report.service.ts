import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import {
  IncidentSeverity,
  IncidentStatus,
  MeasureState,
} from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

const DIA_MS = 24 * 60 * 60 * 1000;
const PERIODO_DIAS = 30;

const incidentSelect = {
  id: true,
  date: true,
  severity: true,
  status: true,
  incidentStudents: {
    select: {
      studentId: true,
      classId: true,
      classAtIncident: {
        select: {
          id: true,
          name: true,
          grade: {
            select: {
              name: true,
              course: { select: { name: true } },
            },
          },
          shift: { select: { name: true } },
        },
      },
    },
  },
} satisfies Prisma.IncidentSelect;

const classSelect = {
  id: true,
  name: true,
  academicYear: true,
  grade: {
    select: {
      name: true,
      course: { select: { name: true } },
    },
  },
  shift: { select: { id: true, name: true } },
  _count: { select: { students: true } },
} satisfies Prisma.ClassGroupSelect;

export type DistribuicaoGravidade = {
  severity: IncidentSeverity;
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

function arredondarPercentagem(valor: number): number {
  return Math.round(valor * 10) / 10;
}

function percentagem(parte: number, total: number): number {
  return total > 0 ? arredondarPercentagem((parte / total) * 100) : 0;
}

@Injectable()
export class ReportService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(): Promise<ResumoRelatorios> {
    const now = new Date();

    const [incidents, totalStudents, classes, measures] = await Promise.all([
      this.prisma.incident.findMany({
        where: { canceled: false },
        select: incidentSelect,
        orderBy: { date: 'desc' },
      }),
      this.prisma.student.count(),
      this.prisma.classGroup.findMany({
        select: classSelect,
        orderBy: { name: 'asc' },
      }),
      this.prisma.measure.findMany({
        select: {
          state: true,
          dueDate: true,
          dateOfFulfillment: true,
        },
      }),
    ]);

    const inicioPeriodoAtual = new Date(now.getTime() - PERIODO_DIAS * DIA_MS);
    const inicioPeriodoAnterior = new Date(
      now.getTime() - 2 * PERIODO_DIAS * DIA_MS,
    );

    const registosPeriodoAtual = incidents.filter(
      (incident) => incident.date >= inicioPeriodoAtual,
    ).length;
    const registosPeriodoAnterior = incidents.filter(
      (incident) =>
        incident.date >= inicioPeriodoAnterior &&
        incident.date < inicioPeriodoAtual,
    ).length;

    const variacaoPercentual =
      registosPeriodoAnterior === 0
        ? null
        : arredondarPercentagem(
            ((registosPeriodoAtual - registosPeriodoAnterior) /
              registosPeriodoAnterior) *
              100,
          );

    const contagemGravidade: Record<IncidentSeverity, number> = {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
    };

    for (const incident of incidents) {
      contagemGravidade[incident.severity] += 1;
    }

    const ordemGravidade: Record<IncidentSeverity, number> = {
      LOW: 0,
      MEDIUM: 1,
      HIGH: 2,
    };

    const severityDistribution = (
      Object.keys(contagemGravidade) as IncidentSeverity[]
    )
      .map((severity) => ({
        severity,
        count: contagemGravidade[severity],
        percentage: percentagem(contagemGravidade[severity], incidents.length),
      }))
      .sort(
        (a, b) =>
          b.count - a.count ||
          ordemGravidade[a.severity] - ordemGravidade[b.severity],
      );

    const incidentesPorAluno = new Map<string, number>();

    for (const incident of incidents) {
      for (const participant of incident.incidentStudents) {
        incidentesPorAluno.set(
          participant.studentId,
          (incidentesPorAluno.get(participant.studentId) ?? 0) + 1,
        );
      }
    }

    const alunosComReincidencia = [...incidentesPorAluno.values()].filter(
      (total) => total >= 2,
    ).length;

    const cumpridas = measures.filter(
      (measure) => measure.state === MeasureState.FULFILLED,
    ).length;
    const pendentes = measures.filter(
      (measure) => measure.state === MeasureState.PENDING,
    ).length;
    const naoCumpridas = measures.filter(
      (measure) => measure.state === MeasureState.UNFULFILLED,
    ).length;
    const emAtraso = measures.filter(
      (measure) =>
        measure.state !== MeasureState.FULFILLED &&
        measure.dueDate !== null &&
        measure.dueDate.getTime() < now.getTime(),
    ).length;

    const incidentesPorTurma = new Map<string, Set<string>>();
    const incidentesAbertosPorTurma = new Map<string, Set<string>>();

    for (const incident of incidents) {
      const turmasDoIncidente = new Set(
        incident.incidentStudents.map((participant) => participant.classId),
      );

      for (const classId of turmasDoIncidente) {
        const registos = incidentesPorTurma.get(classId) ?? new Set<string>();
        registos.add(incident.id);
        incidentesPorTurma.set(classId, registos);

        if (incident.status === IncidentStatus.PENDING) {
          const abertos =
            incidentesAbertosPorTurma.get(classId) ?? new Set<string>();
          abertos.add(incident.id);
          incidentesAbertosPorTurma.set(classId, abertos);
        }
      }
    }

    const classComparison: TurmaResumo[] = classes.map((classGroup) => ({
      id: classGroup.id,
      name: classGroup.name,
      grade: classGroup.grade.name,
      course: classGroup.grade.course.name,
      shift: classGroup.shift.name,
      studentCount: classGroup._count.students,
      incidentCount: incidentesPorTurma.get(classGroup.id)?.size ?? 0,
      openIncidentCount: incidentesAbertosPorTurma.get(classGroup.id)?.size ?? 0,
    }));

    const turmaComMaisIncidentes = [...classComparison].sort(
      (a, b) =>
        b.incidentCount - a.incidentCount ||
        a.name.localeCompare(b.name, 'pt'),
    )[0];

    const turmaComRegistos =
      turmaComMaisIncidentes && turmaComMaisIncidentes.incidentCount > 0
        ? {
            ...turmaComMaisIncidentes,
            academicYear:
              classes.find(
                (classGroup) => classGroup.id === turmaComMaisIncidentes.id,
              )?.academicYear ?? '',
          }
        : null;

    return {
      generatedAt: now.toISOString(),
      academicYear: classes[0]?.academicYear ?? null,
      incidents: {
        total: incidents.length,
        resolved: incidents.filter(
          (incident) => incident.status === IncidentStatus.RESOLVED,
        ).length,
        pending: incidents.filter(
          (incident) => incident.status === IncidentStatus.PENDING,
        ).length,
        rejected: incidents.filter(
          (incident) => incident.status === IncidentStatus.REJECTED,
        ).length,
        last30Days: registosPeriodoAtual,
        previous30Days: registosPeriodoAnterior,
        changePercentage: variacaoPercentual,
        severityDistribution,
        topClass: turmaComRegistos,
      },
      students: {
        total: totalStudents,
        withRecurrence: alunosComReincidencia,
        recurrenceRate: percentagem(alunosComReincidencia, totalStudents),
      },
      measures: {
        total: measures.length,
        fulfilled: cumpridas,
        pending: pendentes,
        unfulfilled: naoCumpridas,
        overdue: emAtraso,
        complianceRate: percentagem(cumpridas, measures.length),
      },
      classes: classComparison,
    };
  }
}
