import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CourseResponseDto,
  PaginatedCourseResponseDto,
} from './dto/course-response.dto.js';

@Injectable()
export class CourseService {
  constructor(private readonly prisma: PrismaService) {}

  async createCourse(
    createCourseDto: CreateCourseDto,
  ): Promise<CourseResponseDto> {
    try {
      return await this.prisma.course.create({
        data: {
          name: createCourseDto.name,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Já existe um curso com esse nome');
        }
      }

      throw error;
    }
  }

  async getAllCourses(
    page: number,
    limit: number,
  ): Promise<PaginatedCourseResponseDto> {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'A página deve ser um inteiro maior que zero.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
      throw new BadRequestException('O limite deve estar entre 1 e 10.');
    }

    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.course.count(),
    ]);

    return {
      data: courses,
      total,
      page,
      limit,
    };
  }

  async updateCourse(
    id: string,
    updateCourseDto: UpdateCourseDto,
  ): Promise<CourseResponseDto> {
    if (Object.keys(updateCourseDto).length === 0) {
      throw new BadRequestException(
        'Informe pelo menos um campo do curso para atualizar.',
      );
    }

    try {
      return await this.prisma.course.update({
        where: { id },
        data: {
          name: updateCourseDto.name,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe um curso com esse nome. Escolha outro nome.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException(
            'Curso não encontrado. Verifique se o ID do curso está correto.',
          );
        }
      }

      throw error;
    }
  }

  async removeCourse(id: string): Promise<void> {
    try {
      await this.prisma.course.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(
            'Curso não encontrado. Verifique se o ID do curso está correto.',
          );
        }

        if (error.code === 'P2003') {
          throw new ConflictException(
            'Não é possível remover o curso porque existem classes associadas. Remova as classes associadas antes de remover o curso.',
          );
        }
      }

      throw error;
    }
  }
}
