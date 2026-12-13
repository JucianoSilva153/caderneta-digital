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

const transactionMock = {
  student: {
    findUnique: vi.fn(),
  },
  parent: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  studentParent: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
};

const prismaMock = {
  $transaction: vi.fn(
    async (
      callback: (transaction: Prisma.TransactionClient) => Promise<unknown>,
    ) => callback(transactionMock as unknown as Prisma.TransactionClient),
  ),
  student: {
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  studentParent: {
    deleteMany: vi.fn(),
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
        phone: '+244923456789',
      },
    },
  ],
};

const studentParentDto = {
  name: 'Maria',
  phone: '+244923456789',
  relationship: 'Mãe',
};

const studentParentTestIds = {
  student: 'c0a80101-0000-4000-8000-000000000001',
  secondStudent: 'c0a80101-0000-4000-8000-000000000002',
  parent: 'c0a80101-0000-4000-8000-000000000003',
};

const parentRecord = {
  id: studentParentTestIds.parent,
  name: 'Maria',
  phone: '+244923456789',
  email: null as string | null,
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
          phone: '+244923456789',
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
                    where: { phone: '+244923456789' },
                    create: {
                      name: 'Maria',
                      phone: '+244923456789',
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
        phone: '+244923456789',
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
          phone: '+244923456789',
          relationship: 'Mãe',
        },
      ],
    });
  });

  it('creates a guardian and associates them with an existing student', async () => {
    transactionMock.student.findUnique.mockResolvedValue({
      id: studentParentTestIds.student,
    });
    transactionMock.parent.findUnique.mockResolvedValue(null);
    transactionMock.parent.create.mockResolvedValue(parentRecord);
    transactionMock.studentParent.findUnique.mockResolvedValue(null);
    transactionMock.studentParent.create.mockResolvedValue({
      studentId: studentParentTestIds.student,
      parentId: studentParentTestIds.parent,
      relationship: 'Mãe',
    });

    await expect(
      service.associateParent(studentParentTestIds.student, studentParentDto),
    ).resolves.toEqual({
      id: studentParentTestIds.parent,
      name: 'Maria',
      phone: '+244923456789',
      relationship: 'Mãe',
    });

    expect(transactionMock.parent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          name: 'Maria',
          phone: '+244923456789',
          email: undefined,
        },
      }),
    );
    expect(transactionMock.studentParent.create).toHaveBeenCalledWith({
      data: {
        studentId: studentParentTestIds.student,
        parentId: studentParentTestIds.parent,
        relationship: 'Mãe',
      },
    });
  });

  it('reuses an existing guardian for a second student when email is omitted', async () => {
    transactionMock.student.findUnique.mockResolvedValue({
      id: studentParentTestIds.secondStudent,
    });
    transactionMock.parent.findUnique.mockResolvedValue({
      ...parentRecord,
      email: 'maria@example.com',
    });
    transactionMock.studentParent.findUnique.mockResolvedValue(null);
    transactionMock.studentParent.create.mockResolvedValue({
      studentId: studentParentTestIds.secondStudent,
      parentId: studentParentTestIds.parent,
      relationship: 'Mãe',
    });

    await expect(
      service.associateParent(
        studentParentTestIds.secondStudent,
        studentParentDto,
      ),
    ).resolves.toEqual({
      id: studentParentTestIds.parent,
      name: 'Maria',
      phone: '+244923456789',
      relationship: 'Mãe',
    });

    expect(transactionMock.parent.create).not.toHaveBeenCalled();
    expect(transactionMock.parent.update).not.toHaveBeenCalled();
    expect(transactionMock.studentParent.create).toHaveBeenCalledWith({
      data: {
        studentId: studentParentTestIds.secondStudent,
        parentId: studentParentTestIds.parent,
        relationship: 'Mãe',
      },
    });
  });

  it('adds an email to an existing guardian when they do not have one', async () => {
    transactionMock.student.findUnique.mockResolvedValue({
      id: studentParentTestIds.student,
    });
    transactionMock.parent.findUnique.mockResolvedValue(parentRecord);
    transactionMock.parent.update.mockResolvedValue({
      ...parentRecord,
      email: 'maria@example.com',
    });
    transactionMock.studentParent.findUnique.mockResolvedValue(null);
    transactionMock.studentParent.create.mockResolvedValue({});

    await service.associateParent(studentParentTestIds.student, {
      ...studentParentDto,
      email: 'maria@example.com',
    });

    expect(transactionMock.parent.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: studentParentTestIds.parent },
        data: { email: 'maria@example.com' },
      }),
    );
    expect(transactionMock.studentParent.create).toHaveBeenCalled();
  });

  it('rejects an association that already exists', async () => {
    transactionMock.student.findUnique.mockResolvedValue({
      id: studentParentTestIds.student,
    });
    transactionMock.parent.findUnique.mockResolvedValue(parentRecord);
    transactionMock.studentParent.findUnique.mockResolvedValue({
      studentId: studentParentTestIds.student,
      parentId: studentParentTestIds.parent,
    });

    await expect(
      service.associateParent(studentParentTestIds.student, studentParentDto),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(transactionMock.studentParent.create).not.toHaveBeenCalled();
  });

  it('removes only the requested student-guardian association', async () => {
    prismaMock.studentParent.deleteMany.mockResolvedValue({ count: 1 });

    await expect(
      service.removeParent(
        studentParentTestIds.student,
        studentParentTestIds.parent,
      ),
    ).resolves.toBeUndefined();
    expect(prismaMock.studentParent.deleteMany).toHaveBeenCalledWith({
      where: {
        studentId: studentParentTestIds.student,
        parentId: studentParentTestIds.parent,
      },
    });
  });

  it('returns not found when removing a missing student-guardian association', async () => {
    prismaMock.studentParent.deleteMany.mockResolvedValue({ count: 0 });

    await expect(
      service.removeParent(
        studentParentTestIds.student,
        studentParentTestIds.parent,
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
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
