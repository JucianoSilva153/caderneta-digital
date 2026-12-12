import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { WitnessBond } from '../../../generated/prisma/enums.js';

export class CreateWitnessDto {
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsNotEmpty()
  @IsEnum(WitnessBond)
  bond: WitnessBond;
}
