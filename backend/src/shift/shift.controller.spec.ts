import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { ShiftController } from './shift.controller.js';
import { ShiftService } from './shift.service.js';

describe('ShiftController', () => {
  let controller: ShiftController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShiftController],
      providers: [
        {
          provide: ShiftService,
          useValue: {
            createShift: vi.fn(),
            getAllShifts: vi.fn(),
            updateShift: vi.fn(),
            removeShift: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ShiftController>(ShiftController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('restricts shift updates and deletion to admins', () => {
    expect(
      Reflect.getMetadata(PROFILES_KEY, ShiftController.prototype.updateShift),
    ).toEqual([UserType.ADMIN]);
    expect(
      Reflect.getMetadata(PROFILES_KEY, ShiftController.prototype.removeShift),
    ).toEqual([UserType.ADMIN]);
  });
});
