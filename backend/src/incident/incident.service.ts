import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  CancelIncidentDto,
  CreateIncidentDto,
  QueryIncidentDto,
} from './dto/incident.dto.js';

const INCLUDE_OCORRENCIA = {
  incidentStudents: {
    include: {
      student: {
        select: { id: true, name: true, processNumber: true },
      },
      classAtIncident: { select: { id: true, name: true } },
    },
  },
  witnesses: true,
  registeredByUser: { select: { id: true, name: true } },
} as const;

/** Módulo 3 — ocorrências (RF-10 a RF-13). */
@Injectable()
export class IncidentService {
  constructor(private readonly prisma: PrismaService) {}

  async list(filtros: QueryIncidentDto) {
    const where: Prisma.IncidentWhereInput = { canceled: false };

    const alunos: Prisma.IncidentStudentWhereInput = {};
    if (filtros.classId) alunos.classId = filtros.classId;
    if (filtros.studentId) alunos.studentId = filtros.studentId;
    if (Object.keys(alunos).length > 0) {
      where.incidentStudents = { some: alunos };
    }

    if (filtros.severity) where.severity = filtros.severity;
    if (filtros.status) where.status = filtros.status;

    if (filtros.from || filtros.to) {
      where.date = {
        ...(filtros.from ? { gte: new Date(`${filtros.from}T00:00:00.000Z`) } : {}),
        ...(filtros.to ? { lte: new Date(`${filtros.to}T23:59:59.999Z`) } : {}),
      };
    }

    return this.prisma.incident.findMany({
      where,
      orderBy: [{ date: 'desc' }, { updatedAt: 'desc' }],
      include: INCLUDE_OCORRENCIA,
    });
  }

  async findOne(id: string) {
    const ocorrencia = await this.prisma.incident.findUnique({
      where: { id },
      include: INCLUDE_OCORRENCIA,
    });

    if (!ocorrencia) {
      throw new NotFoundException('A ocorrência indicada não existe.');
    }

    return ocorrencia;
  }

  async create(dto: CreateIncidentDto, registeredBy: string) {
    const ids = [...new Set(dto.students.map((item) => item.studentId))];

    const alunos = await this.prisma.student.findMany({
      where: { id: { in: ids } },
      select: { id: true, classId: true },
    });

    if (alunos.length !== ids.length) {
      throw new NotFoundException(
        'Um ou mais alunos indicados não existem. Atualize a lista e tente novamente.',
      );
    }

    const turmaPorAluno = new Map(
      alunos.map((aluno) => [aluno.id, aluno.classId]),
    );

    if (dto.date && new Date(dto.date) > new Date()) {
      throw new BadRequestException(
        'A data da ocorrência não pode estar no futuro.',
      );
    }

    return this.prisma.incident.create({
      data: {
        description: dto.description.trim(),
        local: dto.local.trim(),
        severity: dto.severity,
        status: 'PENDING',
        date: dto.date ? new Date(dto.date) : new Date(),
        registeredBy,
        incidentStudents: {
          create: dto.students.map((item) => ({
            studentId: item.studentId,
            classId: turmaPorAluno.get(item.studentId) as string,
            role: item.role,
          })),
        },
        ...(dto.witnesses?.length
          ? {
              witnesses: {
                create: dto.witnesses.map((testemunha) => ({
                  name: testemunha.name.trim(),
                  bond: testemunha.bond,
                })),
              },
            }
          : {}),
      },
      include: INCLUDE_OCORRENCIA,
    });
  }

  async cancel(id: string, dto: CancelIncidentDto, canceledBy: string) {
    const ocorrencia = await this.prisma.incident.findUnique({
      where: { id },
      select: { id: true, canceled: true },
    });

    if (!ocorrencia) {
      throw new NotFoundException('A ocorrência indicada não existe.');
    }

    if (ocorrencia.canceled) {
      throw new BadRequestException('Esta ocorrência já está anulada.');
    }

    return this.prisma.incident.update({
      where: { id },
      data: {
        canceled: true,
        canceledReason: dto.reason.trim(),
        canceledBy,
        canceledAt: new Date(),
      },
      include: INCLUDE_OCORRENCIA,
    });
  }
}
