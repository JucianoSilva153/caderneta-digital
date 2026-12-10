import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { AcademicService } from './academic.service.js';
import {
  CreateClassDto,
  CreateCourseDto,
  CreateGradeDto,
  CreateShiftDto,
  UpdateClassDto,
  UpdateCourseDto,
  UpdateGradeDto,
  UpdateShiftDto,
} from './dto/academic.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';

const LEITURA = [UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE];
const ESCRITA = [UserType.ADMIN, UserType.COORDINATOR];

/** Estrutura escolar. Leitura aberta aos três perfis; escrita só a ADMIN e COORDINATOR. */
@Controller()
export class AcademicController {
  constructor(private readonly academicService: AcademicService) {}

  // ── Turnos ────────────────────────────────────────────────────────────────

  @Get('shifts')
  @Profile(...LEITURA)
  listShifts() {
    return this.academicService.listShifts();
  }

  @Post('shifts')
  @Profile(...ESCRITA)
  @HttpCode(HttpStatus.CREATED)
  createShift(@Body() dto: CreateShiftDto) {
    return this.academicService.createShift(dto);
  }

  @Patch('shifts/:id')
  @Profile(...ESCRITA)
  updateShift(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateShiftDto,
  ) {
    return this.academicService.updateShift(id, dto);
  }

  @Delete('shifts/:id')
  @Profile(...ESCRITA)
  removeShift(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.academicService.removeShift(id);
  }

  // ── Cursos ────────────────────────────────────────────────────────────────

  @Get('courses')
  @Profile(...LEITURA)
  listCourses() {
    return this.academicService.listCourses();
  }

  @Post('courses')
  @Profile(...ESCRITA)
  @HttpCode(HttpStatus.CREATED)
  createCourse(@Body() dto: CreateCourseDto) {
    return this.academicService.createCourse(dto);
  }

  @Patch('courses/:id')
  @Profile(...ESCRITA)
  updateCourse(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.academicService.updateCourse(id, dto);
  }

  @Delete('courses/:id')
  @Profile(...ESCRITA)
  removeCourse(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.academicService.removeCourse(id);
  }

  // ── Classes ───────────────────────────────────────────────────────────────

  @Get('grades')
  @Profile(...LEITURA)
  listGrades() {
    return this.academicService.listGrades();
  }

  @Post('grades')
  @Profile(...ESCRITA)
  @HttpCode(HttpStatus.CREATED)
  createGrade(@Body() dto: CreateGradeDto) {
    return this.academicService.createGrade(dto);
  }

  @Patch('grades/:id')
  @Profile(...ESCRITA)
  updateGrade(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateGradeDto,
  ) {
    return this.academicService.updateGrade(id, dto);
  }

  @Delete('grades/:id')
  @Profile(...ESCRITA)
  removeGrade(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.academicService.removeGrade(id);
  }

  // ── Turmas ────────────────────────────────────────────────────────────────

  @Get('classes')
  @Profile(...LEITURA)
  listClasses() {
    return this.academicService.listClasses();
  }

  @Post('classes')
  @Profile(...ESCRITA)
  @HttpCode(HttpStatus.CREATED)
  createClass(@Body() dto: CreateClassDto) {
    return this.academicService.createClass(dto);
  }

  @Patch('classes/:id')
  @Profile(...ESCRITA)
  updateClass(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateClassDto,
  ) {
    return this.academicService.updateClass(id, dto);
  }

  @Delete('classes/:id')
  @Profile(...ESCRITA)
  removeClass(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.academicService.removeClass(id);
  }
}
