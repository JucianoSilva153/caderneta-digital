import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { StudentHistoryService } from './student-history.service.js';
import { NotFoundException } from '@nestjs/common';

describe('StudentHistoryService', () => {
  let service: StudentHistoryService;
  let prisma: PrismaService;

  const mockPrisma = {
    student: {
      findUnique: vi.fn(),
    },
    incidentStudent: {
      findMany: vi.fn(),
    },
    measure: {
      findMany: vi.fn(),
    },
    contact: {
      findMany: vi.fn(),
    },
    meeting: {
      findMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentHistoryService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<StudentHistoryService>(StudentHistoryService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getStudentTimeline', () => {
    const studentId = 'student-uuid-123';
    const mockStudent = {
      id: studentId,
      name: 'Ana Silva',
      processNumber: '2026-0001',
      class: { name: '10.º A' },
    };

    it('should throw NotFoundException when student does not exist', async () => {
      mockPrisma.student.findUnique.mockResolvedValue(null);

      await expect(service.getStudentTimeline(studentId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return empty timeline when student has no records', async () => {
      mockPrisma.student.findUnique.mockResolvedValue(mockStudent);
      mockPrisma.incidentStudent.findMany.mockResolvedValue([]);
      mockPrisma.measure.findMany.mockResolvedValue([]);
      mockPrisma.contact.findMany.mockResolvedValue([]);
      mockPrisma.meeting.findMany.mockResolvedValue([]);

      const result = await service.getStudentTimeline(studentId);

      expect(result.student).toEqual({
        id: studentId,
        name: 'Ana Silva',
        processNumber: '2026-0001',
        className: '10.º A',
      });
      expect(result.timeline).toHaveLength(0);
    });

    it('shows future meetings as scheduled and includes their decisions in history', async () => {
      const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
      mockPrisma.student.findUnique.mockResolvedValue(mockStudent);
      mockPrisma.incidentStudent.findMany.mockResolvedValue([]);
      mockPrisma.measure.findMany.mockResolvedValue([]);
      mockPrisma.contact.findMany.mockResolvedValue([]);
      mockPrisma.meeting.findMany.mockResolvedValue([
        {
          id: 'future-meeting',
          date: futureDate,
          status: 'SCHEDULED',
          summary: 'Rever a evolução do aluno.',
          parent: { name: 'Mãe da Ana' },
          registeredByUser: { name: 'Coord. Maria' },
        },
        {
          id: 'past-meeting',
          date: pastDate,
          status: 'SCHEDULED',
          summary: 'Reunião realizada.',
          parent: { name: 'Mãe da Ana' },
          registeredByUser: { name: 'Coord. Maria' },
        },
      ]);

      const result = await service.getStudentTimeline(studentId);

      expect(result.timeline[0]).toMatchObject({
        id: 'future-meeting',
        type: 'MEETING',
        title: 'Reunião (Agendada)',
        description: 'Rever a evolução do aluno.',
      });
      expect(result.timeline[1]).toMatchObject({
        id: 'past-meeting',
        type: 'MEETING',
        title: 'Reunião (Realizada)',
        description: 'Reunião realizada.',
      });
    });

    it('should merge incidents, measures, contacts, meetings in chronological order DESC', async () => {
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
      const threeDaysAgo = new Date(now.getTime() - 72 * 60 * 60 * 1000);

      mockPrisma.student.findUnique.mockResolvedValue(mockStudent);

      // Incident mais antigo (3 dias atrás)
      mockPrisma.incidentStudent.findMany.mockResolvedValue([
        {
          role: 'SUSPECT',
          incident: {
            date: threeDaysAgo,
            description: 'Ocorrência antiga',
            local: 'Pátio',
            severity: 'MEDIUM',
            status: 'PENDING',
            registeredByUser: { name: 'Prof. João' },
            witnesses: [],
          },
          classAtIncident: { name: '10.º A' },
        },
      ]);

      // Measure ontem
      mockPrisma.measure.findMany.mockResolvedValue([
        {
          date: yesterday,
          description: 'Medida aplicada ontem',
          observation: 'Obs',
          state: 'PENDING',
          dueDate: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          measureAudits: [],
        },
      ]);

      // Contact dois dias atrás
      mockPrisma.contact.findMany.mockResolvedValue([
        {
          date: twoDaysAgo,
          method: 'PHONE',
          result: 'Contactado encarregado',
          user: { name: 'Coord. Maria' },
          studentParent: { parent: { name: 'Mãe da Ana' } },
        },
      ]);

      // Meeting hoje (mais recente)
      mockPrisma.meeting.findMany.mockResolvedValue([
        {
          date: now,
          status: 'COMPLETED',
          parent: { name: 'Mãe da Ana' },
          registeredByUser: { name: 'Coord. Maria' },
        },
      ]);

      const result = await service.getStudentTimeline(studentId);

      // Ordem esperada: meeting (hoje) > measure (ontem) > contact (2 dias) > incident (3 dias)
      expect(result.timeline).toHaveLength(4);
      expect(result.timeline[0].type).toBe('MEETING');
      expect(result.timeline[1].type).toBe('MEASURE');
      expect(result.timeline[2].type).toBe('CONTACT');
      expect(result.timeline[3].type).toBe('INCIDENT');
    });
  });
});
