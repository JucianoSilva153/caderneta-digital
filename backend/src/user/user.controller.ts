import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';

/**
 * Rotas protegidas por guards globais (JWT + Perfis).
 * - POST /users: apenas ADMIN
 * - GET /users: ADMIN e COORDINATOR
 */
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Profile(UserType.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<UserResponseDto> {
    return await this.userService.createUser(createUserDto);
  }

  @Get()
  @Profile(UserType.ADMIN, UserType.COORDINATOR)
  listAllUsers(): Promise<UserResponseDto[]> {
    return this.userService.getAllUsers();
  }
}
