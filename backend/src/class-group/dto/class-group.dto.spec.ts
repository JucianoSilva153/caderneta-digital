import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { CreateClassDto } from './create-class-group.dto.js';
import { UpdateClassDto } from './update-class-group.dto.js';

const validClassDto = {
  name: '10.ª I1',
  academicYear: '2026',
  gradeId: 'c0a80101-0000-4000-8000-000000000001',
  shiftId: 'c0a80101-0000-4000-8000-000000000002',
};

describe('Class DTOs', () => {
  it('trims class name and academic year and validates required relations', () => {
    const dto = plainToInstance(CreateClassDto, {
      ...validClassDto,
      name: ' 10.ª I1 ',
      academicYear: ' 2026 ',
    });

    expect(dto.name).toBe('10.ª I1');
    expect(dto.academicYear).toBe('2026');
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejects missing relations and invalid relation IDs on creation', () => {
    const missingRelations = plainToInstance(CreateClassDto, {
      name: '10.ª I1',
      academicYear: '2026',
    });
    const invalidRelations = plainToInstance(CreateClassDto, {
      ...validClassDto,
      gradeId: 'not-a-uuid',
    });

    expect(validateSync(missingRelations)).not.toHaveLength(0);
    expect(validateSync(invalidRelations)).not.toHaveLength(0);
  });

  it('allows partial updates and validates provided fields', () => {
    const emptyUpdate = plainToInstance(UpdateClassDto, {});
    const blankName = plainToInstance(UpdateClassDto, { name: '   ' });
    const invalidShift = plainToInstance(UpdateClassDto, {
      shiftId: 'not-a-uuid',
    });

    expect(validateSync(emptyUpdate)).toHaveLength(0);
    expect(validateSync(blankName)).not.toHaveLength(0);
    expect(validateSync(invalidShift)).not.toHaveLength(0);
  });
});
