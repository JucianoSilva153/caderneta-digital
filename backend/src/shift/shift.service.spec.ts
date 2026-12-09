import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ShiftService } from './shift.service.js';

const prismaMock = {
  shift: {
    create: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};

const prismaError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('Prisma test error', {
    code,
    clientVersion: 'test',
  });

describe('ShiftService', () => {
  let service: ShiftService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShiftService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<ShiftService>(ShiftService);
  });

  it('creates a shift and returns its response fields', async () => {
    const shift = { id: 'shift-id', name: 'Manhã' };
    prismaMock.shift.create.mockResolvedValue(shift);

    await expect(service.createShift({ name: 'Manhã' })).resolves.toEqual(
      shift,
    );
  });

  it('converts duplicate names during creation to a conflict', async () => {
    prismaMock.shift.create.mockRejectedValue(prismaError('P2002'));

    await expect(service.createShift({ name: 'Manhã' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('returns shifts in name order', async () => {
    const shifts = [{ id: 'shift-id', name: 'Manhã' }];
    prismaMock.shift.findMany.mockResolvedValue(shifts);

    await expect(service.getAllShifts()).resolves.toEqual(shifts);
    expect(prismaMock.shift.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { name: 'asc' } }),
    );
  });

  it('maps duplicate names during update to a conflict', async () => {
    prismaMock.shift.update.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.updateShift('shift-id', { name: 'Manhã' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('maps missing shifts during update to not found', async () => {
    prismaMock.shift.update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.updateShift('shift-id', { name: 'Manhã' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('maps deletion of a shift with associated classes to a conflict', async () => {
    prismaMock.shift.delete.mockRejectedValue(prismaError('P2003'));

    await expect(service.removeShift('shift-id')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
