import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { UpdateUserDto } from './update-user.dto.js';

const errosDe = (dados: object) =>
  validateSync(plainToInstance(UpdateUserDto, dados)).map(
    (erro) => erro.property,
  );

describe('UpdateUserDto', () => {
  it('aceita atualizações parciais e normaliza o e-mail', () => {
    const dto = plainToInstance(UpdateUserDto, { email: ' Ana@Escola.AO ' });

    expect(dto.email).toBe('ana@escola.ao');
    expect(validateSync(dto)).toHaveLength(0);
    expect(errosDe({ active: false })).toEqual([]);
  });

  it('recusa valores inválidos', () => {
    expect(errosDe({ name: '   ' })).toEqual(['name']);
    expect(errosDe({ email: 'sem-arroba' })).toEqual(['email']);
    expect(errosDe({ password: 'curta' })).toEqual(['password']);
    expect(errosDe({ userType: 'DIRECTOR' })).toEqual(['userType']);
    expect(errosDe({ active: 'false' })).toEqual(['active']);
  });

  it('recusa null nos campos obrigatórios na base de dados', () => {
    expect(errosDe({ name: null })).toEqual(['name']);
    expect(errosDe({ active: null })).toEqual(['active']);
  });
});
