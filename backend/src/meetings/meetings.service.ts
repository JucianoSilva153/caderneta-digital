import { Injectable, NotFoundException } from '@nestjs/common';
import { MeetingStatus, Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMeetingDto } from './dto/create-meeting.dto.js';
import type { MeetingResponseDto } from './dto/meeting-response.dto.js';

const meetingInclude = {
  parent: {
    select: { id: true, name: true },
  },
  registeredByUser: {
    select: { id: true, name: true },
  },
} satisfies Prisma.MeetingInclude;

@Injectable()
export class MeetingsService {
  constructor(private readonly prisma: PrismaService) {}

  async createMeeting(
    studentId: string,
    createMeetingDto: CreateMeetingDto,
    registeredBy: string,
  ): Promise<MeetingResponseDto> {
    const date = new Date(createMeetingDto.date);

    return this.prisma.$transaction(async (transaction) => {
      const studentParent = await transaction.studentParent.findUnique({
        where: {
          studentId_parentId: {
            studentId,
            parentId: createMeetingDto.parentId,
          },
        },
        select: { parentId: true },
      });

      if (!studentParent) {
        throw new NotFoundException(
          'O encarregado não está associado ao aluno selecionado.',
        );
      }

      const status =
        date.getTime() > Date.now()
          ? MeetingStatus.SCHEDULED
          : MeetingStatus.COMPLETED;

      try {
        const meeting = await transaction.meeting.create({
          data: {
            date,
            status,
            summary: createMeetingDto.summary,
            parent: { connect: { id: studentParent.parentId } },
            registeredByUser: { connect: { id: registeredBy } },
          },
          include: meetingInclude,
        });

        return meeting;
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          (error.code === 'P2025' || error.code === 'P2003')
        ) {
          throw new NotFoundException(
            'O encarregado ou o utilizador autenticado não foi encontrado.',
          );
        }

        throw error;
      }
    });
  }
}
