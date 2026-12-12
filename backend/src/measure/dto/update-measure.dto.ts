import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { MeasureState } from '../../../generated/prisma/enums.js';

export class UpdateMeasureDto {
  @IsEnum(MeasureState)
  state: MeasureState;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  reason?: string;
}
