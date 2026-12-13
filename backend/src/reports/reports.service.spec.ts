import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MeasureState } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ReportsService } from './reports.service.js';

const prismaMock = {
  classGroup: {
    findMany: vi.fn(),
  },
  incidentStudent: {
    findMany: vi.fn(),
  },
};

const classes = [
  {
    id: 'class-a',
    name: '10.ª I1',
    academicYear: '2026/2027',
    grade: { name: '10.ª' },
    shift: { name: 'Manhã' },
  },
  {
    id: 'class-b',
    name: '10.ª I2',
    academicYear: '2026/2027',
    grade: { name: '10.ª' },
    shift: { name: 'Manhã' },
  },
  {
    id: 'class-c',
    name: '11.ª I1',
    academicYear: '2026/2027',
    grade: { name: '11.ª' },
    shift: { name: 'Tarde' },
  },
];

describe('ReportsService', () => {
  let service: ReportsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ReportsService(prismaMock as unknown as PrismaService);
  });

  it('counts unique incidents per class and measures by state for the selected period', async () => {
    prismaMock.classGroup.findMany.mockResolvedValue(classes);
    prismaMock.incidentStudent.findMany.mockResolvedValue([
      {
        classId: 'class-a',
        incidentId: 'incident-1',
        measures: [
          { state: MeasureState.PENDING },
          { state: MeasureState.FULFILLED },
        ],
      },
      {
        classId: 'class-a',
        incidentId: 'incident-1',
        measures: [{ state: MeasureState.PENDING }],
      },
      {
        classId: 'class-b',
        incidentId: 'incident-1',
        measures: [],
      },
      {
        classId: 'class-a',
        incidentId: 'incident-2',
        measures: [{ state: MeasureState.UNFULFILLED }],
      },
    ]);

    const report = await service.getClassReport({
      fromDate: '2026-10-01',
      toDate: '2026-12-31',
    });

    expect(report.classes).toEqual([
      {
        classId: 'class-a',
        className: '10.ª I1',
        academicYear: '2026/2027',
        gradeName: '10.ª',
        shiftName: 'Manhã',
        incidentCount: 2,
        measuresByState: {
          PENDING: 2,
          FULFILLED: 1,
          UNFULFILLED: 1,
        },
      },
      {
        classId: 'class-b',
        className: '10.ª I2',
        academicYear: '2026/2027',
        gradeName: '10.ª',
        shiftName: 'Manhã',
        incidentCount: 1,
        measuresByState: {
          PENDING: 0,
          FULFILLED: 0,
          UNFULFILLED: 0,
        },
      },
      {
        classId: 'class-c',
        className: '11.ª I1',
        academicYear: '2026/2027',
        gradeName: '11.ª',
        shiftName: 'Tarde',
        incidentCount: 0,
        measuresByState: {
          PENDING: 0,
          FULFILLED: 0,
          UNFULFILLED: 0,
        },
      },
    ]);
    expect(report.totals).toEqual({
      incidentCount: 2,
      measuresByState: {
        PENDING: 2,
        FULFILLED: 1,
        UNFULFILLED: 1,
      },
    });
    expect(report.period).toEqual({
      fromDate: '2026-10-01T00:00:00.000Z',
      toDate: '2026-12-31T23:59:59.999Z',
    });
    expect(report.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(prismaMock.incidentStudent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          incident: {
            date: {
              gte: new Date('2026-10-01T00:00:00.000Z'),
              lte: new Date('2026-12-31T23:59:59.999Z'),
            },
            canceled: false,
          },
        },
      }),
    );
  });

  it('rejects a period where the start date is after the end date', async () => {
    await expect(
      service.getClassReport({
        fromDate: '2026-12-31',
        toDate: '2026-10-01',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prismaMock.classGroup.findMany).not.toHaveBeenCalled();
    expect(prismaMock.incidentStudent.findMany).not.toHaveBeenCalled();
  });
});
