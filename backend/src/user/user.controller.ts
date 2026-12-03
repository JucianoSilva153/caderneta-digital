import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { JwtAuthGuard } from '../security/jwt/guards/jwt-auth.guard.js';
import { RolesGuard } from '../security/jwt/guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<UserResponseDto> {
    return await this.userService.createUser(createUserDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserType.ADMIN)
  listAllUsers(): Promise<UserResponseDto[]> {
    return this.userService.getAllUsers();
  }
}
