import { Injectable, ConflictException } from '@nestjs/common';
import { CreateClassDto } from './dto/create-class-group.dto.js';
import { UpdateClassDto } from './dto/update-class-group.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { ClassResponseDto } from './dto/class-group-response.dto.js';

@Injectable()
export class ClassService {
  constructor(private readonly prisma: PrismaService) {}

  async createClass(createClassDto: CreateClassDto) {
    try {
      return await this.prisma.classGroup.create({
        data: {
          name: createClassDto.name,
          academicYear: createClassDto.academicYear,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Já existe uma turma com esse nome');
        }
      }

      throw error;
    }
  }

  async getAllClasses(): Promise<ClassResponseDto[]> {
    const classes = this.prisma.classGroup.findMany({
      select: {
        id: true,
        name: true,
        academicYear: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return classes;
  }

  async updateClass(id: string, updateClassDto: UpdateClassDto) {
    try {
      return await this.prisma.classGroup.update({
        where: {
          id: id,
        },
        data: {
          name: updateClassDto.name,
          academicYear: updateClassDto.academicYear,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Já existe uma turma com esse nome');
        }
      }

      throw error;
    }
  }

  async removeClass(id: string) {
    try {
      await this.prisma.classGroup.delete({
        where: {
          id: id,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P0025') {
          throw new ConflictException('Turma não encontrada');
        }
      }

      throw error;
    }
  }
}
