import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  Matches,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { UserType } from '../../../generated/prisma/enums.js';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @Transform(({ value }) => value.toLowerCase())
  email: string;

  @IsString()
  @MinLength(8, {
    message: 'A palavra-passe deve ter, pelo menos, 8 caracteres.',
  })
  password: string;

  @IsString()
  @IsEnum(UserType)
  userType: UserType;
}
