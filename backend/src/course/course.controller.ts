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
  ParseIntPipe,
  Query,
  DefaultValuePipe,
} from '@nestjs/common';
import { CourseService } from './course.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';

@Controller('course')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  @Profile(UserType.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  createCourse(@Body() createCourseDto: CreateCourseDto) {
    return this.courseService.createCourse(createCourseDto);
  }

  @Get()
  @Profile(UserType.ADMIN)
  listAllCourses(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.courseService.getAllCourses(page, limit);
  }

  @Patch(':id')
  @Profile(UserType.ADMIN)
  updateCourse(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCourseDto: UpdateCourseDto,
  ) {
    return this.courseService.updateCourse(id, updateCourseDto);
  }

  @Delete(':id')
  @Profile(UserType.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  removeCourse(@Param('id', ParseUUIDPipe) id: string) {
    return this.courseService.removeCourse(id);
  }
}
