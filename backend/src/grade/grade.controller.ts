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
  DefaultValuePipe,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { GradeService } from './grade.service.js';
import { CreateGradeDto } from './dto/create-grade.dto.js';
import { UpdateGradeDto } from './dto/update-grade.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import {
  GradeResponseDto,
  PaginatedGradeResponseDto,
} from './dto/grade-response.dto.js';

@Controller('grade')
export class GradeController {
  constructor(private readonly gradeService: GradeService) {}

  @Post()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  @HttpCode(HttpStatus.CREATED)
  async createGrade(
    @Body() createGradeDto: CreateGradeDto,
  ): Promise<GradeResponseDto> {
    return this.gradeService.createGrade(createGradeDto);
  }

  @Get()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  async listAllGrades(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(15), ParseIntPipe) limit: number,
  ): Promise<PaginatedGradeResponseDto> {
    return this.gradeService.getAllGrades(page, limit);
  }

  @Patch(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  async updateGrade(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateGradeDto: UpdateGradeDto,
  ): Promise<GradeResponseDto> {
    return this.gradeService.updateGrade(id, updateGradeDto);
  }

  @Delete(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeGrade(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.gradeService.removeGrade(id);
  }
}
