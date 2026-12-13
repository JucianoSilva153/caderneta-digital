import { Controller, Get, Query } from '@nestjs/common';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import { ClassReportQueryDto } from './dto/class-report-query.dto.js';
import type { ClassReportResponseDto } from './dto/class-report-response.dto.js';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('classes')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  getClassReport(
    @Query() query: ClassReportQueryDto,
  ): Promise<ClassReportResponseDto> {
    return this.reportsService.getClassReport(query);
  }
}
