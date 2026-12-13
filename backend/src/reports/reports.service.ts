import { BadRequestException, Injectable } from '@nestjs/common';
import { MeasureState, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ClassReportQueryDto } from './dto/class-report-query.dto.js';
import type {
  ClassReportResponseDto,
  MeasureStateCounts,
} from './dto/class-report-response.dto.js';

const classSelect = {
  id: true,
  name: true,
  academicYear: true,
  grade: { select: { name: true } },
  shift: { select: { name: true } },
} satisfies Prisma.ClassGroupSelect;

const incidentStudentSelect = {
  classId: true,
  incidentId: true,
  measures: { select: { state: true } },
} satisfies Prisma.IncidentStudentSelect;

type ClassRecord = Prisma.ClassGroupGetPayload<{
  select: typeof classSelect;
}>;

type ClassAccumulator = {
  incidentIds: Set<string>;
  measuresByState: MeasureStateCounts;
};

function emptyMeasureCounts(): MeasureStateCounts {
  return {
    [MeasureState.PENDING]: 0,
    [MeasureState.FULFILLED]: 0,
    [MeasureState.UNFULFILLED]: 0,
  };
}

function parsePeriodDate(value: string, isEndDate: boolean): Date {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T${isEndDate ? '23:59:59.999' : '00:00:00.000'}Z`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new BadRequestException(
      'O período informado contém uma data inválida.',
    );
  }

  return date;
}

function createAccumulator(): ClassAccumulator {
  return {
    incidentIds: new Set<string>(),
    measuresByState: emptyMeasureCounts(),
  };
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getClassReport(
    query: ClassReportQueryDto,
  ): Promise<ClassReportResponseDto> {
    const fromDate = parsePeriodDate(query.fromDate, false);
    const toDate = parsePeriodDate(query.toDate, true);

    if (fromDate.getTime() > toDate.getTime()) {
      throw new BadRequestException(
        'A data inicial não pode ser posterior à data final.',
      );
    }

    const [classes, incidentStudents] = await Promise.all([
      this.prisma.classGroup.findMany({
        select: classSelect,
        orderBy: [{ academicYear: 'asc' }, { name: 'asc' }],
      }),
      this.prisma.incidentStudent.findMany({
        where: {
          incident: {
            date: { gte: fromDate, lte: toDate },
            canceled: false,
          },
        },
        select: incidentStudentSelect,
      }),
    ]);

    const accumulators = new Map<string, ClassAccumulator>(
      classes.map((classGroup) => [classGroup.id, createAccumulator()]),
    );
    const allIncidentIds = new Set<string>();
    const totalMeasuresByState = emptyMeasureCounts();

    for (const incidentStudent of incidentStudents) {
      const accumulator = accumulators.get(incidentStudent.classId);
      if (!accumulator) continue;

      accumulator.incidentIds.add(incidentStudent.incidentId);
      allIncidentIds.add(incidentStudent.incidentId);

      for (const measure of incidentStudent.measures) {
        accumulator.measuresByState[measure.state] += 1;
        totalMeasuresByState[measure.state] += 1;
      }
    }

    return {
      period: {
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString(),
      },
      generatedAt: new Date().toISOString(),
      totals: {
        incidentCount: allIncidentIds.size,
        measuresByState: totalMeasuresByState,
      },
      classes: classes.map((classGroup: ClassRecord) => {
        const accumulator = accumulators.get(classGroup.id)!;

        return {
          classId: classGroup.id,
          className: classGroup.name,
          academicYear: classGroup.academicYear,
          gradeName: classGroup.grade.name,
          shiftName: classGroup.shift.name,
          incidentCount: accumulator.incidentIds.size,
          measuresByState: accumulator.measuresByState,
        };
      }),
    };
  }
}
