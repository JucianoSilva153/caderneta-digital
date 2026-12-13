import type { MeasureState } from '../../../generated/prisma/enums.js';

export type MeasureStateCounts = Record<MeasureState, number>;

export interface ClassReportRowDto {
  classId: string;
  className: string;
  academicYear: string;
  gradeName: string;
  shiftName: string;
  incidentCount: number;
  measuresByState: MeasureStateCounts;
}

export interface ClassReportResponseDto {
  period: {
    fromDate: string;
    toDate: string;
  };
  generatedAt: string;
  totals: {
    incidentCount: number;
    measuresByState: MeasureStateCounts;
  };
  classes: ClassReportRowDto[];
}
