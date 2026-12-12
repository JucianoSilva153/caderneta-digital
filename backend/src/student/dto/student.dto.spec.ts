import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateStudentDto } from './create-student.dto.js';

const validStudent = {
  name: 'Ana',
  processNumber: '12345678',
  birthDate: '2015-04-20',
  classId: '4f7c39a3-a162-4c15-9620-58d4fa3ab35b',
};

describe('CreateStudentDto', () => {
  it('accepts a student without optional guardians', () => {
    const dto = plainToInstance(CreateStudentDto, validStudent);

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('validates nested guardian fields', () => {
    const dto = plainToInstance(CreateStudentDto, {
      ...validStudent,
      parents: [
        {
          name: 'Maria',
          phone: '+244900000000',
          email: 'maria@example.com',
          relationship: 'Mãe',
        },
      ],
    });

    expect(validateSync(dto)).toHaveLength(0);

    const invalidDto = plainToInstance(CreateStudentDto, {
      ...validStudent,
      parents: [
        {
          name: '',
          phone: 12,
          email: 'invalid',
          relationship: '',
        },
      ],
    });

    expect(validateSync(invalidDto)).not.toHaveLength(0);
  });

  it('rejects duplicate guardian phones in one student request', () => {
    const dto = plainToInstance(CreateStudentDto, {
      ...validStudent,
      parents: [
        {
          name: 'Maria',
          phone: '+244900000000',
          email: 'maria@example.com',
          relationship: 'Mãe',
        },
        {
          name: 'Maria',
          phone: '+244900000000',
          email: 'maria@example.com',
          relationship: 'Encarregada',
        },
      ],
    });

    expect(validateSync(dto)).not.toHaveLength(0);
  });
});
