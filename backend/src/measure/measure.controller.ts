import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import type { AuthTokenPayload } from '../security/jwt/guards/auth-token-payload.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import { CreateMeasureDto } from './dto/create-measure.dto.js';
import { FindMeasuresQueryDto } from './dto/find-measures-query.dto.js';
import { UpdateMeasureDto } from './dto/update-measure.dto.js';
import { MeasureService } from './measure.service.js';
import { UserType } from '../../generated/prisma/enums.js';

type AuthenticatedRequest = { user: AuthTokenPayload };

@Controller('measure')
export class MeasureController {
  constructor(private readonly measureService: MeasureService) {}

  @Post()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  createMeasure(
    @Body() createMeasureDto: CreateMeasureDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.measureService.createMeasure(
      createMeasureDto,
      request.user.sub,
    );
  }

  @Get()
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  listMeasures(@Query() query: FindMeasuresQueryDto) {
    return this.measureService.getMeasures(query);
  }

  @Get('overdue/count')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  getOverdueMeasureCount() {
    return this.measureService.getOverdueMeasureCount();
  }

  @Get(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  findMeasure(@Param('id', ParseUUIDPipe) id: string) {
    return this.measureService.findMeasure(id);
  }

  @Patch(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  updateMeasureState(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMeasureDto: UpdateMeasureDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.measureService.updateMeasureState(
      id,
      updateMeasureDto,
      request.user.sub,
    );
  }
}
