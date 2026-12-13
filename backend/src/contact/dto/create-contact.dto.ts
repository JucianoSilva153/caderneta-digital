import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsUUID,
} from 'class-validator';
import { ContactMethod } from '../../../generated/prisma/enums.js';

export class CreateContactDto {
  @IsUUID()
  parentId: string;

  @IsDateString()
  date: string;

  @IsEnum(ContactMethod)
  method: ContactMethod;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  result: string;
}
