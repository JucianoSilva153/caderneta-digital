import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CourseService } from './course.service.js';

const prismaMock = {
  course: {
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

describe('CourseService', () => {
  let service: CourseService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CourseService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<CourseService>(CourseService);
  });

  it('creates a course', async () => {
    prismaMock.course.create.mockResolvedValue(course);

    await expect(service.createCourse({ name: course.name })).resolves.toEqual(
      course,
    );
    expect(prismaMock.course.create).toHaveBeenCalledWith({
      data: { name: course.name },
    });
  });

  it('maps a duplicate course name to conflict', async () => {
    prismaMock.course.create.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.createCourse({ name: course.name }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns a paginated, alphabetically ordered course list', async () => {
    prismaMock.course.findMany.mockResolvedValue([course]);
    prismaMock.course.count.mockResolvedValue(11);

    await expect(service.getAllCourses(2, 10)).resolves.toEqual({
      data: [course],
      total: 11,
      page: 2,
      limit: 10,
    });
    expect(prismaMock.course.findMany).toHaveBeenCalledWith({
      skip: 10,
      take: 10,
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
    expect(prismaMock.course.count).toHaveBeenCalledOnce();
  });

  it('rejects invalid pagination values', async () => {
    await expect(service.getAllCourses(0, 10)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.getAllCourses(1, 11)).rejects.toThrow(
      'O limite deve estar entre 1 e 10.',
    );
    expect(prismaMock.course.findMany).not.toHaveBeenCalled();
  });

  it('updates a course', async () => {
    const updatedCourse = { ...course, name: 'Redes' };
    prismaMock.course.update.mockResolvedValue(updatedCourse);

    await expect(
      service.updateCourse(course.id, { name: 'Redes' }),
    ).resolves.toEqual(updatedCourse);
    expect(prismaMock.course.update).toHaveBeenCalledWith({
      where: { id: course.id },
      data: { name: 'Redes' },
    });
  });

  it('rejects an empty update', async () => {
    await expect(service.updateCourse(course.id, {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('maps duplicate names during update to conflict', async () => {
    prismaMock.course.update.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.updateCourse(course.id, { name: 'Redes' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('maps a missing course during update to not found', async () => {
    prismaMock.course.update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.updateCourse(course.id, { name: 'Redes' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deletes a course', async () => {
    prismaMock.course.delete.mockResolvedValue(course);

    await expect(service.removeCourse(course.id)).resolves.toBeUndefined();
    expect(prismaMock.course.delete).toHaveBeenCalledWith({
      where: { id: course.id },
    });
  });

  it('maps a missing course during deletion to not found', async () => {
    prismaMock.course.delete.mockRejectedValue(prismaError('P2025'));

    await expect(service.removeCourse(course.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('prevents deleting a course with associated classes', async () => {
    prismaMock.course.delete.mockRejectedValue(prismaError('P2003'));

    await expect(service.removeCourse(course.id)).rejects.toThrow(
      'Não é possível remover o curso porque existem classes associadas.',
    );
  });
});
