import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { StudentHistoryController } from './student-history.controller.js';
import { StudentHistoryService } from './student-history.service.js';
import { NotFoundException } from '@nestjs/common';

describe('StudentHistoryController', () => {
  let controller: StudentHistoryController;
  let service: StudentHistoryService;

  const mockService = {
    getStudentTimeline: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentHistoryController],
      providers: [{ provide: StudentHistoryService, useValue: mockService }],
    }).compile();

    controller = module.get<StudentHistoryController>(StudentHistoryController);
    service = module.get<StudentHistoryService>(StudentHistoryService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getHistory', () => {
    const studentId = 'student-uuid-123';
    const mockResponse = {
      student: {
        id: studentId,
        name: 'Ana Silva',
        processNumber: '2026-0001',
        className: '10.º A',
      },
      timeline: [
        {
          type: 'INCIDENT',
          date: new Date(),
          title: 'Test',
          description: 'Desc',
          meta: 'Meta',
        },
      ],
    };

    it('should call service.getStudentTimeline with studentId', async () => {
      mockService.getStudentTimeline.mockResolvedValue(mockResponse);

      const result = await controller.getHistory(studentId);

      expect(service.getStudentTimeline).toHaveBeenCalledWith(studentId);
      expect(result).toEqual(mockResponse);
    });

    it('should propagate NotFoundException from service', async () => {
      mockService.getStudentTimeline.mockRejectedValue(
        new NotFoundException('Aluno não encontrado.'),
      );

      await expect(controller.getHistory(studentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
