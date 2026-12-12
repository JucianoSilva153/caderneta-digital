import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  ParseIntPipe,
  Query,
  DefaultValuePipe,
} from '@nestjs/common';
import { ClassService } from './class-group.service.js';
import { CreateClassDto } from './dto/create-class-group.dto.js';
import { UpdateClassDto } from './dto/update-class-group.dto.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';
import { UserType } from '../../generated/prisma/enums.js';

@Controller('class')
export class ClassController {
  constructor(private readonly classService: ClassService) {}

  @Post()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  async createClass(@Body() createClassDto: CreateClassDto) {
    return this.classService.createClass(createClassDto);
  }

  @Get()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  listAllClasses(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.classService.getAllClasses(page, limit);
  }

  @Patch(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  updateClass(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateClassDto: UpdateClassDto,
  ) {
    return this.classService.updateClass(id, updateClassDto);
  }

  @Delete(':id')
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  removeClass(@Param('id', ParseUUIDPipe) id: string) {
    return this.classService.removeClass(id);
  }
}
