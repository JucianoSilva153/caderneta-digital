import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ContactResponseDto } from './dto/contact-response.dto.js';
import { CreateContactDto } from './dto/create-contact.dto.js';

const contactInclude = {
  user: {
    select: { id: true, name: true },
  },
  studentParent: {
    select: {
      parent: {
        select: { id: true, name: true },
      },
    },
  },
} satisfies Prisma.ContactInclude;

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  async createContact(
    studentId: string,
    createContactDto: CreateContactDto,
    registeredBy: string,
  ): Promise<ContactResponseDto> {
    try {
      const contact = await this.prisma.contact.create({
        data: {
          date: new Date(createContactDto.date),
          method: createContactDto.method,
          result: createContactDto.result,
          studentParent: {
            connect: {
              studentId_parentId: {
                studentId,
                parentId: createContactDto.parentId,
              },
            },
          },
          user: { connect: { id: registeredBy } },
        },
        include: contactInclude,
      });

      return {
        id: contact.id,
        date: contact.date,
        method: contact.method,
        result: contact.result,
        studentId: contact.studentId,
        parentId: contact.parentId,
        parent: contact.studentParent.parent,
        registeredByUser: contact.user,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === 'P2025' || error.code === 'P2003')
      ) {
        throw new NotFoundException(
          'O encarregado não está associado ao aluno, ou o utilizador autenticado não existe.',
        );
      }

      throw error;
    }
  }
}
