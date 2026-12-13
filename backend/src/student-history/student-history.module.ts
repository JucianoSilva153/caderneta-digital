import { Module } from '@nestjs/common';
import { StudentHistoryService } from './student-history.service.js';
import { StudentHistoryController } from './student-history.controller.js';

@Module({
  controllers: [StudentHistoryController],
  providers: [StudentHistoryService],
})
export class StudentHistoryModule {}
