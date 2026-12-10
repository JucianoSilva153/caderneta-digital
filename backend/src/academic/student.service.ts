import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CreateStudentDto,
  UpdateStudentDto,
} from './dto/academic.dto.js';
import { traduzirErroPrisma } from './prisma-errors.js';

const INCLUDE_TURMA = {
  class: {
    select: {
      id: true,
      name: true,
      academicYear: true,
      grade: { select: { name: true, course: { select: { name: true } } } },
      shift: { select: { name: true } },
    },
  },
} as const;

/** Alunos: registo, listagem e pesquisa por nome ou processo (RF-08, RF-09). */
@Injectable()
export class StudentService {
  constructor(private readonly prisma: PrismaService) {}

  list(filtros: { search?: string; classId?: string }) {
    const search = filtros.search?.trim();
    const where = {
      ...(filtros.classId ? { classId: filtros.classId } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' as const } },
              {
                processNumber: {
                  contains: search,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };

    return this.prisma.student.findMany({
      where,
      orderBy: { name: 'asc' },
      include: INCLUDE_TURMA,
    });
  }

  async findOne(id: string) {
    const aluno = await this.prisma.student.findUnique({
      where: { id },
      include: INCLUDE_TURMA,
    });
    if (!aluno) {
      throw new NotFoundException('O aluno indicado não existe.');
    }
    return aluno;
  }

  async create(dto: CreateStudentDto) {
    try {
      return await this.prisma.student.create({
        data: {
          name: dto.name.trim(),
          processNumber: dto.processNumber.trim(),
          birthYear: dto.birthYear,
          classId: dto.classId,
        },
        include: INCLUDE_TURMA,
      });
    } catch (error) {
      traduzirErroPrisma(error, 'aluno');
    }
  }

  async update(id: string, dto: UpdateStudentDto) {
    try {
      return await this.prisma.student.update({
        where: { id },
        data: {
          name: dto.name?.trim(),
          processNumber: dto.processNumber?.trim(),
          birthYear: dto.birthYear,
          classId: dto.classId,
        },
        include: INCLUDE_TURMA,
      });
    } catch (error) {
      traduzirErroPrisma(error, 'aluno');
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.student.delete({ where: { id } });
      return { id, removido: true };
    } catch (error) {
      traduzirErroPrisma(error, 'aluno');
    }
  }
}
