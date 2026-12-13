import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { ContactMethod } from '../../../generated/prisma/enums.js';
import { CreateContactDto } from './create-contact.dto.js';

describe('CreateContactDto', () => {
  it('accepts a contact with date, method, result, and guardian id', async () => {
    const dto = plainToInstance(CreateContactDto, {
      parentId: 'c0a80101-0000-4000-8000-000000000003',
      date: '2026-12-13T16:30:00.000Z',
      method: ContactMethod.PHONE,
      result: '  Encarregado informado  ',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
    expect(dto.result).toBe('Encarregado informado');
  });

  it('rejects invalid date, method, guardian id, and empty result', async () => {
    const dto = plainToInstance(CreateContactDto, {
      parentId: 'invalid-id',
      date: 'yesterday',
      method: 'LETTER',
      result: '   ',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property).sort()).toEqual([
      'date',
      'method',
      'parentId',
      'result',
    ]);
  });
});
