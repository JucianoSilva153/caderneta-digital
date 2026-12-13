import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateMeetingDto } from './create-meeting.dto.js';

describe('CreateMeetingDto', () => {
  it('accepts a meeting with a date, guardian, and decisions summary', async () => {
    const dto = plainToInstance(CreateMeetingDto, {
      parentId: 'c0a80101-0000-4000-8000-000000000003',
      date: '2026-12-20T14:00:00.000Z',
      summary: '  Acompanhar a evolução do aluno.  ',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
    expect(dto.summary).toBe('Acompanhar a evolução do aluno.');
  });

  it('rejects invalid guardian ids, dates, and empty summaries', async () => {
    const dto = plainToInstance(CreateMeetingDto, {
      parentId: 'not-a-uuid',
      date: 'next week',
      summary: '   ',
    });

    const errors = await validate(dto);

    expect(errors.map(({ property }) => property).sort()).toEqual([
      'date',
      'parentId',
      'summary',
    ]);
  });
});
