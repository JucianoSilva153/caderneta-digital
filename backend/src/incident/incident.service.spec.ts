import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { IncidentService } from './incident.service.js';
import {
  IncidentSeverity,
  IncidentRole,
  WitnessBond,
} from '../../generated/prisma/enums.js';

const mockPrisma = {
  student: { findMany: vi.fn() },
  incident: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
};

const ALUNO_1 = '11111111-1111-4111-8111-111111111111';
const ALUNO_2 = '22222222-2222-4222-8222-222222222222';

describe('IncidentService', () => {
  let service: IncidentService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new IncidentService(mockPrisma as never);
  });

  it('combina filtros de turma, aluno e datas na listagem', async () => {
    mockPrisma.incident.findMany.mockResolvedValue([]);

    await service.list({
      classId: '33333333-3333-4333-8333-333333333333',
      studentId: ALUNO_1,
      from: '2026-12-01',
      to: '2026-12-10',
      severity: IncidentSeverity.HIGH,
    });

    const argumento = mockPrisma.incident.findMany.mock.calls[0][0];
    expect(argumento.where.canceled).toBe(false);
    expect(argumento.where.incidentStudents).toEqual({
      some: {
        classId: '33333333-3333-4333-8333-333333333333',
        studentId: ALUNO_1,
      },
    });
    expect(argumento.where.severity).toBe(IncidentSeverity.HIGH);
    expect(argumento.where.date.gte).toEqual(new Date('2026-12-01T00:00:00.000Z'));
    expect(argumento.where.date.lte).toEqual(new Date('2026-12-10T23:59:59.999Z'));
  });

  it('recusa associar um aluno que não existe', async () => {
    mockPrisma.student.findMany.mockResolvedValue([]);

    await expect(
      service.create(
        {
          description: 'Discussão no intervalo entre alunos.',
          local: 'Pátio',
          severity: IncidentSeverity.MEDIUM,
          students: [{ studentId: ALUNO_1, role: IncidentRole.SUSPECT }],
        },
        'utilizador-1',
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('recusa datas no futuro', async () => {
    mockPrisma.student.findMany.mockResolvedValue([
      { id: ALUNO_1, classId: 'turma-1' },
    ]);

    await expect(
      service.create(
        {
          description: 'Discussão no intervalo entre alunos.',
          local: 'Pátio',
          severity: IncidentSeverity.MEDIUM,
          date: '2099-01-01',
          students: [{ studentId: ALUNO_1, role: IncidentRole.SUSPECT }],
        },
        'utilizador-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('registra a turma do aluno no momento da ocorrência', async () => {
    mockPrisma.student.findMany.mockResolvedValue([
      { id: ALUNO_1, classId: 'turma-1' },
      { id: ALUNO_2, classId: 'turma-2' },
    ]);
    mockPrisma.incident.create.mockResolvedValue({ id: 'oc-1' });

    await service.create(
      {
        description: 'Discussão no intervalo entre alunos.',
        local: 'Pátio',
        severity: IncidentSeverity.HIGH,
        students: [
          { studentId: ALUNO_1, role: IncidentRole.SUSPECT },
          { studentId: ALUNO_2, role: IncidentRole.VICTIM },
        ],
        witnesses: [{ name: 'Professor Silva', bond: WitnessBond.TEACHER }],
      },
      'utilizador-1',
    );

    const dados = mockPrisma.incident.create.mock.calls[0][0].data;
    expect(dados.status).toBe('PENDING');
    expect(dados.registeredBy).toBe('utilizador-1');
    expect(dados.incidentStudents.create).toEqual([
      { studentId: ALUNO_1, classId: 'turma-1', role: IncidentRole.SUSPECT },
      { studentId: ALUNO_2, classId: 'turma-2', role: IncidentRole.VICTIM },
    ]);
    expect(dados.witnesses.create).toEqual([
      { name: 'Professor Silva', bond: WitnessBond.TEACHER },
    ]);
  });

  it('não permite anular duas vezes a mesma ocorrência', async () => {
    mockPrisma.incident.findUnique.mockResolvedValue({ id: 'oc-1', canceled: true });

    await expect(
      service.cancel('oc-1', { reason: 'Registo duplicado' }, 'utilizador-1'),
    ).rejects.toThrow(BadRequestException);
  });

  it('anula a ocorrência guardando motivo e autor', async () => {
    mockPrisma.incident.findUnique.mockResolvedValue({ id: 'oc-1', canceled: false });
    mockPrisma.incident.update.mockResolvedValue({ id: 'oc-1' });

    await service.cancel('oc-1', { reason: ' Registo duplicado ' }, 'utilizador-1');

    expect(mockPrisma.incident.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'oc-1' },
        data: expect.objectContaining({
          canceled: true,
          canceledReason: 'Registo duplicado',
          canceledBy: 'utilizador-1',
        }),
      }),
    );
  });
});
