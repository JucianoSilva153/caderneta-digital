import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateShiftDto } from './create-shift.dto.js';
import { UpdateShiftDto } from './update-shift.dto.js';

describe('Shift DTOs', () => {
  it('trims shift names before validating them', () => {
    const dto = plainToInstance(CreateShiftDto, { name: '  Manhã  ' });

    expect(dto.name).toBe('Manhã');
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejects blank and missing update names', () => {
    const blankName = plainToInstance(UpdateShiftDto, { name: '   ' });
    const missingName = plainToInstance(UpdateShiftDto, {});

    expect(validateSync(blankName)).not.toHaveLength(0);
    expect(validateSync(missingName)).not.toHaveLength(0);
  });
});
