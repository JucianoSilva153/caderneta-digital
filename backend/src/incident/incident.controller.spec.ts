import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  IncidentRole,
  IncidentSeverity,
  UserType,
  WitnessBond,
} from '../../generated/prisma/enums.js';
import { IncidentService } from './incident.service.js';
import { IncidentController } from './incident.controller.js';

const incidentServiceMock = {
  createIncident: vi.fn(),
  cancelIncident: vi.fn(),
  addStudentToIncident: vi.fn(),
  addWitnessToIncident: vi.fn(),
  removeWitnessFromIncident: vi.fn(),
  filterIncidents: vi.fn(),
  findAll: vi.fn(),
  findOne: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
};

describe('IncidentController', () => {
  let controller: IncidentController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IncidentController],
      providers: [{ provide: IncidentService, useValue: incidentServiceMock }],
    }).compile();

    controller = module.get<IncidentController>(IncidentController);
  });

  it('passes the authenticated user ID separately from the request DTO', async () => {
    const dto = {
      description: 'Ocorrência',
      local: 'Pátio',
      severity: IncidentSeverity.LOW,
      students: [
        {
          studentId: 'c0a80101-0000-4000-8000-000000000001',
          role: IncidentRole.VICTIM,
        },
      ],
    };
    incidentServiceMock.createIncident.mockResolvedValue({ id: 'incident-id' });

    await expect(
      controller.createIncident(dto, {
        user: {
          sub: 'user-id',
          id: 'user-id',
          email: 'employee@example.test',
          userType: UserType.EMPLOYEE,
          exp: Math.floor(Date.now() / 1000) + 60,
        },
      }),
    ).resolves.toEqual({ id: 'incident-id' });
    expect(incidentServiceMock.createIncident).toHaveBeenCalledWith(
      dto,
      'user-id',
    );
  });

  it('delegates student association to the service', async () => {
    const dto = {
      studentId: 'student-id',
      role: IncidentRole.VICTIM,
    };
    incidentServiceMock.addStudentToIncident.mockResolvedValue({
      id: 'association-id',
    });

    await expect(
      controller.addStudentToIncident('incident-id', dto),
    ).resolves.toEqual({ id: 'association-id' });
    expect(incidentServiceMock.addStudentToIncident).toHaveBeenCalledWith(
      'incident-id',
      dto,
    );
  });

  it('delegates witness creation to the service', async () => {
    const dto = { name: 'Professor Paulo', bond: WitnessBond.TEACHER };
    incidentServiceMock.addWitnessToIncident.mockResolvedValue({
      id: 'witness-id',
    });

    await expect(
      controller.addWitnessToIncident('incident-id', dto),
    ).resolves.toEqual({ id: 'witness-id' });
    expect(incidentServiceMock.addWitnessToIncident).toHaveBeenCalledWith(
      'incident-id',
      dto,
    );
  });

  it('delegates witness removal to the service', async () => {
    incidentServiceMock.removeWitnessFromIncident.mockResolvedValue(undefined);

    await expect(
      controller.removeWitnessFromIncident('incident-id', 'witness-id'),
    ).resolves.toBeUndefined();
    expect(incidentServiceMock.removeWitnessFromIncident).toHaveBeenCalledWith(
      'incident-id',
      'witness-id',
    );
  });

  it('passes query DTO date fields to incident filtering in the right order', async () => {
    const query = {
      classId: 'c0a80101-0000-4000-8000-000000000001',
      studentId: 'c0a80101-0000-4000-8000-000000000002',
      fromDate: '2026-12-01',
      toDate: '2026-12-12',
    };
    incidentServiceMock.filterIncidents.mockResolvedValue([]);

    await expect(controller.filterIncidents(query)).resolves.toEqual([]);
    expect(incidentServiceMock.filterIncidents).toHaveBeenCalledWith(
      query.classId,
      query.studentId,
      query.fromDate,
      query.toDate,
    );
  });

  it('passes the cancellation reason and the authenticated user to the service', async () => {
    const dto = { canceledReason: 'Registo duplicado' };
    incidentServiceMock.cancelIncident.mockResolvedValue({ canceled: true });

    await expect(
      controller.cancelIncident('incident-id', dto, {
        user: {
          sub: 'user-id',
          id: 'user-id',
          email: 'coordinator@example.test',
          userType: UserType.COORDINATOR,
          exp: Math.floor(Date.now() / 1000) + 60,
        },
      }),
    ).resolves.toEqual({ canceled: true });
    expect(incidentServiceMock.cancelIncident).toHaveBeenCalledWith(
      'incident-id',
      dto,
      'user-id',
    );
  });
});
