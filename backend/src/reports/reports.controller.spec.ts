import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserType } from '../../generated/prisma/enums.js';
import { PROFILES_KEY } from '../security/jwt/decorators/profiles.decorator.js';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

const reportsServiceMock = {
  getClassReport: vi.fn(),
};

describe('ReportsController', () => {
  let controller: ReportsController;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new ReportsController(
      reportsServiceMock as unknown as ReportsService,
    );
  });

  it('passes the requested report period to the service', async () => {
    const query = { fromDate: '2026-10-01', toDate: '2026-12-31' };
    const response = { classes: [], totals: {}, period: {}, generatedAt: '' };
    reportsServiceMock.getClassReport.mockResolvedValue(response);

    await expect(controller.getClassReport(query)).resolves.toBe(response);
    expect(reportsServiceMock.getClassReport).toHaveBeenCalledWith(query);
  });

  it('restricts report access to admins and coordinators', () => {
    expect(
      Reflect.getMetadata(
        PROFILES_KEY,
        ReportsController.prototype.getClassReport,
      ),
    ).toEqual([UserType.ADMIN, UserType.COORDINATOR]);
  });
});
