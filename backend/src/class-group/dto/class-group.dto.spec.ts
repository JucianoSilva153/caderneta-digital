import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateClassDto } from './create-class-group.dto.js';
import { UpdateClassDto } from './update-class-group.dto.js';

describe('Class DTOs', () => {
  it('trims shift names before validating them', () => {
    const dto = plainToInstance(CreateClassDto, { name: '  TI  ' });

    expect(dto.name).toBe('TI');
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejects blank and missing update names', () => {
    const blankName = plainToInstance(UpdateClassDto, { name: '   ' });
    const missingName = plainToInstance(UpdateClassDto, {});

    expect(validateSync(blankName)).not.toHaveLength(0);
    expect(validateSync(missingName)).not.toHaveLength(0);
  });
});
