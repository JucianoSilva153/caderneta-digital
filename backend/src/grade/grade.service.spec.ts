import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { GradeService } from './grade.service.js';

const prismaMock = {
  grade: {
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};

const prismaError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('Prisma test error', {
    code,
    clientVersion: 'test',
  });

const course = { id: 'course-id', name: 'Informática' };
const grade = { id: 'grade-id', name: '10.ª', course };
const createGradeDto = { name: '10.ª', courseId: 'course-id' };

describe('GradeService', () => {
  let service: GradeService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GradeService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<GradeService>(GradeService);
  });

  it('creates a grade associated with the selected course', async () => {
    prismaMock.grade.create.mockResolvedValue(grade);

    await expect(service.createGrade(createGradeDto)).resolves.toEqual(grade);
    expect(prismaMock.grade.create).toHaveBeenCalledWith({
      data: {
        name: '10.ª',
        course: { connect: { id: 'course-id' } },
      },
      select: {
        id: true,
        name: true,
        course: { select: { id: true, name: true } },
      },
    });
  });

  it('maps a duplicate grade name in the same course to conflict', async () => {
    prismaMock.grade.create.mockRejectedValue(prismaError('P2002'));

    await expect(service.createGrade(createGradeDto)).rejects.toThrow(
      'Já existe uma classe com esse nome no curso selecionado.',
    );
  });

  it('returns not found when the course to associate does not exist', async () => {
    prismaMock.grade.create.mockRejectedValue(prismaError('P2025'));

    await expect(service.createGrade(createGradeDto)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('returns a paginated, alphabetically ordered grade list with courses', async () => {
    prismaMock.grade.findMany.mockResolvedValue([grade]);
    prismaMock.grade.count.mockResolvedValue(18);

    await expect(service.getAllGrades(2, 10)).resolves.toEqual({
      data: [grade],
      page: 2,
      limit: 10,
      total: 18,
    });
    expect(prismaMock.grade.findMany).toHaveBeenCalledWith({
      skip: 10,
      take: 10,
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        course: { select: { id: true, name: true } },
      },
    });
    expect(prismaMock.grade.count).toHaveBeenCalledOnce();
  });

  it('rejects invalid pagination values', async () => {
    await expect(service.getAllGrades(0, 10)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.getAllGrades(1, 16)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('updates grade fields and connects a replacement course when provided', async () => {
    const updatedGrade = {
      id: 'grade-id',
      name: '11.ª',
      course: { id: 'course-2', name: 'Redes' },
    };
    prismaMock.grade.update.mockResolvedValue(updatedGrade);

    await expect(
      service.updateGrade('grade-id', {
        name: '11.ª',
        courseId: 'course-2',
      }),
    ).resolves.toEqual(updatedGrade);
    expect(prismaMock.grade.update).toHaveBeenCalledWith({
      where: { id: 'grade-id' },
      data: {
        name: '11.ª',
        course: { connect: { id: 'course-2' } },
      },
      select: {
        id: true,
        name: true,
        course: { select: { id: true, name: true } },
      },
    });
  });

  it('rejects an empty update', async () => {
    await expect(service.updateGrade('grade-id', {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('maps duplicate names during update to conflict', async () => {
    prismaMock.grade.update.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.updateGrade('grade-id', { name: '10.ª' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('maps missing grades during update to not found', async () => {
    prismaMock.grade.update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.updateGrade('grade-id', { name: '11.ª' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deletes a grade', async () => {
    prismaMock.grade.delete.mockResolvedValue({ id: 'grade-id' });

    await expect(service.removeGrade('grade-id')).resolves.toBeUndefined();
    expect(prismaMock.grade.delete).toHaveBeenCalledWith({
      where: { id: 'grade-id' },
    });
  });

  it('returns not found when deleting a missing grade', async () => {
    prismaMock.grade.delete.mockRejectedValue(prismaError('P2025'));

    await expect(service.removeGrade('grade-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('prevents deleting a grade that has associated classes', async () => {
    prismaMock.grade.delete.mockRejectedValue(prismaError('P2003'));

    await expect(service.removeGrade('grade-id')).rejects.toThrow(
      'Não é possível remover a classe porque existem turmas associadas.',
    );
  });
});
