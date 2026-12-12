import 'reflect-metadata';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { GradeController } from './grade.controller.js';
import { GradeService } from './grade.service.js';

const gradeServiceMock = {
  createGrade: vi.fn(),
  getAllGrades: vi.fn(),
  updateGrade: vi.fn(),
  removeGrade: vi.fn(),
};

describe('GradeController', () => {
  let controller: GradeController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GradeController],
      providers: [{ provide: GradeService, useValue: gradeServiceMock }],
    }).compile();

    controller = module.get<GradeController>(GradeController);
  });

  it('delegates grade creation to the service', async () => {
    const dto = { name: '10.ª', courseId: 'course-id' };
    gradeServiceMock.createGrade.mockResolvedValue({
      id: 'grade-id',
      name: '10.ª',
      course: { id: 'course-id', name: 'Informática' },
    });

    await controller.createGrade(dto);

    expect(gradeServiceMock.createGrade).toHaveBeenCalledWith(dto);
  });

  it('passes pagination values to the list service', async () => {
    const result = { data: [], page: 2, limit: 10, total: 0 };
    gradeServiceMock.getAllGrades.mockResolvedValue(result);

    await expect(controller.listAllGrades(2, 10)).resolves.toEqual(result);
    expect(gradeServiceMock.getAllGrades).toHaveBeenCalledWith(2, 10);
  });

  it('delegates update and deletion by id', async () => {
    const updateDto = { name: '11.ª' };

    await controller.updateGrade('grade-id', updateDto);
    await controller.removeGrade('grade-id');

    expect(gradeServiceMock.updateGrade).toHaveBeenCalledWith(
      'grade-id',
      updateDto,
    );
    expect(gradeServiceMock.removeGrade).toHaveBeenCalledWith('grade-id');
  });

  it('allows admins and coordinators to use grade operations', () => {
    const allowedProfiles = [UserType.ADMIN, UserType.COORDINATOR];

    expect(
      Reflect.getMetadata(PROFILES_KEY, GradeController.prototype.createGrade),
    ).toEqual(allowedProfiles);
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        GradeController.prototype.listAllGrades,
      ),
    ).toEqual(allowedProfiles);
    expect(
      Reflect.getMetadata(PROFILES_KEY, GradeController.prototype.updateGrade),
    ).toEqual(allowedProfiles);
    expect(
      Reflect.getMetadata(PROFILES_KEY, GradeController.prototype.removeGrade),
    ).toEqual(allowedProfiles);
  });
});
