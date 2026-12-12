import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateClassDto } from './dto/create-class-group.dto.js';
import { UpdateClassDto } from './dto/update-class-group.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  ClassResponseDto,
  PaginatedClassResponse,
} from './dto/class-group-response.dto.js';

const classGroupSelect = {
  id: true,
  name: true,
  academicYear: true,
  grade: { select: { id: true, name: true } },
  shift: { select: { id: true, name: true } },
  _count: { select: { students: true } },
} satisfies Prisma.ClassGroupSelect;

// Descreve o formato do registro retornado pelo banco de dados para uma turma, incluindo a contagem de alunos associados.
type ClassGroupRecord = {
  id: string;
  name: string;
  academicYear: string;
  grade: { id: string; name: string };
  shift: { id: string; name: string };
  _count: { students: number };
};

// Adapta o registro do banco de dados para o formato de resposta da API
const toClassResponse = ({
  _count,
  ...classGroup
}: ClassGroupRecord): ClassResponseDto => ({
  ...classGroup,
  studentCount: _count.students,
});

@Injectable()
export class ClassService {
  constructor(private readonly prisma: PrismaService) {}

  async createClass(createClassDto: CreateClassDto) {
    try {
      const classGroup = await this.prisma.classGroup.create({
        data: {
          name: createClassDto.name,
          academicYear: createClassDto.academicYear,
          grade: { connect: { id: createClassDto.gradeId } },
          shift: { connect: { id: createClassDto.shiftId } },
        },
        select: classGroupSelect,
      });

      return toClassResponse(classGroup);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe uma turma com a mesma combinação de nome, ano letivo, classe e turno.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException('Classe ou turno não encontrado.');
        }
      }

      throw error;
    }
  }

  async getAllClasses(
    page: number,
    limit: number,
  ): Promise<PaginatedClassResponse> {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'A página deve ser um inteiro maior que zero.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException('O limite deve estar entre 1 e 100.');
    }

    const skip = (page - 1) * limit;

    const [classes, total] = await Promise.all([
      this.prisma.classGroup.findMany({
        skip,
        take: limit,
        select: {
          ...classGroupSelect,
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.classGroup.count(),
    ]);

    return {
      data: classes.map(toClassResponse),
      total,
      page,
      limit,
    };
  }

  async updateClass(
    id: string,
    updateClassDto: UpdateClassDto,
  ): Promise<ClassResponseDto> {
    if (Object.keys(updateClassDto).length === 0) {
      throw new BadRequestException(
        'Informe pelo menos um campo da turma para atualizar.',
      );
    }

    const data: Prisma.ClassGroupUpdateInput = {};
    if (updateClassDto.name !== undefined) {
      data.name = updateClassDto.name;
    }
    if (updateClassDto.academicYear !== undefined) {
      data.academicYear = updateClassDto.academicYear;
    }
    if (updateClassDto.gradeId !== undefined) {
      data.grade = { connect: { id: updateClassDto.gradeId } };
    }
    if (updateClassDto.shiftId !== undefined) {
      data.shift = { connect: { id: updateClassDto.shiftId } };
    }

    try {
      const classGroup = await this.prisma.classGroup.update({
        where: { id },
        data,
        select: classGroupSelect,
      });

      return toClassResponse(classGroup);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe uma turma com a mesma combinação de nome, ano letivo, classe e turno.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException('Turma, classe ou turno não encontrado.');
        }
      }

      throw error;
    }
  }

  async removeClass(id: string): Promise<void> {
    try {
      await this.prisma.classGroup.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Turma não encontrada.');
        }

        if (error.code === 'P2003') {
          const studentCount = await this.prisma.student.count({
            where: { classId: id },
          });

          if (studentCount > 0) {
            const studentLabel =
              studentCount === 1
                ? '1 aluno associado'
                : `${studentCount} alunos associados`;
            throw new ConflictException(
              `Não é possível remover a turma porque existem ${studentLabel}.`,
            );
          }

          throw new ConflictException(
            'Não é possível remover a turma porque existem outros registos associados.',
          );
        }
      }

      throw error;
    }
  }
}
