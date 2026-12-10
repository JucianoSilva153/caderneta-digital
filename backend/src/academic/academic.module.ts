import { Module } from '@nestjs/common';
import { AcademicController } from './academic.controller.js';
import { AcademicService } from './academic.service.js';
import { StudentController } from './student.controller.js';
import { StudentService } from './student.service.js';

/** Módulo 2 — turmas e alunos (RF-04 a RF-09). */
@Module({
  controllers: [AcademicController, StudentController],
  providers: [AcademicService, StudentService],
  exports: [AcademicService, StudentService],
})
export class AcademicModule {}
