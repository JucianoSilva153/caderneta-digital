import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MeasureState, UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { MeasureController } from './measure.controller.js';
import { MeasureService } from './measure.service.js';

const measureServiceMock = {
  createMeasure: vi.fn(),
  getMeasures: vi.fn(),
  getOverdueMeasureCount: vi.fn(),
  findMeasure: vi.fn(),
  updateMeasureState: vi.fn(),
};

describe('MeasureController', () => {
  let controller: MeasureController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MeasureController],
      providers: [{ provide: MeasureService, useValue: measureServiceMock }],
    }).compile();

    controller = module.get<MeasureController>(MeasureController);
  });

  it('passes the authenticated user ID when creating a measure', async () => {
    const dto = {
      incidentId: 'incident-id',
      studentId: 'student-id',
      description: 'Advertência',
    };
    measureServiceMock.createMeasure.mockResolvedValue({ id: 'measure-id' });

    await expect(
      controller.createMeasure(dto, {
        user: {
          sub: 'coordinator-id',
          id: 'coordinator-id',
          email: 'coordinator@example.test',
          userType: UserType.COORDINATOR,
          exp: Math.floor(Date.now() / 1000) + 60,
        },
      }),
    ).resolves.toEqual({ id: 'measure-id' });
    expect(measureServiceMock.createMeasure).toHaveBeenCalledWith(
      dto,
      'coordinator-id',
    );
  });

  it('delegates the query and detail lookup to the service', async () => {
    measureServiceMock.getMeasures.mockResolvedValue({
      data: [],
      total: 0,
      page: 2,
      limit: 10,
    });
    measureServiceMock.findMeasure.mockResolvedValue({ id: 'measure-id' });

    await expect(
      controller.listMeasures({ page: 2, limit: 10 }),
    ).resolves.toEqual({
      data: [],
      total: 0,
      page: 2,
      limit: 10,
    });
    await expect(controller.findMeasure('measure-id')).resolves.toEqual({
      id: 'measure-id',
    });
    expect(measureServiceMock.getMeasures).toHaveBeenCalledWith({
      page: 2,
      limit: 10,
    });
    expect(measureServiceMock.findMeasure).toHaveBeenCalledWith('measure-id');
  });

  it('returns the overdue count through the service', async () => {
    measureServiceMock.getOverdueMeasureCount.mockResolvedValue({ count: 3 });

    await expect(controller.getOverdueMeasureCount()).resolves.toEqual({
      count: 3,
    });
    expect(measureServiceMock.getOverdueMeasureCount).toHaveBeenCalledOnce();
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        MeasureController.prototype.getOverdueMeasureCount,
      ),
    ).toEqual([UserType.ADMIN, UserType.COORDINATOR]);
  });

  it('passes the state change and authenticated actor to the service', async () => {
    const dto = { state: MeasureState.FULFILLED };
    measureServiceMock.updateMeasureState.mockResolvedValue({
      id: 'measure-id',
    });

    await expect(
      controller.updateMeasureState('measure-id', dto, {
        user: {
          sub: 'coordinator-id',
          id: 'coordinator-id',
          email: 'coordinator@example.test',
          userType: UserType.COORDINATOR,
          exp: Math.floor(Date.now() / 1000) + 60,
        },
      }),
    ).resolves.toEqual({ id: 'measure-id' });
    expect(measureServiceMock.updateMeasureState).toHaveBeenCalledWith(
      'measure-id',
      dto,
      'coordinator-id',
    );
  });
});
