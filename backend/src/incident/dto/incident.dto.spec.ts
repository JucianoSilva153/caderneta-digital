import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import {
  IncidentRole,
  IncidentSeverity,
} from '../../../generated/prisma/enums.js';
import { CancelIncidentDto } from './cancel-incident.dto.js';
import { CreateIncidentDto } from './create-incident.dto.js';
import { CreateIncidentStudentDto } from './create-incident-student.dto.js';
import { CreateWitnessDto } from './create-witness.dto.js';
import { FindIncidentsQueryDto } from './find-incidents-query.dto.js';
import { UpdateIncidentDto } from './update-incident.dto.js';

const validStudentId = 'c0a80101-0000-4000-8000-000000000001';

describe('Incident DTOs', () => {
  it('trims and validates incident fields without requiring a student', () => {
    const dto = plainToInstance(CreateIncidentDto, {
      description: '  Discussão no intervalo  ',
      local: '  Pátio  ',
      date: '2026-12-10T09:30:00.000Z',
      severity: IncidentSeverity.MEDIUM,
    });

    expect(dto.description).toBe('Discussão no intervalo');
    expect(dto.local).toBe('Pátio');
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('requires a description and valid severity', () => {
    const missingDescription = plainToInstance(CreateIncidentDto, {
      description: '   ',
      local: 'Pátio',
      severity: 'INVALID',
    });

    expect(validateSync(missingDescription)).not.toHaveLength(0);
  });

  it('validates incident-student and witness DTOs', () => {
    const invalidStudent = plainToInstance(CreateIncidentStudentDto, {
      studentId: 'not-a-uuid',
      role: 'INVALID',
      incidentId: 'client-controlled',
    });
    const invalidWitness = plainToInstance(CreateWitnessDto, {
      name: '   ',
      bond: 'INVALID',
    });

    expect(
      validateSync(invalidStudent, {
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    ).not.toHaveLength(0);
    expect(validateSync(invalidWitness)).not.toHaveLength(0);
  });

  it('allows partial updates only for editable incident fields', () => {
    const emptyUpdate = plainToInstance(UpdateIncidentDto, {});
    const updateWithStatus = plainToInstance(UpdateIncidentDto, {
      status: 'RESOLVED',
    });

    expect(validateSync(emptyUpdate)).toHaveLength(0);
    expect(
      validateSync(updateWithStatus, {
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    ).not.toHaveLength(0);
  });

  it('does not accept server-managed fields in the creation payload', () => {
    const dto = plainToInstance(CreateIncidentDto, {
      description: 'Ocorrência',
      local: 'Pátio',
      severity: IncidentSeverity.LOW,
      students: [{ studentId: validStudentId, role: IncidentRole.VICTIM }],
      status: 'RESOLVED',
      registeredBy: validStudentId,
      canceledReason: 'Não deve ser definido na criação',
    });

    expect(
      validateSync(dto, {
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    ).not.toHaveLength(0);
  });

  it('validates cancellation reason and incident search filters', () => {
    const cancelDto = plainToInstance(CancelIncidentDto, {
      canceledReason: '  Registo duplicado  ',
    });
    const invalidCancelDto = plainToInstance(CancelIncidentDto, {
      canceledReason: '   ',
    });
    const queryDto = plainToInstance(FindIncidentsQueryDto, {
      page: '2',
      limit: '20',
      classId: validStudentId,
      fromDate: '2026-12-01',
      toDate: '2026-12-12',
    });
    const invalidQuery = plainToInstance(FindIncidentsQueryDto, {
      page: '0',
      limit: '500',
      classId: 'invalid',
    });

    expect(cancelDto.canceledReason).toBe('Registo duplicado');
    expect(validateSync(cancelDto)).toHaveLength(0);
    expect(validateSync(invalidCancelDto)).not.toHaveLength(0);
    expect(queryDto.page).toBe(2);
    expect(queryDto.limit).toBe(20);
    expect(validateSync(queryDto)).toHaveLength(0);
    expect(validateSync(invalidQuery)).not.toHaveLength(0);
  });
});
