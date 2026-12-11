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
import { StudentService } from './student.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';

@Controller('student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  @HttpCode(HttpStatus.CREATED)
  async createStudent(@Body() createStudentDto: CreateStudentDto) {
    return this.studentService.createStudent(createStudentDto);
  }

  @Get()
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  listAllStudents(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(15), ParseIntPipe) limit: number,
    @Query('classId') classId: string,
  ) {
    return this.studentService.listStudents({
      page,
      limit,
      classId,
    });
  }

  @Get('search')
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  searchStudents(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(15), ParseIntPipe) limit: number,
    @Query('name') name?: string,
    @Query('processNumber') processNumber?: string,
    @Query('classId') classId?: string,
  ) {
    return this.studentService.searchStudents({
      page,
      limit,
      name,
      processNumber,
      classId,
    });
  }

  @Get(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE)
  async findStudent(
    @Param('name') name: string,
    @Param('processNumber') processNumber?: string,
  ) {
    return this.studentService.findStudent(name, processNumber);
  }

  @Patch(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  async updateStudent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentService.updateStudent(id, updateStudentDto);
  }

  @Delete(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeStudent(@Param('id', ParseUUIDPipe) id: string) {
    return this.studentService.removeStudent(id);
  }
}
