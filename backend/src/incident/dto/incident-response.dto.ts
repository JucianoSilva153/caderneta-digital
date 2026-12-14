import {
  IncidentRole,
  IncidentSeverity,
  IncidentStatus,
  WitnessBond,
} from '../../../generated/prisma/enums.js';

export interface IncidentStudentResponseDto {
  id: string;
  studentId: string;
  classId: string;
  role: IncidentRole;
  student: {
    id: string;
    name: string;
    processNumber: string;
  };
  /** Turma no momento da ocorrência. */
  classAtIncident: {
    id: string;
    name: string;
  };
}

export interface WitnessResponseDto {
  id: string;
  name: string;
  bond: WitnessBond;
}

export interface IncidentResponseDto {
  id: string;
  description: string;
  date: Date;
  local: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  canceled: boolean;
  canceledReason: string | null;
  canceledAt: Date | null;
  registeredByUser: {
    id: string;
    name: string;
  };
  incidentStudents: IncidentStudentResponseDto[];
  witnesses: WitnessResponseDto[];
}

export interface PaginatedIncidentResponseDto {
  data: IncidentResponseDto[];
  total: number;
  page: number;
  limit: number;
}
