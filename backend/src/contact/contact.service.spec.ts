import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactMethod, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ContactService } from './contact.service.js';

const prismaMock = {
  contact: {
    create: vi.fn(),
  },
};

const contactDto = {
  parentId: 'c0a80101-0000-4000-8000-000000000003',
  date: '2026-12-13T16:30:00.000Z',
  method: ContactMethod.PHONE,
  result: 'Encarregado informado',
};

describe('ContactService', () => {
  let service: ContactService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ContactService(prismaMock as unknown as PrismaService);
  });

  it('creates a contact for the requested student-parent association', async () => {
    const createdContact = {
      id: 'c0a80101-0000-4000-8000-000000000004',
      date: new Date(contactDto.date),
      method: ContactMethod.PHONE,
      result: contactDto.result,
      studentId: 'c0a80101-0000-4000-8000-000000000002',
      parentId: contactDto.parentId,
      user: {
        id: 'c0a80101-0000-4000-8000-000000000001',
        name: 'Coordenador',
      },
      studentParent: {
        parent: {
          id: contactDto.parentId,
          name: 'Maria',
        },
      },
    };
    prismaMock.contact.create.mockResolvedValue(createdContact);

    await expect(
      service.createContact(
        createdContact.studentId,
        contactDto,
        createdContact.user.id,
      ),
    ).resolves.toEqual({
      id: createdContact.id,
      date: createdContact.date,
      method: ContactMethod.PHONE,
      result: contactDto.result,
      studentId: createdContact.studentId,
      parentId: contactDto.parentId,
      parent: createdContact.studentParent.parent,
      registeredByUser: createdContact.user,
    });

    expect(prismaMock.contact.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          date: new Date(contactDto.date),
          method: ContactMethod.PHONE,
          result: contactDto.result,
          studentParent: {
            connect: {
              studentId_parentId: {
                studentId: createdContact.studentId,
                parentId: contactDto.parentId,
              },
            },
          },
          user: { connect: { id: createdContact.user.id } },
        }),
      }),
    );
  });

  it('returns not found when the guardian is not associated with the student', async () => {
    prismaMock.contact.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Record not found', {
        code: 'P2025',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.createContact(
        'c0a80101-0000-4000-8000-000000000002',
        contactDto,
        'c0a80101-0000-4000-8000-000000000001',
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
