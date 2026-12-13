import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MeasureState, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMeasureDto } from './dto/create-measure.dto.js';
import { UpdateMeasureDto } from './dto/update-measure.dto.js';
import { MeasureService } from './measure.service.js';

const transactionMock = {
  incidentStudent: {
    findUnique: vi.fn(),
  },
  measure: {
    create: vi.fn(),
    findUnique: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    updateMany: vi.fn(),
  },
  measureAudit: {
    create: vi.fn(),
  },
};

const prismaMock = {
  $transaction: vi.fn(
    async (
      callback: (transaction: Prisma.TransactionClient) => Promise<unknown>,
    ) => callback(transactionMock as unknown as Prisma.TransactionClient),
  ),
  measure: {
    findMany: vi.fn(),
    count: vi.fn(),
    findUnique: vi.fn(),
  },
};

const measureRecord = {
  id: 'measure-id',
  incidentId: 'incident-id',
  studentId: 'student-id',
  registeredBy: 'coordinator-id',
  description: 'Advertência',
  observation: null,
  state: MeasureState.PENDING,
  date: new Date('2026-12-01T10:00:00.000Z'),
  dueDate: null as Date | null,
  dateOfFulfillment: null as Date | null,
  createdAt: new Date('2026-12-01T10:00:00.000Z'),
  updatedAt: new Date('2026-12-01T10:00:00.000Z'),
  user: { id: 'coordinator-id', name: 'Coordenação' },
  incidentStudent: {
    student: {
      id: 'student-id',
      name: 'Aluno de demonstração',
      processNumber: '20260001',
    },
    incident: {
      id: 'incident-id',
      description: 'Ocorrência',
      date: new Date('2026-11-30T10:00:00.000Z'),
      local: 'Pátio',
    },
    classAtIncident: { id: 'class-id', name: '10.ª I1' },
  },
  measureAudits: [],
};

describe('MeasureService', () => {
  let service: MeasureService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MeasureService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<MeasureService>(MeasureService);
  });

  it('creates a pending measure and records its initial audit', async () => {
    const dueDate = '2026-12-10T00:00:00.000Z';
    const dto: CreateMeasureDto = {
      incidentId: 'incident-id',
      studentId: 'student-id',
      description: 'Advertência',
      dueDate,
    };
    transactionMock.incidentStudent.findUnique.mockResolvedValue({
      id: 'link',
    });
    transactionMock.measure.create.mockResolvedValue({ id: 'measure-id' });
    transactionMock.measure.findUniqueOrThrow.mockResolvedValue({
      ...measureRecord,
      dueDate: new Date(dueDate),
    });

    const result = await service.createMeasure(dto, 'coordinator-id');

    expect(result.state).toBe(MeasureState.PENDING);
    expect(transactionMock.measure.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          state: MeasureState.PENDING,
          incidentStudent: {
            connect: {
              incidentId_studentId: {
                incidentId: dto.incidentId,
                studentId: dto.studentId,
              },
            },
          },
        }),
      }),
    );
    expect(transactionMock.measureAudit.create).toHaveBeenCalledWith({
      data: {
        measureId: 'measure-id',
        actorId: 'coordinator-id',
        previousState: null,
        newState: MeasureState.PENDING,
      },
    });
  });

  it('rejects a measure when the student is not associated with the incident', async () => {
    transactionMock.incidentStudent.findUnique.mockResolvedValue(null);

    await expect(
      service.createMeasure(
        {
          incidentId: 'incident-id',
          studentId: 'student-id',
          description: 'Advertência',
        },
        'coordinator-id',
      ),
    ).rejects.toThrow(
      'O aluno deve estar associado à ocorrência antes de registar uma medida.',
    );
    expect(transactionMock.measure.create).not.toHaveBeenCalled();
  });

  it('returns paginated measures with a computed overdue flag', async () => {
    prismaMock.measure.findMany.mockResolvedValue([
      {
        ...measureRecord,
        dueDate: new Date('2000-01-01T00:00:00.000Z'),
      },
    ]);
    prismaMock.measure.count.mockResolvedValue(1);

    const result = await service.getMeasures({ page: 2, limit: 10 });

    expect(prismaMock.measure.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 10, take: 10, where: {} }),
    );
    expect(result).toMatchObject({
      total: 1,
      page: 2,
      limit: 10,
      data: [{ id: 'measure-id', isOverdue: true }],
    });
  });

  it('counts overdue measures using the same state and due-date rule', async () => {
    prismaMock.measure.count.mockResolvedValue(3);

    await expect(service.getOverdueMeasureCount()).resolves.toEqual({
      count: 3,
    });

    const [query] = prismaMock.measure.count.mock.calls[0];
    expect(query.where.state).toEqual({ not: MeasureState.FULFILLED });
    expect(query.where.dueDate.lt).toBeInstanceOf(Date);
  });

  it('marks a measure fulfilled and records its transition audit', async () => {
    transactionMock.measure.findUnique.mockResolvedValue({
      id: 'measure-id',
      state: MeasureState.PENDING,
    });
    transactionMock.measure.updateMany.mockResolvedValue({ count: 1 });
    transactionMock.measure.findUniqueOrThrow.mockResolvedValue({
      ...measureRecord,
      state: MeasureState.FULFILLED,
      dateOfFulfillment: new Date(),
    });
    const dto: UpdateMeasureDto = {
      state: MeasureState.FULFILLED,
      reason: 'Cumprida pelo aluno',
    };

    const result = await service.updateMeasureState(
      'measure-id',
      dto,
      'coordinator-id',
    );

    expect(result.state).toBe(MeasureState.FULFILLED);
    expect(transactionMock.measure.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'measure-id', state: MeasureState.PENDING },
        data: expect.objectContaining({
          state: MeasureState.FULFILLED,
          dateOfFulfillment: expect.any(Date),
        }),
      }),
    );
    expect(transactionMock.measureAudit.create).toHaveBeenCalledWith({
      data: {
        measureId: 'measure-id',
        actorId: 'coordinator-id',
        previousState: MeasureState.PENDING,
        newState: MeasureState.FULFILLED,
        reason: 'Cumprida pelo aluno',
      },
    });
  });

  it('returns not found when retrieving a missing measure', async () => {
    prismaMock.measure.findUnique.mockResolvedValue(null);

    await expect(service.findMeasure('missing-id')).rejects.toThrow(
      'Medida não encontrada.',
    );
  });

  it('filters measures by student, incident and state', async () => {
    prismaMock.measure.findMany.mockResolvedValue([]);
    prismaMock.measure.count.mockResolvedValue(0);

    await service.getMeasures({
      page: 1,
      limit: 10,
      studentId: 'c0a80101-0000-4000-8000-000000000001',
      incidentId: 'c0a80101-0000-4000-8000-000000000002',
      state: MeasureState.PENDING,
    });

    const expectedWhere = {
      incidentStudent: {
        studentId: 'c0a80101-0000-4000-8000-000000000001',
        incidentId: 'c0a80101-0000-4000-8000-000000000002',
      },
      state: MeasureState.PENDING,
    };

    expect(prismaMock.measure.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expectedWhere }),
    );
    expect(prismaMock.measure.count).toHaveBeenCalledWith({
      where: expectedWhere,
    });
  });

  it('rejects invalid pagination values', async () => {
    await expect(service.getMeasures({ page: 0, limit: 10 })).rejects.toThrow(
      'A página deve ser um inteiro maior que zero.',
    );
    await expect(service.getMeasures({ page: 1, limit: 101 })).rejects.toThrow(
      'O limite deve estar entre 1 e 100.',
    );
  });
});
