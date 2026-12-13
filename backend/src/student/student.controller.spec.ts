import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { StudentController } from './student.controller.js';
import { StudentService } from './student.service.js';

const studentServiceMock = {
  createStudent: vi.fn(),
  listStudents: vi.fn(),
  searchStudents: vi.fn(),
  findStudent: vi.fn(),
  updateStudent: vi.fn(),
  removeStudent: vi.fn(),
  associateParent: vi.fn(),
  removeParent: vi.fn(),
};

describe('StudentController', () => {
  let controller: StudentController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentController],
      providers: [{ provide: StudentService, useValue: studentServiceMock }],
    }).compile();

    controller = module.get<StudentController>(StudentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('allows employees to list and search students', () => {
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        StudentController.prototype.listAllStudents,
      ),
    ).toEqual([UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE]);
  });

  it('passes the requested class to the student listing', () => {
    const classId = '4f7c39a3-a162-4c15-9620-58d4fa3ab35b';

    controller.listAllStudents(1, 15, classId);

    expect(studentServiceMock.listStudents).toHaveBeenCalledWith({
      page: 1,
      limit: 15,
      classId,
    });
  });

  it('delegates student detail lookup by id to the service', async () => {
    await controller.findStudent('student-id');

    expect(studentServiceMock.findStudent).toHaveBeenCalledWith('student-id');
  });

  it('passes search criteria to the separate search endpoint', () => {
    controller.searchStudents(2, 10, 'ana', '12345678', 'class-id');

    expect(studentServiceMock.searchStudents).toHaveBeenCalledWith({
      page: 2,
      limit: 10,
      name: 'ana',
      processNumber: '12345678',
      classId: 'class-id',
    });
  });

  it('associates a guardian with a student through the service', async () => {
    const dto = {
      name: 'Maria',
      phone: '+244923456789',
      relationship: 'Mãe',
    };
    studentServiceMock.associateParent.mockResolvedValue({
      id: 'parent-id',
      ...dto,
    });

    await expect(
      controller.associateParent('student-id', dto),
    ).resolves.toEqual({ id: 'parent-id', ...dto });
    expect(studentServiceMock.associateParent).toHaveBeenCalledWith(
      'student-id',
      dto,
    );
  });

  it('removes a guardian association through the service', async () => {
    studentServiceMock.removeParent.mockResolvedValue(undefined);

    await expect(
      controller.removeParent('student-id', 'parent-id'),
    ).resolves.toBeUndefined();
    expect(studentServiceMock.removeParent).toHaveBeenCalledWith(
      'student-id',
      'parent-id',
    );
  });

  it('restricts guardian association management to admins and coordinators', () => {
    const allowedProfiles = [UserType.ADMIN, UserType.COORDINATOR];

    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        StudentController.prototype.associateParent,
      ),
    ).toEqual(allowedProfiles);
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        StudentController.prototype.removeParent,
      ),
    ).toEqual(allowedProfiles);
  });
});
