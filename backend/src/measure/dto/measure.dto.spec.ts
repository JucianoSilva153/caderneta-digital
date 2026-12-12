import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { MeasureState } from '../../../generated/prisma/enums.js';
import { CreateMeasureDto } from './create-measure.dto.js';
import { FindMeasuresQueryDto } from './find-measures-query.dto.js';
import { UpdateMeasureDto } from './update-measure.dto.js';

describe('Measure DTOs', () => {
  it('validates measure creation fields and rejects server-managed data', () => {
    const dto = plainToInstance(CreateMeasureDto, {
      incidentId: 'c0a80101-0000-4000-8000-000000000001',
      studentId: 'c0a80101-0000-4000-8000-000000000002',
      description: '  Advertência  ',
      dueDate: '2026-12-20T00:00:00.000Z',
    });
    const invalidDto = plainToInstance(CreateMeasureDto, {
      incidentId: 'invalid',
      studentId: 'invalid',
      description: '   ',
      state: MeasureState.FULFILLED,
      registeredBy: 'client-controlled',
    });

    expect(dto.description).toBe('Advertência');
    expect(validateSync(dto)).toHaveLength(0);
    expect(
      validateSync(invalidDto, {
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    ).not.toHaveLength(0);
  });

  it('validates state transitions', () => {
    const updateDto = plainToInstance(UpdateMeasureDto, {
      state: MeasureState.FULFILLED,
      reason: '  Cumprida  ',
    });
    const invalidUpdate = plainToInstance(UpdateMeasureDto, {
      state: 'INVALID',
    });

    expect(updateDto.reason).toBe('Cumprida');
    expect(validateSync(updateDto)).toHaveLength(0);
    expect(validateSync(invalidUpdate)).not.toHaveLength(0);
  });

  it('validates measure filters', () => {
    const valid = plainToInstance(FindMeasuresQueryDto, {
      page: '2',
      limit: '50',
      studentId: 'c0a80101-0000-4000-8000-000000000001',
      incidentId: 'c0a80101-0000-4000-8000-000000000002',
      state: MeasureState.PENDING,
    });
    const invalid = plainToInstance(FindMeasuresQueryDto, {
      page: '0',
      limit: '101',
      studentId: 'invalid',
      state: 'INVALID',
    });

    expect(valid.page).toBe(2);
    expect(valid.limit).toBe(50);
    expect(validateSync(valid)).toHaveLength(0);
    expect(validateSync(invalid)).not.toHaveLength(0);
  });
});
