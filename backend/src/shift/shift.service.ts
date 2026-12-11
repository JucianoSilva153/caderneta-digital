import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateShiftDto } from './dto/create-shift.dto.js';
import { UpdateShiftDto } from './dto/update-shift.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  PaginatedShiftResponseDto,
  ShiftResponseDto,
} from './dto/shift-response.dto.js';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class ShiftService {
  constructor(private readonly prisma: PrismaService) {}

  async createShift(createShiftDto: CreateShiftDto): Promise<ShiftResponseDto> {
    try {
      return await this.prisma.shift.create({
        data: {
          name: createShiftDto.name,
        },
        select: {
          id: true,
          name: true,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe um turno com esse nome.  Escolha outro nome para o turno.',
          );
        }
      }

      throw error;
    }
  }

  async getAllShifts(
    page: number,
    limit: number,
  ): Promise<PaginatedShiftResponseDto> {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'A página deve ser um inteiro maior que zero.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 15) {
      throw new BadRequestException('O limite deve estar entre 1 e 15.');
    }

    const skip = (page - 1) * limit;
    const [shifts, total] = await Promise.all([
      await this.prisma.shift.findMany({
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
        },
      }),
      this.prisma.shift.count(),
    ]);

    return {
      data: shifts,
      page,
      limit,
      total,
    };
  }

  async updateShift(
    id: string,
    updateShiftDto: UpdateShiftDto,
  ): Promise<ShiftResponseDto> {
    try {
      return await this.prisma.shift.update({
        where: {
          id: id,
        },
        data: {
          name: updateShiftDto.name,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe um turno com esse nome. Escolha outro nome para o turno.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException(
            'Turno não encontrado. Verifique se o ID do turno está correto.',
          );
        }
      }

      throw error;
    }
  }

  async removeShift(id: string): Promise<void> {
    try {
      await this.prisma.shift.delete({
        where: {
          id: id,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Turno não encontrado');
        }

        if (error.code === 'P2003') {
          throw new ConflictException(
            'Não é possível remover o turno porque existem turmas associadas. Remova as turmas associadas antes de remover o turno.',
          );
        }
      }
      throw error;
    }
  }
}
