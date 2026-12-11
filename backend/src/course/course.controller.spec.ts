import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CourseService } from './course.service.js';
import { CourseController } from './course.controller.js';

const courseServiceMock = {
  createCourse: vi.fn(),
  getAllCourses: vi.fn(),
  updateCourse: vi.fn(),
  removeCourse: vi.fn(),
};

describe('CourseController', () => {
  let controller: CourseController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CourseController],
      providers: [{ provide: CourseService, useValue: courseServiceMock }],
    }).compile();

    controller = module.get<CourseController>(CourseController);
  });

  it('delegates course creation to the service', async () => {
    const dto = { name: 'Informática' };
    courseServiceMock.createCourse.mockResolvedValue(dto);

    await expect(controller.createCourse(dto)).resolves.toEqual(dto);
    expect(courseServiceMock.createCourse).toHaveBeenCalledWith(dto);
  });

  it('delegates listing with the requested pagination', async () => {
    const result = { data: [], total: 0, page: 2, limit: 5 };
    courseServiceMock.getAllCourses.mockResolvedValue(result);

    await expect(controller.listAllCourses(2, 5)).resolves.toEqual(result);
    expect(courseServiceMock.getAllCourses).toHaveBeenCalledWith(2, 5);
  });

  it('delegates course updates to the service', async () => {
    const dto = { name: 'Redes' };
    courseServiceMock.updateCourse.mockResolvedValue(dto);

    await expect(controller.updateCourse('course-id', dto)).resolves.toEqual(
      dto,
    );
    expect(courseServiceMock.updateCourse).toHaveBeenCalledWith(
      'course-id',
      dto,
    );
  });

  it('delegates course deletion to the service', async () => {
    courseServiceMock.removeCourse.mockResolvedValue(undefined);

    await expect(controller.removeCourse('course-id')).resolves.toBeUndefined();
    expect(courseServiceMock.removeCourse).toHaveBeenCalledWith('course-id');
  });
});
