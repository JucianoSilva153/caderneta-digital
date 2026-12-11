import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateStudentDto } from './create-student.dto.js';

export class UpdateStudentDto extends PartialType(
  PickType(CreateStudentDto, ['name', 'processNumber', 'birthDate', 'classId']),
) {}
