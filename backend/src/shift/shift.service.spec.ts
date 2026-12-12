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

  it('creates a shift using only its name', async () => {
    const shift = { id: 'shift-id', name: 'Manhã' };
    prismaMock.shift.create.mockResolvedValue(shift);

    await expect(service.createShift({ name: 'Manhã' })).resolves.toEqual(
      shift,
    );
    expect(prismaMock.shift.create).toHaveBeenCalledWith({
      data: { name: 'Manhã' },
      select: {
        id: true,
        name: true,
      },
    });
  });

  it('converts a duplicate name during creation to a conflict', async () => {
    prismaMock.shift.create.mockRejectedValue(prismaError('P2002'));

    await expect(service.createShift({ name: 'Manhã' })).rejects.toThrow(
      'Já existe um turno com esse nome.',
    );
  });

  it('returns a paginated, alphabetically ordered list and total count', async () => {
    const shifts = [
      { id: 'shift-1', name: 'Manhã' },
      { id: 'shift-2', name: 'Tarde' },
    ];
    prismaMock.shift.findMany.mockResolvedValue(shifts);
    prismaMock.shift.count.mockResolvedValue(18);

    await expect(service.getAllShifts(2, 10)).resolves.toEqual({
      data: shifts,
      page: 2,
      limit: 10,
      total: 18,
    });
    expect(prismaMock.shift.findMany).toHaveBeenCalledWith({
      skip: 10,
      take: 10,
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    });
    expect(prismaMock.shift.count).toHaveBeenCalledOnce();
  });

  it('updates a shift by id', async () => {
    const shift = { id: 'shift-id', name: 'Noite' };
    prismaMock.shift.update.mockResolvedValue(shift);

    await expect(
      service.updateShift('shift-id', { name: 'Noite' }),
    ).resolves.toEqual(shift);
    expect(prismaMock.shift.update).toHaveBeenCalledWith({
      where: { id: 'shift-id' },
      data: { name: 'Noite' },
    });
  });

  it('converts a duplicate name during update to a conflict', async () => {
    prismaMock.shift.update.mockRejectedValue(prismaError('P2002'));

    await expect(
      service.updateShift('shift-id', { name: 'Manhã' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns not found when updating a missing shift', async () => {
    prismaMock.shift.update.mockRejectedValue(prismaError('P2025'));

    await expect(
      service.updateShift('shift-id', { name: 'Noite' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deletes a shift', async () => {
    prismaMock.shift.delete.mockResolvedValue({ id: 'shift-id' });

    await expect(service.removeShift('shift-id')).resolves.toBeUndefined();
    expect(prismaMock.shift.delete).toHaveBeenCalledWith({
      where: { id: 'shift-id' },
    });
  });

  it('returns not found when deleting a missing shift', async () => {
    prismaMock.shift.delete.mockRejectedValue(prismaError('P2025'));

    await expect(service.removeShift('shift-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('prevents deleting a shift that has associated classes', async () => {
    prismaMock.shift.delete.mockRejectedValue(prismaError('P2003'));

    await expect(service.removeShift('shift-id')).rejects.toThrow(
      'Não é possível remover o turno porque existem turmas associadas',
    );
  });
});
