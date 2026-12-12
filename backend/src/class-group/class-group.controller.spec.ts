import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ClassService } from './class-group.service.js';
import { ClassController } from './class-group.controller.js';

const classServiceMock = {
  createClass: vi.fn(),
  getAllClasses: vi.fn(),
  updateClass: vi.fn(),
  removeClass: vi.fn(),
};

describe('ClassController', () => {
  let controller: ClassController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClassController],
      providers: [{ provide: ClassService, useValue: classServiceMock }],
    }).compile();

    controller = module.get<ClassController>(ClassController);
  });

  it('delegates class creation to the service', async () => {
    const dto = {
      name: '10.ª I1',
      academicYear: '2026',
      gradeId: 'grade-id',
      shiftId: 'shift-id',
    };
    classServiceMock.createClass.mockResolvedValue(dto);

    await expect(controller.createClass(dto)).resolves.toEqual(dto);
    expect(classServiceMock.createClass).toHaveBeenCalledWith(dto);
  });

  it('delegates listing to the service', async () => {
    const result = { data: [], total: 0, page: 1, limit: 10 };
    classServiceMock.getAllClasses.mockResolvedValue(result);

    await expect(controller.listAllClasses(1, 10)).resolves.toEqual(result);
    expect(classServiceMock.getAllClasses).toHaveBeenCalledWith(1, 10);
  });

  it('delegates class updates to the service', async () => {
    const dto = { name: '10.ª I2' };
    classServiceMock.updateClass.mockResolvedValue(dto);

    await expect(controller.updateClass('class-id', dto)).resolves.toEqual(dto);
    expect(classServiceMock.updateClass).toHaveBeenCalledWith('class-id', dto);
  });

  it('delegates class deletion to the service', async () => {
    classServiceMock.removeClass.mockResolvedValue(undefined);

    await expect(controller.removeClass('class-id')).resolves.toBeUndefined();
    expect(classServiceMock.removeClass).toHaveBeenCalledWith('class-id');
  });
});
