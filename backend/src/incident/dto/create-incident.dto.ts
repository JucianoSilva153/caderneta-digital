import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { IncidentSeverity } from '../../../generated/prisma/enums.js';

export class CreateIncidentDto {
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description: string;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  local: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsEnum(IncidentSeverity)
  severity: IncidentSeverity;
}
