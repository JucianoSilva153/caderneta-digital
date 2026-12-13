import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import {
  PaginatedStudentsResponseDto,
  StudentResponseDto,
} from './dto/student-response.dto.js';
import type { StudentParentResponseDto } from './dto/student-parent-response.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudentParentDto } from './dto/create-student-parent.dto.js';

const studentSelect = {
  id: true,
  name: true,
  processNumber: true,
  birthDate: true,
  classId: true,
} satisfies Prisma.StudentSelect;

const studentWithParentsSelect = {
  ...studentSelect,
  studentParents: {
    select: {
      relationship: true,
      parent: {
        select: {
          id: true,
          name: true,
          phone: true,
        },
      },
    },
  },
} satisfies Prisma.StudentSelect;

const parentSelect = {
  id: true,
  name: true,
  phone: true,
  email: true,
} satisfies Prisma.ParentSelect;

type StudentWithParents = Prisma.StudentGetPayload<{
  select: typeof studentWithParentsSelect;
}>;

type ParentRecord = Prisma.ParentGetPayload<{ select: typeof parentSelect }>;

const toStudentResponse = (student: StudentWithParents): StudentResponseDto => {
  const { studentParents, ...studentFields } = student;

  return {
    ...studentFields,
    parents: studentParents.map(({ relationship, parent }) => ({
      ...parent,
      relationship,
    })),
  };
};

function handleWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = error.meta?.target;
      const targetFields =
        typeof target === 'string'
          ? [target]
          : Array.isArray(target)
            ? target.filter(
                (field): field is string => typeof field === 'string',
              )
            : [];
      const targetDescription = targetFields.join(' ').toLowerCase();

      if (targetDescription.includes('processnumber')) {
        throw new ConflictException(
          'Já existe um aluno com esse número de processo.',
        );
      }

      if (targetDescription.includes('phone')) {
        throw new ConflictException(
          'Já existe um encarregado com esse número de telefone. Tente adicionar outro número de telefone.',
        );
      }

      if (targetDescription.includes('email')) {
        throw new ConflictException(
          'Já existe um encarregado com esse e-mail.',
        );
      }

      if (
        targetDescription.includes('studentparent') ||
        (targetDescription.includes('studentid') &&
          targetDescription.includes('parentid'))
      ) {
        throw new ConflictException(
          'O mesmo encarregado foi informado mais de uma vez para este aluno.',
        );
      }

      throw new ConflictException(
        'Já existe um registo com um dos dados únicos informados.',
      );
    }

    if (error.code === 'P2003') {
      throw new BadRequestException('A turma informada não existe.');
    }
  }

  throw error;
}

@Injectable()
export class StudentService {
  constructor(private readonly prisma: PrismaService) {}

  async createStudent(
    createStudentDto: CreateStudentDto,
  ): Promise<StudentResponseDto> {
    try {
      const student = await this.prisma.student.create({
        data: {
          name: createStudentDto.name,
          processNumber: createStudentDto.processNumber,
          birthDate: createStudentDto.birthDate,
          classId: createStudentDto.classId,
          studentParents: {
            create: (createStudentDto.parents ?? []).map((parent) => ({
              relationship: parent.relationship,
              parent: {
                connectOrCreate: {
                  where: { phone: parent.phone },
                  create: {
                    name: parent.name,
                    phone: parent.phone,
                    email: parent.email,
                  },
                },
              },
            })),
          },
        },
        select: studentWithParentsSelect,
      });

      return toStudentResponse(student);
    } catch (error) {
      handleWriteError(error);
    }
  }

  async listStudents({
    page,
    limit,
    classId,
  }: {
    page: number;
    limit: number;
    classId?: string;
  }): Promise<PaginatedStudentsResponseDto> {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'A página deve ser um inteiro maior que zero.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException('O limite deve estar entre 1 e 100.');
    }

    if (classId && !isUUID(classId)) {
      throw new BadRequestException('O ID da turma deve ser um UUID válido.');
    }

    // Sem classId devolve todos os alunos; com classId limita a uma turma.
    const where: Prisma.StudentWhereInput = classId ? { classId } : {};
    const skip = (page - 1) * limit;

    const [students, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        select: studentSelect,
      }),
      this.prisma.student.count({ where }),
    ]);

    return {
      data: students,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async searchStudents({
    page,
    limit,
    name,
    processNumber,
    classId,
  }: {
    page: number;
    limit: number;
    name?: string;
    processNumber?: string;
    classId?: string;
  }): Promise<PaginatedStudentsResponseDto> {
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'A página deve ser um inteiro maior que zero.',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException('O limite deve estar entre 1 e 100.');
    }

    const normalizedName = name?.trim();
    const normalizedProcessNumber = processNumber?.trim();
    const normalizedClassId = classId?.trim();

    if (!normalizedName && !normalizedProcessNumber && !normalizedClassId) {
      throw new BadRequestException(
        'Informe nome, número de processo ou turma para pesquisar.',
      );
    }

    if (normalizedClassId && !isUUID(normalizedClassId)) {
      throw new BadRequestException('O ID da turma deve ser um UUID válido.');
    }

    const identityFilters: Prisma.StudentWhereInput[] = [];

    if (normalizedName) {
      identityFilters.push({
        name: { contains: normalizedName, mode: 'insensitive' },
      });
    }

    if (normalizedProcessNumber) {
      identityFilters.push({ processNumber: normalizedProcessNumber });
    }

    // Pesquisa por nome, processo ou turma sem alterar a listagem de alunos a uma turma específica, permitindo pesquisa por nome ou número de processo.
    const where: Prisma.StudentWhereInput = {
      ...(identityFilters.length > 0 ? { OR: identityFilters } : {}),
      ...(normalizedClassId ? { classId: normalizedClassId } : {}),
    };
    const skip = (page - 1) * limit;

    const [students, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        select: studentSelect,
      }),
      this.prisma.student.count({ where }),
    ]);

    return {
      data: students,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findStudent(id: string): Promise<StudentResponseDto> {
    const student = await this.prisma.student.findUnique({
      where: { id },
      select: studentWithParentsSelect,
    });

    if (!student) {
      throw new NotFoundException('Aluno não encontrado.');
    }

    return toStudentResponse(student);
  }

  async updateStudent(
    id: string,
    updateStudentDto: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    if (Object.keys(updateStudentDto).length === 0) {
      throw new BadRequestException(
        'Informe pelo menos um campo do aluno para atualizar.',
      );
    }

    try {
      const student = await this.prisma.student.update({
        where: { id },
        data: updateStudentDto,
        select: studentWithParentsSelect,
      });

      return toStudentResponse(student);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Aluno não encontrado.');
      }

      handleWriteError(error);
    }
  }

  async removeStudent(id: string): Promise<void> {
    try {
      await this.prisma.student.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException('Aluno não encontrado.');
        }

        if (error.code === 'P2003') {
          throw new ConflictException(
            'Não é possível remover o aluno porque existem ocorrências, contactos ou encarregados associados.',
          );
        }
      }

      throw error;
    }
  }

  async associateParent(
    studentId: string,
    createStudentParent: CreateStudentParentDto,
  ): Promise<StudentParentResponseDto> {
    if (!isUUID(studentId)) {
      throw new BadRequestException('O ID do aluno deve ser um UUID válido.');
    }

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const student = await transaction.student.findUnique({
          where: { id: studentId },
          select: { id: true },
        });

        if (!student) {
          throw new NotFoundException('Aluno não encontrado.');
        }

        let parent = await transaction.parent.findUnique({
          where: { phone: createStudentParent.phone },
          select: parentSelect,
        });

        // Um encarregado novo é criado e associado dentro da mesma transação.
        if (!parent) {
          parent = await transaction.parent.create({
            data: {
              name: createStudentParent.name,
              phone: createStudentParent.phone,
              email: createStudentParent.email,
            },
            select: parentSelect,
          });
        } else if (
          createStudentParent.email &&
          parent.email &&
          parent.email !== createStudentParent.email
        ) {
          throw new ConflictException(
            'Este encarregado já tem outro e-mail registado. Para o alterar, atualize os dados do encarregado e tente novamente',
          );
        } else if (createStudentParent.email && !parent.email) {
          parent = await transaction.parent.update({
            where: { id: parent.id },
            data: { email: createStudentParent.email },
            select: parentSelect,
          });
        }

        const existingLink = await transaction.studentParent.findUnique({
          where: {
            studentId_parentId: {
              studentId,
              parentId: parent.id,
            },
          },
          select: { studentId: true, parentId: true },
        });

        // Um vínculo existente é um conflito; um novo vínculo deve ser criado.
        if (existingLink) {
          throw new ConflictException(
            'O encarregado de educação já está associado a este aluno.',
          );
        }

        await transaction.studentParent.create({
          data: {
            studentId,
            parentId: parent.id,
            relationship: createStudentParent.relationship,
          },
        });

        return this.parentWithRelationship(
          parent,
          createStudentParent.relationship,
        );
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const target = JSON.stringify(error.meta?.target ?? '').toLowerCase();

        if (target.includes('phone')) {
          throw new ConflictException(
            'Já existe um encarregado com esse número de telefone. Tente adicionar outro número de telefone.',
          );
        }

        if (target.includes('email')) {
          throw new ConflictException(
            'Já existe um encarregado com esse email. Tente adicionar outro email.',
          );
        }

        if (
          target.includes('studentparent') ||
          (target.includes('studentid') && target.includes('parentid'))
        ) {
          throw new ConflictException(
            'O encarregado já está associado a este aluno.',
          );
        }
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new NotFoundException(
          'O aluno ou o encarregado de educação não foi encontrado.',
        );
      }

      throw error;
    }
  }

  async removeParent(studentId: string, parentId: string): Promise<void> {
    if (!isUUID(studentId)) {
      throw new BadRequestException('O ID do aluno deve ser um UUID válido.');
    }

    if (!isUUID(parentId)) {
      throw new BadRequestException(
        'O ID do encarregado deve ser um UUID válido.',
      );
    }

    const result = await this.prisma.studentParent.deleteMany({
      where: {
        studentId,
        parentId,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException(
        'Associação entre aluno e encarregado de educação não encontrada.',
      );
    }
  }

  private parentWithRelationship(
    parent: ParentRecord,
    relationship: string,
  ): StudentParentResponseDto {
    return {
      id: parent.id,
      name: parent.name,
      phone: parent.phone,
      relationship,
    };
  }
}
