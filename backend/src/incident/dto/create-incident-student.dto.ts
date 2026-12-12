import { IsEnum, IsUUID } from 'class-validator';
import { IncidentRole } from '../../../generated/prisma/enums.js';

export class CreateIncidentStudentDto {
  @IsUUID()
  studentId: string;

  @IsEnum(IncidentRole)
  role: IncidentRole;
}
