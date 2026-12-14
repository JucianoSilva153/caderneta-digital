import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  IsEnum,
} from 'class-validator';
import { UserType } from '../../../generated/prisma/enums.js';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: 'Indique o nome do utilizador.' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsEmail(
    {},
    { message: 'Indique um e-mail válido, por exemplo nome@escola.ao.' },
  )
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email: string;

  @IsString()
  @MinLength(8, {
    message: 'A palavra-passe deve ter, pelo menos, 8 caracteres.',
  })
  password: string;

  @IsEnum(UserType, {
    message: 'Escolha um perfil: administrador, coordenador ou funcionário.',
  })
  userType: UserType;
}
