import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

/** Filtros da listagem de alunos: pesquisa livre e turma. */
export class QueryStudentDto {
  @IsOptional()
  @IsString()
  @MaxLength(80, {
    message: 'A pesquisa não pode ter mais de 80 caracteres.',
  })
  search?: string;

  @IsOptional()
  @IsUUID('4', { message: 'O filtro de turma tem de ser um identificador válido.' })
  classId?: string;
}
