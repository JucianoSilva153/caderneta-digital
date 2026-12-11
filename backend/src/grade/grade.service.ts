import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateGradeDto } from './dto/create-grade.dto.js';
import { UpdateGradeDto } from './dto/update-grade.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  GradeResponseDto,
  PaginatedGradeResponseDto,
} from './dto/grade-response.dto.js';

@Injectable()
export class GradeService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly gradeSelect = {
    id: true,
    name: true,
    course: {
      select: {
        id: true,
        name: true,
      },
    },
  } satisfies Prisma.GradeSelect;

  async createGrade(createGradeDto: CreateGradeDto): Promise<GradeResponseDto> {
    try {
      return await this.prisma.grade.create({
        data: {
          name: createGradeDto.name,
          course: {
            connect: {
              id: createGradeDto.courseId,
            },
          },
        },
        select: this.gradeSelect,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe uma classe com esse nome no curso selecionado. Escolha outro nome.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException('Curso não encontrado.');
        }
      }

      throw error;
    }
  }

  async getAllGrades(
    page: number,
    limit: number,
  ): Promise<PaginatedGradeResponseDto> {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'A página deve ser um inteiro maior que zero.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 15) {
      throw new BadRequestException('O limite deve estar entre 1 e 15.');
    }

    const skip = (page - 1) * limit;

    const [grades, total] = await Promise.all([
      this.prisma.grade.findMany({
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        select: this.gradeSelect,
      }),
      this.prisma.grade.count(),
    ]);

    return {
      data: grades,
      page,
      limit,
      total,
    };
  }

  async updateGrade(
    id: string,
    updateGradeDto: UpdateGradeDto,
  ): Promise<GradeResponseDto> {
    if (Object.keys(updateGradeDto).length === 0) {
      throw new BadRequestException(
        'Informe pelo menos um campo da classe para atualizar.',
      );
    }

    try {
      return await this.prisma.grade.update({
        where: { id },
        data: {
          ...(updateGradeDto.name !== undefined
            ? { name: updateGradeDto.name }
            : {}),
          ...(updateGradeDto.courseId !== undefined
            ? { course: { connect: { id: updateGradeDto.courseId } } }
            : {}),
        },
        select: this.gradeSelect,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe uma classe com esse nome no curso selecionado. Escolha outro nome.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException(
            updateGradeDto.courseId
              ? 'Classe ou curso não encontrado. Verifique os IDs informados.'
              : 'Classe não encontrada. Verifique se o ID da classe está correto.',
          );
        }
      }

      throw error;
    }
  }

  async removeGrade(id: string): Promise<void> {
    try {
      await this.prisma.grade.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(
            'Classe não encontrada. Verifique se o ID da classe está correto.',
          );
        }

        if (error.code === 'P2003') {
          throw new ConflictException(
            'Não é possível remover a classe porque existem turmas associadas. Remova as turmas associadas antes de remover a classe.',
          );
        }
      }

      throw error;
    }
  }
}
