import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateCourseDto } from './create-course.dto.js';
import { UpdateCourseDto } from './update-course.dto.js';

describe('Course DTOs', () => {
  it('trims and validates a course name', () => {
    const dto = plainToInstance(CreateCourseDto, {
      name: '  Informática  ',
    });

    expect(dto.name).toBe('Informática');
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejects blank and non-string course names', () => {
    const blankName = plainToInstance(CreateCourseDto, { name: '   ' });
    const nonStringName = plainToInstance(CreateCourseDto, { name: 123 });

    expect(validateSync(blankName)).not.toHaveLength(0);
    expect(validateSync(nonStringName)).not.toHaveLength(0);
  });

  it('allows partial updates while validating a provided name', () => {
    const emptyUpdate = plainToInstance(UpdateCourseDto, {});
    const validUpdate = plainToInstance(UpdateCourseDto, { name: ' Redes ' });

    expect(validateSync(emptyUpdate)).toHaveLength(0);
    expect(validUpdate.name).toBe('Redes');
    expect(validateSync(validUpdate)).toHaveLength(0);
  });
});
