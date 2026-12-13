import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Request } from 'express';
import { UserService } from './user.service.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import { UserType } from '../../generated/prisma/enums.js';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import type { AuthTokenPayload } from '../security/jwt/guards/auth-token-payload.js';
import { Profile } from '../security/jwt/decorators/profiles.decorator.js';

type AuthenticatedRequest = Request & { user: AuthTokenPayload };

/**
 * Rotas protegidas por guards globais (JWT + Perfis).
 * - POST /users: apenas ADMIN
 * - GET /users: ADMIN e COORDINATOR
 * - PATCH /users/:id: apenas ADMIN (editar, desativar e reativar)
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

  @Patch(':id')
  @Profile(UserType.ADMIN)
  updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<UserResponseDto> {
    return this.userService.updateUser(id, updateUserDto, request.user.sub);
  }
}
