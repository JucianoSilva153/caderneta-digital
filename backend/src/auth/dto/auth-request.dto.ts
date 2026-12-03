import { IsEmail, IsString, MinLength } from 'class-validator';

export class AuthRequestDto {
  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, {
    message: 'A palavra-passe deve ter, pelo menos, 8 caracteres.',
  })
  password: string;
}
