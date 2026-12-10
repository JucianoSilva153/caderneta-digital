import {
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

/** Turno — RF-04. */
export class CreateShiftDto {
  @IsString()
  @MinLength(2, { message: 'O nome do turno precisa de pelo menos 2 caracteres.' })
  @MaxLength(60, { message: 'O nome do turno não pode ter mais de 60 caracteres.' })
  name: string;
}

export class UpdateShiftDto extends PartialType(CreateShiftDto) {}

/** Curso — RF-05. */
export class CreateCourseDto {
  @IsString()
  @MinLength(2, { message: 'O nome do curso precisa de pelo menos 2 caracteres.' })
  @MaxLength(80, { message: 'O nome do curso não pode ter mais de 80 caracteres.' })
  name: string;
}

export class UpdateCourseDto extends PartialType(CreateCourseDto) {}

/** Classe (10.ª, 11.ª...) dentro de um curso — RF-06. */
export class CreateGradeDto {
  @IsString()
  @MinLength(1, { message: 'Escreva o nome da classe (ex.: 10.ª).' })
  @MaxLength(40)
  name: string;

  @IsUUID('4', { message: 'Escolha um curso válido.' })
  courseId: string;
}

export class UpdateGradeDto extends PartialType(CreateGradeDto) {}

/** Turma — RF-07. */
export class CreateClassDto {
  @IsString()
  @MinLength(2, { message: 'O nome da turma precisa de pelo menos 2 caracteres.' })
  @MaxLength(60)
  name: string;

  @IsString()
  @Matches(/^\d{4}\/\d{4}$/, {
    message: 'O ano letivo deve ter o formato 2026/2027.',
  })
  academicYear: string;

  @IsUUID('4', { message: 'Escolha uma classe válida.' })
  gradeId: string;

  @IsUUID('4', { message: 'Escolha um turno válido.' })
  shiftId: string;
}

export class UpdateClassDto extends PartialType(CreateClassDto) {}

/** Aluno — RF-08 e RF-09. */
export class CreateStudentDto {
  @IsString()
  @MinLength(3, { message: 'O nome do aluno precisa de pelo menos 3 caracteres.' })
  @MaxLength(120)
  name: string;

  @IsString()
  @Matches(/^[A-Za-z0-9][A-Za-z0-9/.-]{2,19}$/, {
    message:
      'O número de processo deve ter 3 a 20 caracteres (letras, números, «/», «.» ou «-»).',
  })
  processNumber: string;

  @IsString()
  @Matches(/^(19|20)\d{2}$/, {
    message: 'O ano de nascimento deve ter 4 dígitos (ex.: 2009).',
  })
  birthYear: string;

  @IsUUID('4', { message: 'Escolha uma turma válida.' })
  classId: string;
}

export class UpdateStudentDto extends PartialType(CreateStudentDto) {}
