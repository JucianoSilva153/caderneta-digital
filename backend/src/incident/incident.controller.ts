import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Delete,
  Req,
  ParseUUIDPipe,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { IncidentService } from './incident.service.js';
import { CreateIncidentDto } from './dto/create-incident.dto.js';
import { CreateIncidentStudentDto } from './dto/create-incident-student.dto.js';
import { CreateWitnessDto } from './dto/create-witness.dto.js';
import { CancelIncidentDto } from './dto/cancel-incident.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import type { AuthTokenPayload } from '../security/jwt/guards/auth-token-payload.js';
import { FindIncidentsQueryDto } from './dto/find-incidents-query.dto.js';

type AuthenticatedRequest = { user: AuthTokenPayload };

@Controller('incident')
export class IncidentController {
  constructor(private readonly incidentService: IncidentService) {}

  @Post()
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  createIncident(
    @Body() createIncidentDto: CreateIncidentDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.incidentService.createIncident(
      createIncidentDto,
      request.user.sub,
    );
  }

  @Patch(':id/cancel')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  cancelIncident(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() cancelIncidentDto: CancelIncidentDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.incidentService.cancelIncident(
      id,
      cancelIncidentDto,
      request.user.sub,
    );
  }

  @Post(':id/students')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  addStudentToIncident(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() addStudentDto: CreateIncidentStudentDto,
  ) {
    return this.incidentService.addStudentToIncident(id, addStudentDto);
  }

  @Post(':id/witnesses')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  addWitnessToIncident(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() createWitnessDto: CreateWitnessDto,
  ) {
    return this.incidentService.addWitnessToIncident(id, createWitnessDto);
  }

  @Delete(':id/witnesses/:witnessId')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  removeWitnessFromIncident(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('witnessId', ParseUUIDPipe) witnessId: string,
  ) {
    return this.incidentService.removeWitnessFromIncident(id, witnessId);
  }

  @Get(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  findIncidentById(@Param('id', ParseUUIDPipe) id: string) {
    return this.incidentService.findIncidentById(id);
  }

  @Get()
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  filterIncidents(@Query() query: FindIncidentsQueryDto) {
    return this.incidentService.filterIncidents(
      query.classId,
      query.studentId,
      query.fromDate,
      query.toDate,
    );
  }
}
