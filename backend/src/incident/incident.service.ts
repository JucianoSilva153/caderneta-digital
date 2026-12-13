import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IncidentStatus, Prisma } from '../../generated/prisma/client.js';
import { CreateIncidentDto } from './dto/create-incident.dto.js';
import { CreateIncidentStudentDto } from './dto/create-incident-student.dto.js';
import { CreateWitnessDto } from './dto/create-witness.dto.js';
import { CancelIncidentDto } from './dto/cancel-incident.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { isDateString, isUUID } from 'class-validator';
import type { WitnessResponseDto } from './dto/incident-response.dto.js';

const createIncidentInclude = {
  registeredByUser: {
    select: { id: true, name: true },
  },
  incidentStudents: {
    select: {
      id: true,
      studentId: true,
      classId: true,
      role: true,
      student: {
        select: { id: true, name: true, processNumber: true },
      },
      classAtIncident: { select: { id: true, name: true } },
    },
  },
  witnesses: {
    select: { id: true, name: true, bond: true },
  },
} satisfies Prisma.IncidentInclude;

const incidentStudentInclude = {
  student: {
    select: { id: true, name: true, processNumber: true },
  },
  classAtIncident: { select: { id: true, name: true } },
} satisfies Prisma.IncidentStudentInclude;

@Injectable()
export class IncidentService {
  constructor(private readonly prisma: PrismaService) {}

  async createIncident(
    createIncidentDto: CreateIncidentDto,
    registeredBy: string,
  ) {
    const studentIds = createIncidentDto.students.map(
      (student) => student.studentId,
    );

    if (new Set(studentIds).size !== studentIds.length) {
      throw new BadRequestException(
        'O mesmo aluno não pode ser associado duas vezes à ocorrência.',
      );
    }

    // RN-02 é imposta aqui: sem alunos válidos não há ocorrência.
    const students = await this.prisma.student.findMany({
      where: { id: { in: studentIds } },
      select: { id: true, classId: true },
    });

    if (students.length !== studentIds.length) {
      throw new NotFoundException('Um ou mais alunos não foram encontrados.');
    }

    const classByStudent = new Map(
      students.map((student) => [student.id, student.classId]),
    );

    try {
      return await this.prisma.incident.create({
        data: {
          description: createIncidentDto.description,
          date: createIncidentDto.date
            ? new Date(createIncidentDto.date)
            : undefined,
          local: createIncidentDto.local,
          severity: createIncidentDto.severity,
          status: IncidentStatus.PENDING,
          registeredByUser: { connect: { id: registeredBy } },
          incidentStudents: {
            create: createIncidentDto.students.map(({ studentId, role }) => ({
              role,
              student: { connect: { id: studentId } },
              classAtIncident: {
                connect: { id: classByStudent.get(studentId) },
              },
            })),
          },
          witnesses: createIncidentDto.witnesses?.length
            ? {
                create: createIncidentDto.witnesses.map(({ name, bond }) => ({
                  name,
                  bond,
                })),
              }
            : undefined,
        },
        include: createIncidentInclude,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(
            'O utilizador autenticado, um aluno ou uma turma não foi encontrado.',
          );
        }

        if (error.code === 'P2003') {
          throw new BadRequestException(
            'Os dados da ocorrência referenciam um registo inexistente.',
          );
        }
      }

      throw error;
    }
  }

  async cancelIncident(
    incidentId: string,
    cancelIncidentDto: CancelIncidentDto,
    canceledBy: string,
  ) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: incidentId },
      select: { id: true, canceled: true },
    });

    if (!incident) {
      throw new NotFoundException('Ocorrência não encontrada.');
    }

    if (incident.canceled) {
      throw new ConflictException('A ocorrência já está anulada.');
    }

    try {
      return await this.prisma.incident.update({
        where: { id: incidentId },
        data: {
          canceled: true,
          canceledReason: cancelIncidentDto.canceledReason,
          canceledAt: new Date(),
          status: IncidentStatus.REJECTED,
          canceledByUser: { connect: { id: canceledBy } },
        },
        include: createIncidentInclude,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Ocorrência não encontrada.');
        }
      }

      throw error;
    }
  }

  async addStudentToIncident(
    incidentId: string,
    addStudentDto: CreateIncidentStudentDto,
  ) {
    const student = await this.prisma.student.findUnique({
      where: { id: addStudentDto.studentId },
      select: { id: true, classId: true },
    });

    if (!student) {
      throw new NotFoundException('Aluno não encontrado.');
    }

    try {
      return await this.prisma.incidentStudent.create({
        data: {
          role: addStudentDto.role,
          incident: { connect: { id: incidentId } },
          student: { connect: { id: student.id } },
          classAtIncident: { connect: { id: student.classId } },
        },
        include: incidentStudentInclude,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Este aluno já está associado à ocorrência.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException('Ocorrência não encontrada.');
        }

        if (error.code === 'P2003') {
          throw new BadRequestException(
            'A ocorrência, o aluno ou a turma associada não existe.',
          );
        }
      }

      throw error;
    }
  }

  async addWitnessToIncident(
    incidentId: string,
    createWitnessDto: CreateWitnessDto,
  ): Promise<WitnessResponseDto> {
    try {
      return await this.prisma.witness.create({
        data: {
          name: createWitnessDto.name,
          bond: createWitnessDto.bond,
          incident: { connect: { id: incidentId } },
        },
        select: {
          id: true,
          name: true,
          bond: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Ocorrência não encontrada.');
      }

      throw error;
    }
  }

  async removeWitnessFromIncident(
    incidentId: string,
    witnessId: string,
  ): Promise<void> {
    const result = await this.prisma.witness.deleteMany({
      where: {
        id: witnessId,
        incidentId,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException(
        'Testemunha não encontrada nesta ocorrência.',
      );
    }
  }

  async findIncidentById(incidentId: string) {
    const incident = await this.prisma.incident.findUnique({
      where: { id: incidentId },
      include: createIncidentInclude,
    });

    if (!incident) {
      throw new NotFoundException('Ocorrência não encontrada.');
    }

    return incident;
  }

  async filterIncidents(
    classId?: string,
    studentId?: string,
    initialDate?: string,
    finalDate?: string,
  ) {
    if (classId && !isUUID(classId)) {
      throw new BadRequestException(
        'O ID da turma é inválido. Forneça um UUID válido.',
      );
    }

    if (studentId && !isUUID(studentId)) {
      throw new BadRequestException(
        'O ID do aluno é inválido. Forneça um UUID válido.',
      );
    }

    if (initialDate && !isDateString(initialDate, { strict: true })) {
      throw new BadRequestException('Data inicial inválida.');
    }

    if (finalDate && !isDateString(finalDate, { strict: true })) {
      throw new BadRequestException('Data final inválida.');
    }

    const start = initialDate ? new Date(initialDate) : undefined;
    const end = finalDate ? new Date(finalDate) : undefined;

    if (start && end && start.getTime() > end.getTime()) {
      throw new BadRequestException(
        'A data inicial não pode ser posterior à data final.',
      );
    }

    // Começa sem critérios e adiciona apenas os filtros recebidos
    const where: Prisma.IncidentWhereInput = {};

    if (classId || studentId) {
      const studentLinkFilter: Prisma.IncidentStudentWhereInput = {};

      if (classId) {
        studentLinkFilter.classId = classId;
      }

      if (studentId) {
        studentLinkFilter.studentId = studentId;
      }

      // Os dois filtros devem corresponder à mesma associação aluno ou turma.
      where.incidentStudents = {
        some: studentLinkFilter,
      };
    }

    const dateFilter: Prisma.DateTimeFilter = {};

    if (start) {
      dateFilter.gte = start; // Inclui incidentes a partir da data inicial
    }

    if (end) {
      dateFilter.lte = end; // Inclui incidentes até à data final
    }

    if (start || end) {
      where.date = dateFilter; // Adiciona o filtro de data apenas se pelo menos uma das datas for fornecida
    }

    return this.prisma.incident.findMany({
      where,
      orderBy: {
        date: 'desc',
      },
      include: createIncidentInclude,
    });
  }
}
