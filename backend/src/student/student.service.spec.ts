import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StudentService } from './student.service.js';

const prismaMock = {
  student: {
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};

const prismaError = (code: string, target?: string | string[]) =>
  new Prisma.PrismaClientKnownRequestError('Prisma test error', {
    code,
    clientVersion: 'test',
    meta: target ? { target } : undefined,
  });

const studentDto = {
  name: 'Ana',
  processNumber: '12345678',
  birthDate: '2015-04-20',
  classId: '4f7c39a3-a162-4c15-9620-58d4fa3ab35b',
};

const studentWithParent = {
  ...studentDto,
  id: 'student-id',
  studentParents: [
    {
      relationship: 'Mãe',
      parent: {
        id: 'parent-id',
        name: 'Maria',
        phone: '+244900000000',
      },
    },
  ],
};

describe('StudentService', () => {
  let service: StudentService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<StudentService>(StudentService);
  });

  it('creates a student without requiring guardians', async () => {
    prismaMock.student.create.mockResolvedValue({
      ...studentDto,
      id: 'student-id',
      studentParents: [],
    });

    await expect(service.createStudent(studentDto)).resolves.toEqual({
      ...studentDto,
      id: 'student-id',
      parents: [],
    });
  });

  it('creates or connects guardians by phone and maps them in the response', async () => {
    prismaMock.student.create.mockResolvedValue(studentWithParent);

    const result = await service.createStudent({
      ...studentDto,
      parents: [
        {
          name: 'Maria',
          phone: '+244900000000',
          email: 'maria@example.com',
          relationship: 'Mãe',
        },
      ],
    });

    expect(prismaMock.student.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          studentParents: {
            create: [
              expect.objectContaining({
                parent: {
                  connectOrCreate: expect.objectContaining({
                    where: { phone: '+244900000000' },
                    create: {
                      name: 'Maria',
                      phone: '+244900000000',
                      email: 'maria@example.com',
                    },
                  }),
                },
              }),
            ],
          },
        }),
      }),
    );
    expect(result.parents).toEqual([
      {
        id: 'parent-id',
        name: 'Maria',
        phone: '+244900000000',
        relationship: 'Mãe',
      },
    ]);
  });

  it.each([
    ['processNumber', 'Já existe um aluno com esse número de processo.'],
    [
      'Parent_phone_key',
      'Já existe um encarregado com esse número de telefone.',
    ],
    ['Parent_email_key', 'Já existe um encarregado com esse e-mail.'],
    [
      ['studentId', 'parentId'],
      'O mesmo encarregado foi informado mais de uma vez para este aluno.',
    ],
  ])(
    'maps duplicate constraint %s to a conflict message',
    async (target, message) => {
      prismaMock.student.create.mockRejectedValue(prismaError('P2002', target));

      await expect(service.createStudent(studentDto)).rejects.toThrow(message);
    },
  );

  it('maps a missing class reference to a bad request', async () => {
    prismaMock.student.create.mockRejectedValue(prismaError('P2003'));

    await expect(service.createStudent(studentDto)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('returns a paginated list and searches by partial name or exact process number', async () => {
    prismaMock.student.findMany.mockResolvedValue([
      { ...studentDto, id: 'student-id' },
    ]);
    prismaMock.student.count.mockResolvedValue(1);

    await expect(
      service.searchStudents({
        page: 2,
        limit: 10,
        name: ' ana ',
        processNumber: '12345678',
        classId: '4f7c39a3-a162-4c15-9620-58d4fa3ab35b',
      }),
    ).resolves.toEqual({
      data: [{ ...studentDto, id: 'student-id' }],
      page: 2,
      limit: 10,
      total: 1,
      totalPages: 1,
    });

    expect(prismaMock.student.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 10,
        take: 10,
        where: {
          classId: '4f7c39a3-a162-4c15-9620-58d4fa3ab35b',
          OR: [
            { name: { contains: 'ana', mode: 'insensitive' } },
            { processNumber: '12345678' },
          ],
        },
      }),
    );
  });

  it('requires at least one criterion for the separate search operation', async () => {
    await expect(
      service.searchStudents({ page: 1, limit: 15 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lists only students from the requested class when no search criteria are provided', async () => {
    prismaMock.student.findMany.mockResolvedValue([]);
    prismaMock.student.count.mockResolvedValue(0);

    const classId = '4f7c39a3-a162-4c15-9620-58d4fa3ab35b';
    await service.listStudents({ page: 1, limit: 15, classId });

    expect(prismaMock.student.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { classId },
        skip: 0,
        take: 15,
      }),
    );
    expect(prismaMock.student.count).toHaveBeenCalledWith({
      where: { classId },
    });
  });

  it('rejects invalid pagination values', async () => {
    await expect(
      service.listStudents({
        page: 0,
        limit: 10,
        classId: '4f7c39a3-a162-4c15-9620-58d4fa3ab35b',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.listStudents({
        page: 1,
        limit: 101,
        classId: '4f7c39a3-a162-4c15-9620-58d4fa3ab35b',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('finds a student by id and maps associated guardians', async () => {
    prismaMock.student.findUnique.mockResolvedValue(studentWithParent);

    await expect(service.findStudent('student-id')).resolves.toEqual({
      ...studentDto,
      id: 'student-id',
      parents: [
        {
          id: 'parent-id',
          name: 'Maria',
          phone: '+244900000000',
          relationship: 'Mãe',
        },
      ],
    });
  });

  it('throws not found when the requested student does not exist', async () => {
    prismaMock.student.findUnique.mockResolvedValue(null);

    await expect(service.findStudent('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('rejects empty updates and maps missing students to not found', async () => {
    await expect(
      service.updateStudent('student-id', {}),
    ).rejects.toBeInstanceOf(BadRequestException);

    prismaMock.student.update.mockRejectedValue(prismaError('P2025'));
    await expect(
      service.updateStudent('student-id', { name: 'Ana Silva' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('maps process number conflicts during update', async () => {
    prismaMock.student.update.mockRejectedValue(
      prismaError('P2002', 'processNumber'),
    );

    await expect(
      service.updateStudent('student-id', { processNumber: '12345678' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('maps deletion blocked by related records to a conflict', async () => {
    prismaMock.student.delete.mockRejectedValue(prismaError('P2003'));

    await expect(service.removeStudent('student-id')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
