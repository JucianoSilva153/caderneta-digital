import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { ClassReportQueryDto } from './class-report-query.dto.js';

describe('ClassReportQueryDto', () => {
  it('accepts a valid date-only period', async () => {
    const dto = plainToInstance(ClassReportQueryDto, {
      fromDate: '2026-10-01',
      toDate: '2026-12-31',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects invalid dates', async () => {
    const dto = plainToInstance(ClassReportQueryDto, {
      fromDate: '2026-13-01',
      toDate: 'not-a-date',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property).sort()).toEqual([
      'fromDate',
      'toDate',
    ]);
  });
});
