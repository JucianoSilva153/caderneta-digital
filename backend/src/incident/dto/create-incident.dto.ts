import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { IncidentSeverity } from '../../../generated/prisma/enums.js';
import { CreateIncidentStudentDto } from './create-incident-student.dto.js';
import { CreateWitnessDto } from './create-witness.dto.js';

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

  /**
   * RN-02: uma ocorrência tem de ter pelo menos um aluno associado.
   * Os alunos são criados na mesma transacção, para não existirem registos órfãos.
   */
  @IsArray()
  @ArrayMinSize(1, {
    message: 'A ocorrência tem de ter pelo menos um aluno associado.',
  })
  @ValidateNested({ each: true })
  @Type(() => CreateIncidentStudentDto)
  students: CreateIncidentStudentDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWitnessDto)
  witnesses?: CreateWitnessDto[];
}
