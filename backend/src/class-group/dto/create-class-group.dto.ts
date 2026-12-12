import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateClassDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  academicYear: string;

  @IsNotEmpty()
  @IsUUID()
  gradeId: string;

  @IsNotEmpty()
  @IsUUID()
  shiftId: string;
}
