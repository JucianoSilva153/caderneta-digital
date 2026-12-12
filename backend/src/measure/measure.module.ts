import { Module } from '@nestjs/common';
import { MeasureService } from './measure.service.js';
import { MeasureController } from './measure.controller.js';

@Module({
  controllers: [MeasureController],
  providers: [MeasureService],
})
export class MeasureModule {}
