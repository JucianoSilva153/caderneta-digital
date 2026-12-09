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
} from '@nestjs/common';
import { ShiftService } from './shift.service.js';
import { CreateShiftDto } from './dto/create-shift.dto.js';
import { UpdateShiftDto } from './dto/update-shift.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import { ShiftResponseDto } from './dto/shift-response.dto.js';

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
  async listAllShifts(): Promise<ShiftResponseDto[]> {
    return this.shiftService.getAllShifts();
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
