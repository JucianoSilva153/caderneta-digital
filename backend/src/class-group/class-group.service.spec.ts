import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ClassService } from './class-group.service.js';

const prismaMock = {
  classGroup: {
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  student: {
    count: vi.fn(),
  },
};

const prismaError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('Prisma test error', {
    code,
    clientVersion: 'test',
  });

describe('ClassService', () => {
  let service: ClassService;
  const classDto = {
    name: '10.ª I1',
    academicYear: '2026',
    gradeId: 'grade-id',
    shiftId: 'shift-id',
  };
  const classGroup = {
    id: 'class-id',
    name: classDto.name,
    academicYear: classDto.academicYear,
    grade: { id: 'grade-id', name: '10.ª' },
    shift: { id: 'shift-id', name: 'Manhã' },
    _count: { students: 12 },
  };
  const classResponse = {
    id: 'class-id',
    name: '10.ª I1',
    academicYear: '2026',
    grade: { id: 'grade-id', name: '10.ª' },
    shift: { id: 'shift-id', name: 'Manhã' },
    studentCount: 12,
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClassService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<ClassService>(ClassService);
  });

  it('creates a class with its grade and shift and returns its occupancy', async () => {
    prismaMock.classGroup.create.mockResolvedValue(classGroup);

    await expect(service.createClass(classDto)).resolves.toEqual(classResponse);
    expect(prismaMock.classGroup.create).toHaveBeenCalledWith({
      data: {
        name: classDto.name,
        academicYear: classDto.academicYear,
        grade: { connect: { id: classDto.gradeId } },
        shift: { connect: { id: classDto.shiftId } },
      },
      select: expect.objectContaining({
        grade: { select: { id: true, name: true } },
        shift: { select: { id: true, name: true } },
        _count: { select: { students: true } },
      }),
    });
  });

  it('maps a duplicate class combination during creation to conflict', async () => {
    prismaMock.classGroup.create.mockRejectedValue(prismaError('P2002'));

    await expect(service.createClass(classDto)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('maps missing grade or shift during creation to not found', async () => {
    prismaMock.classGroup.create.mockRejectedValue(prismaError('P2025'));

    await expect(service.createClass(classDto)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('returns a paginated class list with grade, shift and student count', async () => {
    prismaMock.classGroup.findMany.mockResolvedValue([classGroup]);
    prismaMock.classGroup.count.mockResolvedValue(1);

    await expect(service.getAllClasses(1, 10)).resolves.toEqual({
      data: [classResponse],
      total: 1,
      page: 1,
      limit: 10,
    });
    expect(prismaMock.classGroup.findMany).toHaveBeenCalledWith({
      skip: 0,
      take: 10,
      select: expect.objectContaining({
        grade: { select: { id: true, name: true } },
        shift: { select: { id: true, name: true } },
        _count: { select: { students: true } },
      }),
      orderBy: { name: 'asc' },
    });
    expect(prismaMock.classGroup.count).toHaveBeenCalledOnce();
  });

  it('updates class fields and relations', async () => {
    const updatedGroup = {
      ...classGroup,
      academicYear: '2027',
      grade: { id: 'new-grade-id', name: '11.ª' },
      shift: { id: 'new-shift-id', name: 'Tarde' },
    };
    prismaMock.classGroup.update.mockResolvedValue(updatedGroup);

    await expect(
      service.updateClass('class-id', {
        academicYear: '2027',
        gradeId: 'new-grade-id',
        shiftId: 'new-shift-id',
      }),
    ).resolves.toEqual({
      ...classResponse,
      academicYear: '2027',
      grade: { id: 'new-grade-id', name: '11.ª' },
      shift: { id: 'new-shift-id', name: 'Tarde' },
    });
    expect(prismaMock.classGroup.update).toHaveBeenCalledWith({
      where: { id: 'class-id' },
      data: {
        academicYear: '2027',
        grade: { connect: { id: 'new-grade-id' } },
        shift: { connect: { id: 'new-shift-id' } },
      },
      select: expect.any(Object),
    });
  });

  it('rejects an empty update', async () => {
    await expect(service.updateClass('class-id', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('maps duplicate class combinations during update to conflict', async () => {
    prismaMock.classGroup.update.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.updateClass('class-id', { name: '10.ª I1' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('maps missing class during update to not found', async () => {
    prismaMock.classGroup.update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.updateClass('class-id', { name: '10.ª I1' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('prevents deletion and reports how many students are associated', async () => {
    prismaMock.classGroup.delete.mockRejectedValue(prismaError('P2003'));
    prismaMock.student.count.mockResolvedValue(3);

    await expect(service.removeClass('class-id')).rejects.toThrow(
      'Não é possível remover a turma porque existem 3 alunos associados.',
    );
    expect(prismaMock.student.count).toHaveBeenCalledWith({
      where: { classId: 'class-id' },
    });
  });

  it('maps a missing class during deletion to not found', async () => {
    prismaMock.classGroup.delete.mockRejectedValue(prismaError('P2025'));

    await expect(service.removeClass('class-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('reports other references when deletion is restricted without students', async () => {
    prismaMock.classGroup.delete.mockRejectedValue(prismaError('P2003'));
    prismaMock.student.count.mockResolvedValue(0);

    await expect(service.removeClass('class-id')).rejects.toThrow(
      'existem outros registos associados',
    );
  });
});
