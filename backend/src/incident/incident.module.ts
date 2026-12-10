import { Module } from '@nestjs/common';
import { IncidentController } from './incident.controller.js';
import { IncidentService } from './incident.service.js';

/** Módulo 3 — ocorrências (RF-10 a RF-13). */
@Module({
  controllers: [IncidentController],
  providers: [IncidentService],
  exports: [IncidentService],
})
export class IncidentModule {}
