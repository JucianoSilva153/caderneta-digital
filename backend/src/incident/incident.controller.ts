import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { IncidentService } from './incident.service.js';
import {
  CancelIncidentDto,
  CreateIncidentDto,
  QueryIncidentDto,
} from './dto/incident.dto.js';
import type { AuthTokenPayload } from '../security/jwt/guards/auth-token-payload.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';

type AuthenticatedRequest = Request & { user: AuthTokenPayload };

const CONSULTA = [UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE];
const REGISTO = [UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE];
const COORDENACAO = [UserType.ADMIN, UserType.COORDINATOR];

/** Ocorrências — RF-10 a RF-13. */
@Controller('incidents')
export class IncidentController {
  constructor(private readonly incidentService: IncidentService) {}

  @Get()
  @Profile(...CONSULTA)
  list(@Query() query: QueryIncidentDto) {
    return this.incidentService.list(query);
  }

  @Get(':id')
  @Profile(...CONSULTA)
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.incidentService.findOne(id);
  }

  @Post()
  @Profile(...REGISTO)
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateIncidentDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.incidentService.create(dto, request.user.sub);
  }

  @Patch(':id/cancel')
  @Profile(...COORDENACAO)
  cancel(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CancelIncidentDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.incidentService.cancel(id, dto, request.user.sub);
  }
}
