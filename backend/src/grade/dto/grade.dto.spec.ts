import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateGradeDto } from './create-grade.dto.js';
import { UpdateGradeDto } from './update-grade.dto.js';

const validCourseId = 'c0a80101-0000-4000-8000-000000000001';

describe('Grade DTOs', () => {
  it('trims the grade name and validates its course UUID', () => {
    const dto = plainToInstance(CreateGradeDto, {
      name: ' 10.ª ',
      courseId: validCourseId,
    });

    expect(dto.name).toBe('10.ª');
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejects blank names and invalid course IDs', () => {
    const dto = plainToInstance(CreateGradeDto, {
      name: '   ',
      courseId: 'not-a-uuid',
    });

    expect(validateSync(dto)).not.toHaveLength(0);
  });

  it('allows partial updates while validating provided fields', () => {
    const dto = plainToInstance(UpdateGradeDto, {
      courseId: validCourseId,
    });

    expect(validateSync(dto)).toHaveLength(0);
  });
});
