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
import { CreateStudentParentDto } from './dto/create-student-parent.dto.js';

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
    @Query('classId') classId?: string,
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
  async findStudent(@Param('id', ParseUUIDPipe) id: string) {
    return this.studentService.findStudent(id);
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

  @Post(':studentId/parent')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  async associateParent(
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Body() updateStudentParentDto: CreateStudentParentDto,
  ) {
    return this.studentService.associateParent(
      studentId,
      updateStudentParentDto,
    );
  }

  @Delete(':studentId/parent/:parentId')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeParent(
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Param('parentId', ParseUUIDPipe) parentId: string,
  ) {
    return this.studentService.removeParent(studentId, parentId);
  }
}
