import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { StudentService } from './student.service.js';
import {
  CreateStudentDto,
  UpdateStudentDto,
} from './dto/academic.dto.js';
import { QueryStudentDto } from './dto/query-student.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';

const LEITURA = [UserType.ADMIN, UserType.COORDINATOR, UserType.EMPLOYEE];
const ESCRITA = [UserType.ADMIN, UserType.COORDINATOR];

/** Alunos — RF-08 e RF-09. */
@Controller('students')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Get()
  @Profile(...LEITURA)
  list(@Query() query: QueryStudentDto) {
    return this.studentService.list(query);
  }

  @Get(':id')
  @Profile(...LEITURA)
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.studentService.findOne(id);
  }

  @Post()
  @Profile(...ESCRITA)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateStudentDto) {
    return this.studentService.create(dto);
  }

  @Patch(':id')
  @Profile(...ESCRITA)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateStudentDto,
  ) {
    return this.studentService.update(id, dto);
  }

  @Delete(':id')
  @Profile(...ESCRITA)
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.studentService.remove(id);
  }
}
