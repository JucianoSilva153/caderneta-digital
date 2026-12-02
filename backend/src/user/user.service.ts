import { Injectable, ConflictException } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import { PasswordService } from '../security/password/password.service.js';

@Injectable()
export class UserService {
  constructor(
    public readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    try {
      const hashedPassword = await this.passwordService.hash(
        createUserDto.password,
      );

      const createdUser = await this.prisma.user.create({
        data: {
          name: createUserDto.name,
          email: createUserDto.email,
          passwordHash: hashedPassword,
          userType: createUserDto.userType,
        },
      });

      return {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        userType: createdUser.userType,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email já está registrado. Utilize um email diferente ou faça login.',
        );
      }
      throw error;
    }
  }

  async getAllUsers() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        userType: true,
      },
    });

    return users.map((user) => {
      let userResponseDto: UserResponseDto = {
        id: user.id,
        name: user.name,
        email: user.email,
        userType: user.userType,
      };
      return userResponseDto;
    });
  }
}
