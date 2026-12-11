import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ShiftService } from './shift.service.js';
import { CreateShiftDto } from './dto/create-shift.dto.js';
import { UpdateShiftDto } from './dto/update-shift.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import { PaginatedShiftResponseDto } from './dto/shift-response.dto.js';

@Controller('shift')
export class ShiftController {
  constructor(private readonly shiftService: ShiftService) {}

  @Post()
  @Profile(UserType.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async createShift(@Body() createShiftDto: CreateShiftDto) {
    return this.shiftService.createShift(createShiftDto);
  }

  @Get()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  async listAllShifts(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(15), ParseIntPipe) limit: number,
  ): Promise<PaginatedShiftResponseDto> {
    return this.shiftService.getAllShifts(page, limit);
  }

  @Patch(':id')
  @Profile(UserType.ADMIN)
  async updateShift(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateShiftDto: UpdateShiftDto,
  ) {
    return this.shiftService.updateShift(id, updateShiftDto);
  }

  @Delete(':id')
  @Profile(UserType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeShift(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.shiftService.removeShift(id);
  }
}
