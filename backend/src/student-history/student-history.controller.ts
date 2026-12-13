import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { StudentHistoryService } from './student-history.service.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import { StudentHistoryResponseDto } from './dto/student-history-response.dto.js';

@Controller('students')
export class StudentHistoryController {
  constructor(private readonly studentHistoryService: StudentHistoryService) {}

  @Get(':studentId/history')
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  async getHistory(
    @Param('studentId', ParseUUIDPipe) studentId: string,
  ): Promise<StudentHistoryResponseDto> {
    return this.studentHistoryService.getStudentTimeline(studentId);
  }
}
