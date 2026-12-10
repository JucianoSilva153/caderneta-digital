import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  IncidentRole,
  IncidentSeverity,
  IncidentStatus,
  WitnessBond,
} from '../../../generated/prisma/enums.js';

class AlunoNaOcorrenciaDto {
  @IsUUID('4', { message: 'Um dos alunos indicados não é válido.' })
  studentId: string;

  @IsEnum(IncidentRole, {
    message: 'O papel do aluno deve ser SUSPECT, VICTIM ou WITNESS.',
  })
  role: IncidentRole;
}

class TestemunhaDto {
  @IsString()
  @MinLength(2, { message: 'O nome da testemunha precisa de pelo menos 2 caracteres.' })
  @MaxLength(120)
  name: string;

  @IsEnum(WitnessBond, {
    message: 'A ligação da testemunha deve ser PARENT, TEACHER, STUDENT ou OTHER.',
  })
  bond: WitnessBond;
}

/** Registo de uma ocorrência com vários alunos e testemunhas (RF-10 a RF-12). */
export class CreateIncidentDto {
  @IsString()
  @MinLength(10, {
    message: 'Descreva o que aconteceu em pelo menos 10 caracteres.',
  })
  @MaxLength(2000)
  description: string;

  @IsString()
  @MinLength(2, { message: 'Indique o local da ocorrência.' })
  @MaxLength(120)
  local: string;

  @IsEnum(IncidentSeverity, {
    message: 'A gravidade deve ser LOW, MEDIUM ou HIGH.',
  })
  severity: IncidentSeverity;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'A data deve estar no formato 2026-12-10 (AAAA-MM-DD).' },
  )
  date?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Associe pelo menos um aluno à ocorrência.' })
  @ValidateNested({ each: true })
  @Type(() => AlunoNaOcorrenciaDto)
  students: AlunoNaOcorrenciaDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestemunhaDto)
  witnesses?: TestemunhaDto[];
}

/** Filtros da listagem (RF-13). */
export class QueryIncidentDto {
  @IsOptional()
  @IsUUID('4', { message: 'O filtro de turma tem de ser um identificador válido.' })
  classId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'O filtro de aluno tem de ser um identificador válido.' })
  studentId?: string;

  @IsOptional()
  @IsDateString({}, { message: 'A data inicial deve estar no formato AAAA-MM-DD.' })
  from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'A data final deve estar no formato AAAA-MM-DD.' })
  to?: string;

  @IsOptional()
  @IsEnum(IncidentSeverity, {
    message: 'A gravidade deve ser LOW, MEDIUM ou HIGH.',
  })
  severity?: IncidentSeverity;

  @IsOptional()
  @IsEnum(IncidentStatus, {
    message: 'O estado deve ser PENDING, RESOLVED ou REJECTED.',
  })
  status?: IncidentStatus;
}

export class CancelIncidentDto {
  @IsString()
  @MinLength(3, { message: 'Explique por que motivo a ocorrência é anulada.' })
  @MaxLength(500)
  reason: string;
}
