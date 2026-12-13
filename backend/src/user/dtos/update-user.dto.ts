import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, ValidateIf } from 'class-validator';
import { CreateUserDto } from './create-user.dto.js';

/**
 * Todos os campos são opcionais, mas `null` é recusado: nenhuma destas colunas
 * aceita nulos na base de dados.
 */
export class UpdateUserDto extends PartialType(CreateUserDto, {
  skipNullProperties: false,
}) {
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  active?: boolean;
}
