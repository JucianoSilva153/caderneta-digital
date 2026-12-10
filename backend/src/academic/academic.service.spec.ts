import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { AcademicService } from './academic.service.js';
import { StudentService } from './student.service.js';

const mockPrisma = {
  shift: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  course: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  grade: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  class: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  student: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};

const erroPrisma = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('falha simulada', {
    code,
    clientVersion: '7.10.1',
  });

describe('AcademicService', () => {
  let service: AcademicService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AcademicService(mockPrisma as never);
  });

  it('cria um turno sem espaços a mais no nome', async () => {
    mockPrisma.shift.create.mockResolvedValue({ id: 't1', name: 'Manhã' });

    const resultado = await service.createShift({ name: '  Manhã  ' });

    expect(mockPrisma.shift.create).toHaveBeenCalledWith({
      data: { name: 'Manhã' },
    });
    expect(resultado).toEqual({ id: 't1', name: 'Manhã' });
  });

  it('traduz turno duplicado (P2002) num 409 com mensagem útil', async () => {
    mockPrisma.shift.create.mockRejectedValue(erroPrisma('P2002'));

    await expect(service.createShift({ name: 'Manhã' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('explica que não pode eliminar uma turma com alunos (P2003)', async () => {
    mockPrisma.class.delete.mockRejectedValue(erroPrisma('P2003'));

    await expect(service.removeClass('c1')).rejects.toThrow(
      /existem registos associados/,
    );
  });

  it('lista turmas com curso, turno e número de alunos', async () => {
    mockPrisma.class.findMany.mockResolvedValue([]);

    await service.listClasses();

    expect(mockPrisma.class.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        include: expect.objectContaining({
          grade: expect.any(Object),
          shift: expect.any(Object),
          _count: { select: { students: true } },
        }),
      }),
    );
  });

  it('cria uma turma com os identificadores recebidos', async () => {
    mockPrisma.class.create.mockResolvedValue({ id: 'turma-1' });

    await service.createClass({
      name: '10.ª I1',
      academicYear: '2026/2027',
      gradeId: '22222222-2222-4222-8222-222222222222',
      shiftId: '33333333-3333-4333-8333-333333333333',
    });

    expect(mockPrisma.class.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          name: '10.ª I1',
          academicYear: '2026/2027',
          gradeId: '22222222-2222-4222-8222-222222222222',
          shiftId: '33333333-3333-4333-8333-333333333333',
        },
      }),
    );
  });
});

describe('StudentService', () => {
  let service: StudentService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new StudentService(mockPrisma as never);
  });

  it('pesquisa por nome ou processo sem distinguir maiúsculas', async () => {
    mockPrisma.student.findMany.mockResolvedValue([]);

    await service.list({ search: ' ana ', classId: undefined });

    expect(mockPrisma.student.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { name: { contains: 'ana', mode: 'insensitive' } },
            { processNumber: { contains: 'ana', mode: 'insensitive' } },
          ],
        },
      }),
    );
  });

  it('filtra a listagem por turma', async () => {
    mockPrisma.student.findMany.mockResolvedValue([]);

    await service.list({ classId: '11111111-1111-4111-8111-111111111111' });

    expect(mockPrisma.student.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { classId: '11111111-1111-4111-8111-111111111111' },
      }),
    );
  });

  it('cria um aluno com o processo normalizado', async () => {
    mockPrisma.student.create.mockResolvedValue({ id: 'a1' });

    await service.create({
      name: 'Ana Costa',
      processNumber: ' 2026/001 ',
      birthYear: '2009',
      classId: '11111111-1111-4111-8111-111111111111',
    });

    expect(mockPrisma.student.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ processNumber: '2026/001' }),
      }),
    );
  });

  it('devolve 409 quando o número de processo já existe', async () => {
    mockPrisma.student.create.mockRejectedValue(erroPrisma('P2002'));

    await expect(
      service.create({
        name: 'Ana Costa',
        processNumber: '2026/001',
        birthYear: '2009',
        classId: '11111111-1111-4111-8111-111111111111',
      }),
    ).rejects.toThrow(/Já existe um aluno/);
  });
});
