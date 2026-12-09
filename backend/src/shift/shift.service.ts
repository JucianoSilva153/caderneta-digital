import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateShiftDto } from './dto/create-shift.dto.js';
import { UpdateShiftDto } from './dto/update-shift.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ShiftResponseDto } from './dto/shift-response.dto.js';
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
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Já existe um turno com esse nome');
        }
      }

      throw error;
    }
  }

  async getAllShifts(): Promise<ShiftResponseDto[]> {
    const shifts = await this.prisma.shift.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return shifts;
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
          throw new ConflictException('Já existe um turno com esse nome');
        }

        if (error.code === 'P2025') {
          throw new NotFoundException('Turno não encontrado');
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
            'Não é possível remover o turno porque existem turmas associadas',
          );
        }
      }
      throw error;
    }
  }
}
