import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { CreateStudentParentDto } from './create-student-parent.dto.js';

export class CreateStudentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(8)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  processNumber: string;

  @IsDateString()
  @IsNotEmpty()
  birthDate: string;

  @IsUUID()
  classId: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique((parent: CreateStudentParentDto) => parent.phone)
  @ValidateNested({ each: true })
  @Type(() => CreateStudentParentDto)
  parents?: CreateStudentParentDto[];
}
