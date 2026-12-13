import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MeetingStatus, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MeetingsService } from './meetings.service.js';

const transactionMock = {
  studentParent: {
    findUnique: vi.fn(),
  },
  meeting: {
    create: vi.fn(),
  },
};

const prismaMock = {
  $transaction: vi.fn(
    async (
      callback: (transaction: Prisma.TransactionClient) => Promise<unknown>,
    ) => callback(transactionMock as unknown as Prisma.TransactionClient),
  ),
};

const meetingDto = {
  parentId: 'c0a80101-0000-4000-8000-000000000003',
  date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  summary: 'Acompanhar a evolução do aluno.',
};

describe('MeetingsService', () => {
  let service: MeetingsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new MeetingsService(prismaMock as unknown as PrismaService);
  });

  it('creates a future meeting as scheduled with the guardian and registrar participants', async () => {
    const parent = {
      id: meetingDto.parentId,
      name: 'Maria',
    };
    const registrar = {
      id: 'c0a80101-0000-4000-8000-000000000001',
      name: 'Coordenador',
    };
    const studentId = 'c0a80101-0000-4000-8000-000000000002';
    transactionMock.studentParent.findUnique.mockResolvedValue({
      parentId: meetingDto.parentId,
    });
    transactionMock.meeting.create.mockImplementation(async ({ data }) => ({
      id: 'c0a80101-0000-4000-8000-000000000004',
      date: data.date,
      status: data.status,
      summary: data.summary,
      parent,
      registeredByUser: registrar,
    }));

    await expect(
      service.createMeeting(studentId, meetingDto, registrar.id),
    ).resolves.toEqual({
      id: 'c0a80101-0000-4000-8000-000000000004',
      date: new Date(meetingDto.date),
      status: MeetingStatus.SCHEDULED,
      summary: meetingDto.summary,
      parent,
      registeredByUser: registrar,
    });

    expect(transactionMock.studentParent.findUnique).toHaveBeenCalledWith({
      where: {
        studentId_parentId: {
          studentId,
          parentId: meetingDto.parentId,
        },
      },
      select: { parentId: true },
    });
    expect(transactionMock.meeting.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: MeetingStatus.SCHEDULED,
          summary: meetingDto.summary,
          parent: { connect: { id: meetingDto.parentId } },
          registeredByUser: { connect: { id: registrar.id } },
        }),
      }),
    );
  });

  it('creates a past meeting as completed', async () => {
    const pastMeeting = {
      ...meetingDto,
      date: '2026-01-01T10:00:00.000Z',
    };
    transactionMock.studentParent.findUnique.mockResolvedValue({
      parentId: meetingDto.parentId,
    });
    transactionMock.meeting.create.mockImplementation(async ({ data }) => ({
      id: 'meeting-id',
      date: data.date,
      status: data.status,
      summary: data.summary,
      parent: { id: meetingDto.parentId, name: 'Maria' },
      registeredByUser: { id: 'registrar-id', name: 'Coordenador' },
    }));

    const result = await service.createMeeting(
      'student-id',
      pastMeeting,
      'registrar-id',
    );

    expect(result.status).toBe(MeetingStatus.COMPLETED);
  });

  it('rejects a guardian who is not associated with the selected student', async () => {
    transactionMock.studentParent.findUnique.mockResolvedValue(null);

    await expect(
      service.createMeeting('student-id', meetingDto, 'registrar-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(transactionMock.meeting.create).not.toHaveBeenCalled();
  });
});
