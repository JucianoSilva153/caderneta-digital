import { Test, TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  IncidentSeverity,
  IncidentStatus,
  MeasureState,
} from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ReportService } from './report.service.js';

const prismaMock = {
  incident: {
    findMany: vi.fn(),
  },
  student: {
    count: vi.fn(),
  },
  classGroup: {
    findMany: vi.fn(),
  },
  measure: {
    findMany: vi.fn(),
  },
};

const classes = [
  {
    id: 'class-10',
    name: '10.ª I1',
    academicYear: '2026/2027',
    grade: { name: '10.ª', course: { name: 'Informática' } },
    shift: { id: 'shift-morning', name: 'Manhã' },
    _count: { students: 2 },
  },
  {
    id: 'class-11',
    name: '11.ª I1',
    academicYear: '2026/2027',
    grade: { name: '11.ª', course: { name: 'Informática' } },
    shift: { id: 'shift-afternoon', name: 'Tarde' },
    _count: { students: 1 },
  },
  {
    id: 'class-management',
    name: '1.º Ano G1',
    academicYear: '2026/2027',
    grade: { name: '1.º Ano', course: { name: 'Gestão' } },
    shift: { id: 'shift-evening', name: 'Noite' },
    _count: { students: 1 },
  },
];

const incidents = [
  {
    id: 'incident-medium',
    date: new Date('2026-12-07T10:00:00.000Z'),
    severity: IncidentSeverity.MEDIUM,
    status: IncidentStatus.PENDING,
    incidentStudents: [
      {
        studentId: 'student-1',
        classId: 'class-10',
        classAtIncident: classes[0],
      },
      {
        studentId: 'student-2',
        classId: 'class-10',
        classAtIncident: classes[0],
      },
    ],
  },
  {
    id: 'incident-resolved',
    date: new Date('2026-11-30T10:00:00.000Z'),
    severity: IncidentSeverity.LOW,
    status: IncidentStatus.RESOLVED,
    incidentStudents: [
      {
        studentId: 'student-3',
        classId: 'class-11',
        classAtIncident: classes[1],
      },
    ],
  },
  {
    id: 'incident-repeated',
    date: new Date('2026-12-10T10:00:00.000Z'),
    severity: IncidentSeverity.LOW,
    status: IncidentStatus.PENDING,
    incidentStudents: [
      {
        studentId: 'student-1',
        classId: 'class-10',
        classAtIncident: classes[0],
      },
    ],
  },
];

describe('ReportService', () => {
  let service: ReportService;

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T12:00:00.000Z'));

    prismaMock.incident.findMany.mockResolvedValue(incidents);
    prismaMock.student.count.mockResolvedValue(4);
    prismaMock.classGroup.findMany.mockResolvedValue(classes);
    prismaMock.measure.findMany.mockResolvedValue([
      {
        state: MeasureState.PENDING,
        dueDate: new Date('2026-12-11T00:00:00.000Z'),
        dateOfFulfillment: null,
      },
      {
        state: MeasureState.FULFILLED,
        dueDate: new Date('2026-12-09T00:00:00.000Z'),
        dateOfFulfillment: new Date('2026-12-10T00:00:00.000Z'),
      },
    ]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<ReportService>(ReportService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('aggregates incidents, students, measures and classes', async () => {
    const resumo = await service.getSummary();

    expect(prismaMock.incident.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { canceled: false } }),
    );

    expect(resumo.generatedAt).toBe('2026-12-13T12:00:00.000Z');
    expect(resumo.academicYear).toBe('2026/2027');
    expect(resumo.incidents.total).toBe(3);
    expect(resumo.incidents.resolved).toBe(1);
    expect(resumo.incidents.pending).toBe(2);
    expect(resumo.incidents.rejected).toBe(0);
    expect(resumo.incidents.last30Days).toBe(3);
    expect(resumo.incidents.previous30Days).toBe(0);
    expect(resumo.incidents.changePercentage).toBeNull();

    expect(resumo.incidents.severityDistribution).toEqual([
      { severity: IncidentSeverity.LOW, count: 2, percentage: 66.7 },
      { severity: IncidentSeverity.MEDIUM, count: 1, percentage: 33.3 },
      { severity: IncidentSeverity.HIGH, count: 0, percentage: 0 },
    ]);

    expect(resumo.students.total).toBe(4);
    expect(resumo.students.withRecurrence).toBe(1);
    expect(resumo.students.recurrenceRate).toBe(25);

    expect(resumo.measures.total).toBe(2);
    expect(resumo.measures.fulfilled).toBe(1);
    expect(resumo.measures.pending).toBe(1);
    expect(resumo.measures.overdue).toBe(1);
    expect(resumo.measures.complianceRate).toBe(50);

    expect(resumo.classes).toEqual([
      {
        id: 'class-10',
        name: '10.ª I1',
        grade: '10.ª',
        course: 'Informática',
        shift: 'Manhã',
        studentCount: 2,
        incidentCount: 2,
        openIncidentCount: 2,
      },
      {
        id: 'class-11',
        name: '11.ª I1',
        grade: '11.ª',
        course: 'Informática',
        shift: 'Tarde',
        studentCount: 1,
        incidentCount: 1,
        openIncidentCount: 0,
      },
      {
        id: 'class-management',
        name: '1.º Ano G1',
        grade: '1.º Ano',
        course: 'Gestão',
        shift: 'Noite',
        studentCount: 1,
        incidentCount: 0,
        openIncidentCount: 0,
      },
    ]);

    expect(resumo.incidents.topClass).toEqual({
      id: 'class-10',
      name: '10.ª I1',
      grade: '10.ª',
      course: 'Informática',
      shift: 'Manhã',
      studentCount: 2,
      incidentCount: 2,
      openIncidentCount: 2,
      academicYear: '2026/2027',
    });
  });

  it('calculates the variation against the previous 30 days', async () => {
    prismaMock.incident.findMany.mockResolvedValue([
      ...incidents,
      {
        id: 'incident-previous',
        date: new Date('2026-10-30T10:00:00.000Z'),
        severity: IncidentSeverity.HIGH,
        status: IncidentStatus.REJECTED,
        incidentStudents: [],
      },
    ]);

    const resumo = await service.getSummary();

    expect(resumo.incidents.total).toBe(4);
    expect(resumo.incidents.last30Days).toBe(3);
    expect(resumo.incidents.previous30Days).toBe(1);
    expect(resumo.incidents.changePercentage).toBe(200);
    expect(resumo.incidents.rejected).toBe(1);
  });

  it('returns zeroed indicators when there is no data', async () => {
    prismaMock.incident.findMany.mockResolvedValue([]);
    prismaMock.student.count.mockResolvedValue(0);
    prismaMock.classGroup.findMany.mockResolvedValue([]);
    prismaMock.measure.findMany.mockResolvedValue([]);

    const resumo = await service.getSummary();

    expect(resumo.incidents.total).toBe(0);
    expect(resumo.incidents.topClass).toBeNull();
    expect(resumo.academicYear).toBeNull();
    expect(resumo.students.recurrenceRate).toBe(0);
    expect(resumo.measures.complianceRate).toBe(0);
    expect(resumo.classes).toEqual([]);
    expect(
      resumo.incidents.severityDistribution.every(
        (item) => item.count === 0 && item.percentage === 0,
      ),
    ).toBe(true);
  });
});
