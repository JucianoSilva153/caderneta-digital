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
import { CreateContactDto } from './dto/create-contact.dto.js';
import { ContactService } from './contact.service.js';

type AuthenticatedRequest = { user: AuthTokenPayload };

@Controller('student/:studentId/contacts')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  createContact(
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Body() createContactDto: CreateContactDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.contactService.createContact(
      studentId,
      createContactDto,
      request.user.sub,
    );
  }
}
