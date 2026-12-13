import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
} from '@nestjs/common';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import type { AuthTokenPayload } from '../security/jwt/guards/auth-token-payload.js';
import { CreateMeetingDto } from './dto/create-meeting.dto.js';
import type { MeetingResponseDto } from './dto/meeting-response.dto.js';
import { MeetingsService } from './meetings.service.js';

type AuthenticatedRequest = { user: AuthTokenPayload };

@Controller('student/:studentId/meetings')
export class MeetingsController {
  constructor(private readonly meetingsService: MeetingsService) {}

  @Post()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  createMeeting(
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Body() createMeetingDto: CreateMeetingDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<MeetingResponseDto> {
    return this.meetingsService.createMeeting(
      studentId,
      createMeetingDto,
      request.user.sub,
    );
  }
}
