import { Module } from '@nestjs/common';
import { ClassService } from './class-group.service.js';
import { ClassController } from './class-group.controller.js';

@Module({
  controllers: [ClassController],
  providers: [ClassService],
})
export class ClassModule {}
