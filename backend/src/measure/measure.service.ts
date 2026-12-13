import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateMeasureDto } from './dto/create-measure.dto.js';
import { FindMeasuresQueryDto } from './dto/find-measures-query.dto.js';
import { UpdateMeasureDto } from './dto/update-measure.dto.js';
import { MeasureState, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const measureInclude = {
  user: {
    select: { id: true, name: true },
  },
  incidentStudent: {
    select: {
      student: {
        select: { id: true, name: true, processNumber: true },
      },
      incident: {
        select: { id: true, description: true, date: true, local: true },
      },
      classAtIncident: {
        select: { id: true, name: true },
      },
    },
  },
  measureAudits: {
    orderBy: { changedAt: 'asc' },
    include: {
      actor: {
        select: { id: true, name: true },
      },
    },
  },
} satisfies Prisma.MeasureInclude;

type MeasureWithRelations = Prisma.MeasureGetPayload<{
  include: typeof measureInclude;
}>;

function withOverdueFlag(measure: MeasureWithRelations, now: Date) {
  return {
    ...measure,
    isOverdue:
      measure.state !== MeasureState.FULFILLED &&
      measure.dueDate !== null &&
      measure.dueDate.getTime() < now.getTime(),
  };
}

@Injectable()
export class MeasureService {
  constructor(private readonly prisma: PrismaService) {}

  async createMeasure(
    createMeasureDto: CreateMeasureDto,
    registeredBy: string,
  ) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const incidentStudent = await transaction.incidentStudent.findUnique({
          where: {
            incidentId_studentId: {
              incidentId: createMeasureDto.incidentId,
              studentId: createMeasureDto.studentId,
            },
          },
          select: { id: true },
        });

        if (!incidentStudent) {
          throw new BadRequestException(
            'O aluno deve estar associado à ocorrência antes de registar uma medida.',
          );
        }

        const measure = await transaction.measure.create({
          data: {
            description: createMeasureDto.description,
            observation: createMeasureDto.observation,
            dueDate: createMeasureDto.dueDate
              ? new Date(createMeasureDto.dueDate)
              : undefined,
            state: MeasureState.PENDING,
            incidentStudent: {
              connect: {
                incidentId_studentId: {
                  incidentId: createMeasureDto.incidentId,
                  studentId: createMeasureDto.studentId,
                },
              },
            },
            user: { connect: { id: registeredBy } },
          },
          select: { id: true },
        });

        await transaction.measureAudit.create({
          data: {
            measureId: measure.id,
            actorId: registeredBy,
            previousState: null,
            newState: MeasureState.PENDING,
          },
        });

        const createdMeasure = await transaction.measure.findUniqueOrThrow({
          where: { id: measure.id },
          include: measureInclude,
        });

        return withOverdueFlag(createdMeasure, new Date());
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Já existe uma medida registada para este aluno e ocorrência.',
          );
        }
      }

      throw error;
    }
  }

  async getMeasures(query: FindMeasuresQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'A página deve ser um inteiro maior que zero.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException('O limite deve estar entre 1 e 100.');
    }

    const where: Prisma.MeasureWhereInput = {};

    if (query.studentId || query.incidentId) {
      where.incidentStudent = {
        ...(query.studentId ? { studentId: query.studentId } : {}),
        ...(query.incidentId ? { incidentId: query.incidentId } : {}),
      };
    }

    if (query.state) {
      where.state = query.state;
    }

    const now = new Date();
    const skip = (page - 1) * limit;
    const [measures, total] = await Promise.all([
      this.prisma.measure.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: measureInclude,
      }),
      this.prisma.measure.count({ where }),
    ]);

    return {
      data: measures.map((measure) => withOverdueFlag(measure, now)),
      total,
      page,
      limit,
    };
  }

  async getOverdueMeasureCount(): Promise<{ count: number }> {
    const now = new Date();
    const count = await this.prisma.measure.count({
      where: {
        state: { not: MeasureState.FULFILLED },
        dueDate: { lt: now },
      },
    });

    return { count };
  }

  async findMeasure(id: string) {
    const measure = await this.prisma.measure.findUnique({
      where: { id },
      include: measureInclude,
    });

    if (!measure) {
      throw new NotFoundException('Medida não encontrada.');
    }

    return withOverdueFlag(measure, new Date());
  }

  async updateMeasureState(
    id: string,
    updateMeasureDto: UpdateMeasureDto,
    actorId: string,
  ) {
    return this.prisma.$transaction(async (transaction) => {
      const currentMeasure = await transaction.measure.findUnique({
        where: { id },
        select: { id: true, state: true },
      });

      if (!currentMeasure) {
        throw new NotFoundException('Medida não encontrada.');
      }

      if (currentMeasure.state !== updateMeasureDto.state) {
        const result = await transaction.measure.updateMany({
          where: { id, state: currentMeasure.state },
          data: {
            state: updateMeasureDto.state,
            dateOfFulfillment:
              updateMeasureDto.state === MeasureState.FULFILLED
                ? new Date()
                : null,
          },
        });

        if (result.count === 0) {
          throw new ConflictException(
            'A medida foi alterada por outro utilizador. Atualize os dados e tente novamente.',
          );
        }

        await transaction.measureAudit.create({
          data: {
            measureId: id,
            actorId,
            previousState: currentMeasure.state,
            newState: updateMeasureDto.state,
            reason: updateMeasureDto.reason,
          },
        });
      }

      const updatedMeasure = await transaction.measure.findUniqueOrThrow({
        where: { id },
        include: measureInclude,
      });

      return withOverdueFlag(updatedMeasure, new Date());
    });
  }
}
