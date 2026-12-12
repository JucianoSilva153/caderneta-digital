import 'reflect-metadata';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { ShiftController } from './shift.controller.js';
import { ShiftService } from './shift.service.js';

const shiftServiceMock = {
  createShift: vi.fn(),
  getAllShifts: vi.fn(),
  updateShift: vi.fn(),
  removeShift: vi.fn(),
};

describe('ShiftController', () => {
  let controller: ShiftController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShiftController],
      providers: [{ provide: ShiftService, useValue: shiftServiceMock }],
    }).compile();

    controller = module.get<ShiftController>(ShiftController);
  });

  it('delegates shift creation to the service', async () => {
    const dto = { name: 'Manhã' };
    shiftServiceMock.createShift.mockResolvedValue({
      id: 'shift-id',
      name: dto.name,
    });

    await expect(controller.createShift(dto)).resolves.toEqual({
      id: 'shift-id',
      name: 'Manhã',
    });
    expect(shiftServiceMock.createShift).toHaveBeenCalledWith(dto);
  });

  it('passes pagination values to the list service', async () => {
    const result = { data: [], page: 3, limit: 5, total: 12 };
    shiftServiceMock.getAllShifts.mockResolvedValue(result);

    await expect(controller.listAllShifts(3, 5)).resolves.toEqual(result);
    expect(shiftServiceMock.getAllShifts).toHaveBeenCalledWith(3, 5);
  });

  it('delegates update and deletion by id', async () => {
    const updateDto = { name: 'Noite' };

    await controller.updateShift('shift-id', updateDto);
    await controller.removeShift('shift-id');

    expect(shiftServiceMock.updateShift).toHaveBeenCalledWith(
      'shift-id',
      updateDto,
    );
    expect(shiftServiceMock.removeShift).toHaveBeenCalledWith('shift-id');
  });

  it('restricts creation, update, and deletion to admins', () => {
    expect(
      Reflect.getMetadata(PROFILES_KEY, ShiftController.prototype.createShift),
    ).toEqual([UserType.ADMIN]);
    expect(
      Reflect.getMetadata(PROFILES_KEY, ShiftController.prototype.updateShift),
    ).toEqual([UserType.ADMIN]);
    expect(
      Reflect.getMetadata(PROFILES_KEY, ShiftController.prototype.removeShift),
    ).toEqual([UserType.ADMIN]);
  });

  it('allows admins and coordinators to list shifts', () => {
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        ShiftController.prototype.listAllShifts,
      ),
    ).toEqual([UserType.ADMIN, UserType.COORDINATOR]);
  });
});
