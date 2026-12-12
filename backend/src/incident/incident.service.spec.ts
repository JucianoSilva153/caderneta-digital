import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  IncidentRole,
  IncidentSeverity,
  IncidentStatus,
  WitnessBond,
} from '../../generated/prisma/enums.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IncidentService } from './incident.service.js';

const prismaMock = {
  incident: {
    create: vi.fn(),
    findMany: vi.fn(),
  },
  student: {
    findUnique: vi.fn(),
  },
  incidentStudent: {
    create: vi.fn(),
  },
  witness: {
    create: vi.fn(),
    deleteMany: vi.fn(),
  },
};

const prismaError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('Prisma test error', {
    code,
    clientVersion: 'test',
  });

describe('IncidentService', () => {
  let service: IncidentService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IncidentService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<IncidentService>(IncidentService);
  });

  it('creates an incident without requiring student associations', async () => {
    const dto = {
      description: 'Discussão no intervalo',
      local: 'Pátio',
      date: '2026-12-10T09:30:00.000Z',
      severity: IncidentSeverity.MEDIUM,
    };
    const createdIncident = {
      id: 'incident-id',
      ...dto,
      status: IncidentStatus.PENDING,
      incidentStudents: [],
      witnesses: [],
    };
    prismaMock.incident.create.mockResolvedValue(createdIncident);

    await expect(service.createIncident(dto, 'user-id')).resolves.toEqual(
      createdIncident,
    );

    expect(prismaMock.incident.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          description: dto.description,
          date: new Date(dto.date),
          local: dto.local,
          severity: IncidentSeverity.MEDIUM,
          status: IncidentStatus.PENDING,
          registeredByUser: { connect: { id: 'user-id' } },
        }),
      }),
    );
    expect(prismaMock.student.findUnique).not.toHaveBeenCalled();
  });

  it('adds a student and snapshots their current class', async () => {
    const student = { id: 'student-id', classId: 'class-id' };
    const association = {
      id: 'association-id',
      studentId: student.id,
      classId: student.classId,
      role: IncidentRole.SUSPECT,
      student: {
        id: student.id,
        name: 'Ana Costa',
        processNumber: '20260001',
      },
    };
    prismaMock.student.findUnique.mockResolvedValue(student);
    prismaMock.incidentStudent.create.mockResolvedValue(association);

    await expect(
      service.addStudentToIncident('incident-id', {
        studentId: student.id,
        role: IncidentRole.SUSPECT,
      }),
    ).resolves.toEqual(association);
    expect(prismaMock.incidentStudent.create).toHaveBeenCalledWith({
      data: {
        role: IncidentRole.SUSPECT,
        incident: { connect: { id: 'incident-id' } },
        student: { connect: { id: student.id } },
        classAtIncident: { connect: { id: student.classId } },
      },
      include: {
        student: {
          select: { id: true, name: true, processNumber: true },
        },
      },
    });
  });

  it('returns not found when the student to associate does not exist', async () => {
    prismaMock.student.findUnique.mockResolvedValue(null);

    await expect(
      service.addStudentToIncident('incident-id', {
        studentId: 'missing-student-id',
        role: IncidentRole.VICTIM,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prismaMock.incidentStudent.create).not.toHaveBeenCalled();
  });

  it('returns conflict when the student is already associated', async () => {
    prismaMock.student.findUnique.mockResolvedValue({
      id: 'student-id',
      classId: 'class-id',
    });
    prismaMock.incidentStudent.create.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.addStudentToIncident('incident-id', {
        studentId: 'student-id',
        role: IncidentRole.VICTIM,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns not found when the incident to associate does not exist', async () => {
    prismaMock.student.findUnique.mockResolvedValue({
      id: 'student-id',
      classId: 'class-id',
    });
    prismaMock.incidentStudent.create.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.addStudentToIncident('missing-incident-id', {
        studentId: 'student-id',
        role: IncidentRole.VICTIM,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates a witness associated with the incident', async () => {
    const witness = {
      id: 'witness-id',
      name: 'Professor Paulo',
      bond: WitnessBond.TEACHER,
    };
    prismaMock.witness.create.mockResolvedValue(witness);

    await expect(
      service.addWitnessToIncident('incident-id', {
        name: witness.name,
        bond: witness.bond,
      }),
    ).resolves.toEqual(witness);
    expect(prismaMock.witness.create).toHaveBeenCalledWith({
      data: {
        name: witness.name,
        bond: witness.bond,
        incident: { connect: { id: 'incident-id' } },
      },
      select: { id: true, name: true, bond: true },
    });
  });

  it('returns not found when creating a witness for a missing incident', async () => {
    prismaMock.witness.create.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.addWitnessToIncident('missing-incident-id', {
        name: 'Professor Paulo',
        bond: WitnessBond.TEACHER,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('removes a witness belonging to the specified incident', async () => {
    prismaMock.witness.deleteMany.mockResolvedValue({ count: 1 });

    await expect(
      service.removeWitnessFromIncident('incident-id', 'witness-id'),
    ).resolves.toBeUndefined();
    expect(prismaMock.witness.deleteMany).toHaveBeenCalledWith({
      where: { id: 'witness-id', incidentId: 'incident-id' },
    });
  });

  it('returns not found when the witness does not belong to the incident', async () => {
    prismaMock.witness.deleteMany.mockResolvedValue({ count: 0 });

    await expect(
      service.removeWitnessFromIncident('incident-id', 'other-witness-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('filters incidents using all supplied criteria and returns an empty list when none match', async () => {
    prismaMock.incident.findMany.mockResolvedValue([]);

    await expect(
      service.filterIncidents(
        'c0a80101-0000-4000-8000-000000000001',
        'c0a80101-0000-4000-8000-000000000002',
        '2026-12-01T00:00:00.000Z',
        '2026-12-12T23:59:59.999Z',
      ),
    ).resolves.toEqual([]);

    expect(prismaMock.incident.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          incidentStudents: {
            some: {
              classId: 'c0a80101-0000-4000-8000-000000000001',
              studentId: 'c0a80101-0000-4000-8000-000000000002',
            },
          },
          date: {
            gte: new Date('2026-12-01T00:00:00.000Z'),
            lte: new Date('2026-12-12T23:59:59.999Z'),
          },
        },
        orderBy: { date: 'desc' },
      }),
    );
  });

  it('rejects invalid filter IDs or dates before querying Prisma', async () => {
    await expect(
      service.filterIncidents('not-a-uuid', undefined, undefined, undefined),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.filterIncidents(undefined, undefined, 'not-a-date', undefined),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.filterIncidents(
        undefined,
        undefined,
        '2026-12-12T00:00:00.000Z',
        '2026-12-01T00:00:00.000Z',
      ),
    ).rejects.toThrow('A data inicial não pode ser posterior à data final.');
    expect(prismaMock.incident.findMany).not.toHaveBeenCalled();
  });
});
