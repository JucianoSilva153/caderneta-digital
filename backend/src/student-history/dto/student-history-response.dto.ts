import { Expose, Transform } from 'class-transformer';
import {
  IncidentSeverity,
  MeasureState,
} from '../../../generated/prisma/enums.js';

// Tipos de entrada no histórico
export enum HistoryEntryType {
  INCIDENT = 'INCIDENT',
  MEASURE = 'MEASURE',
  CONTACT = 'CONTACT',
  MEETING = 'MEETING',
}

export class MeasureAuditDto {
  @Expose()
  @Transform(({ value }) => value.toISOString())
  changedAt: Date;

  @Expose()
  previousState: MeasureState | null;

  @Expose()
  newState: MeasureState;

  @Expose()
  reason?: string;

  @Expose()
  actor: {
    id: string;
    name: string;
  };
}

export class BaseHistoryEntry {
  @Expose()
  id?: string;

  @Expose()
  type: HistoryEntryType;

  @Expose()
  @Transform(({ value }) => value.toISOString())
  date: Date;

  @Expose()
  title: string;

  @Expose()
  description: string;

  @Expose()
  meta: string;

  @Expose()
  severity?: IncidentSeverity;

  @Expose()
  state?: MeasureState;

  @Expose()
  isOverdue?: boolean;

  @Expose()
  audits?: MeasureAuditDto[];
}

// Response principal
export class StudentHistoryResponseDto {
  @Expose()
  student: {
    id: string;
    name: string;
    processNumber: string;
    className: string;
  };

  @Expose()
  timeline: BaseHistoryEntry[];
}
