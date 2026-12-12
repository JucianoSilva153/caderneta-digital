import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReportController } from './report.controller.js';
import { ReportService } from './report.service.js';

const reportServiceMock = {
  getSummary: vi.fn(),
};

describe('ReportController', () => {
  let controller: ReportController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportController],
      providers: [{ provide: ReportService, useValue: reportServiceMock }],
    }).compile();

    controller = module.get<ReportController>(ReportController);
  });

  it('returns the summary provided by the service', async () => {
    const resumo = { incidents: { total: 3 } };
    reportServiceMock.getSummary.mockResolvedValue(resumo);

    await expect(controller.getSummary()).resolves.toBe(resumo);
    expect(reportServiceMock.getSummary).toHaveBeenCalledTimes(1);
  });
});
