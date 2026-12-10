import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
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
import { traduzirErroPrisma } from './prisma-errors.js';

/** Estrutura escolar: turnos, cursos, classes e turmas (RF-04 a RF-07). */
@Injectable()
export class AcademicService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Turnos ────────────────────────────────────────────────────────────────

  listShifts() {
    return this.prisma.shift.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { classes: true } } },
    });
  }

  async createShift(dto: CreateShiftDto) {
    try {
      return await this.prisma.shift.create({
        data: { name: dto.name.trim() },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'turno');
    }
  }

  async updateShift(id: string, dto: UpdateShiftDto) {
    try {
      return await this.prisma.shift.update({
        where: { id },
        data: { name: dto.name?.trim() },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'turno');
    }
  }

  async removeShift(id: string) {
    try {
      await this.prisma.shift.delete({ where: { id } });
      return { id, removido: true };
    } catch (error) {
      traduzirErroPrisma(error, 'turno');
    }
  }

  // ── Cursos ────────────────────────────────────────────────────────────────

  listCourses() {
    return this.prisma.course.findMany({
      orderBy: { name: 'asc' },
      include: {
        grades: {
          orderBy: { name: 'asc' },
          include: { _count: { select: { classes: true } } },
        },
      },
    });
  }

  async createCourse(dto: CreateCourseDto) {
    try {
      return await this.prisma.course.create({
        data: { name: dto.name.trim() },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'curso');
    }
  }

  async updateCourse(id: string, dto: UpdateCourseDto) {
    try {
      return await this.prisma.course.update({
        where: { id },
        data: { name: dto.name?.trim() },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'curso');
    }
  }

  async removeCourse(id: string) {
    try {
      await this.prisma.course.delete({ where: { id } });
      return { id, removido: true };
    } catch (error) {
      traduzirErroPrisma(error, 'curso');
    }
  }

  // ── Classes ───────────────────────────────────────────────────────────────

  listGrades() {
    return this.prisma.grade.findMany({
      orderBy: [{ course: { name: 'asc' } }, { name: 'asc' }],
      include: {
        course: { select: { id: true, name: true } },
        _count: { select: { classes: true } },
      },
    });
  }

  async createGrade(dto: CreateGradeDto) {
    try {
      return await this.prisma.grade.create({
        data: { name: dto.name.trim(), courseId: dto.courseId },
        include: { course: { select: { id: true, name: true } } },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'classe');
    }
  }

  async updateGrade(id: string, dto: UpdateGradeDto) {
    try {
      return await this.prisma.grade.update({
        where: { id },
        data: { name: dto.name?.trim(), courseId: dto.courseId },
        include: { course: { select: { id: true, name: true } } },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'classe');
    }
  }

  async removeGrade(id: string) {
    try {
      await this.prisma.grade.delete({ where: { id } });
      return { id, removido: true };
    } catch (error) {
      traduzirErroPrisma(error, 'classe');
    }
  }

  // ── Turmas ────────────────────────────────────────────────────────────────

  listClasses() {
    return this.prisma.class.findMany({
      orderBy: [{ academicYear: 'desc' }, { name: 'asc' }],
      include: {
        grade: {
          select: {
            id: true,
            name: true,
            course: { select: { id: true, name: true } },
          },
        },
        shift: { select: { id: true, name: true } },
        _count: { select: { students: true } },
      },
    });
  }

  async createClass(dto: CreateClassDto) {
    try {
      return await this.prisma.class.create({
        data: {
          name: dto.name.trim(),
          academicYear: dto.academicYear,
          gradeId: dto.gradeId,
          shiftId: dto.shiftId,
        },
        include: {
          grade: { include: { course: { select: { id: true, name: true } } } },
          shift: true,
        },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'turma');
    }
  }

  async updateClass(id: string, dto: UpdateClassDto) {
    try {
      return await this.prisma.class.update({
        where: { id },
        data: {
          name: dto.name?.trim(),
          academicYear: dto.academicYear,
          gradeId: dto.gradeId,
          shiftId: dto.shiftId,
        },
        include: {
          grade: { include: { course: { select: { id: true, name: true } } } },
          shift: true,
        },
      });
    } catch (error) {
      traduzirErroPrisma(error, 'turma');
    }
  }

  async removeClass(id: string) {
    try {
      await this.prisma.class.delete({ where: { id } });
      return { id, removido: true };
    } catch (error) {
      traduzirErroPrisma(error, 'turma');
    }
  }
}
