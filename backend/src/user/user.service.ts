import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto.js';
import { UpdateUserDto } from './dtos/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { UserType } from '../../generated/prisma/enums.js';
import { UserResponseDto } from './dtos/user-response.dto.js';
import { PasswordService } from '../security/password/password.service.js';

/** Campos devolvidos pela API: nunca inclui o `passwordHash`. */
const userSelect = {
  id: true,
  name: true,
  email: true,
  userType: true,
  active: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UserService {
  constructor(
    public readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const passwordHash = await this.passwordService.hash(
      createUserDto.password,
    );

    try {
      return await this.prisma.user.create({
        data: {
          name: createUserDto.name,
          email: createUserDto.email,
          passwordHash,
          userType: createUserDto.userType,
        },
        select: userSelect,
      });
    } catch (error) {
      throw this.translateError(error);
    }
  }

  async getAllUsers(): Promise<UserResponseDto[]> {
    return this.prisma.user.findMany({
      select: userSelect,
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Edita uma conta ou muda o seu estado. O administrador não pode desativar-se
   * nem mudar o próprio perfil: assim fica sempre, pelo menos, um administrador.
   */
  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
    actorId: string,
  ): Promise<UserResponseDto> {
    const { name, email, password, userType, active } = updateUserDto;

    if (
      [name, email, password, userType, active].every(
        (value) => value === undefined,
      )
    ) {
      throw new BadRequestException(
        'Informe pelo menos um campo do utilizador para atualizar.',
      );
    }

    if (id === actorId && active === false) {
      throw new BadRequestException(
        'Não pode desativar a sua própria conta. Peça a outro administrador.',
      );
    }

    if (
      id === actorId &&
      userType !== undefined &&
      userType !== UserType.ADMIN
    ) {
      throw new BadRequestException(
        'Não pode alterar o seu próprio perfil. Peça a outro administrador.',
      );
    }

    const data: Prisma.UserUpdateInput = { name, email, userType, active };
    if (password !== undefined) {
      data.passwordHash = await this.passwordService.hash(password);
    }

    try {
      return await this.prisma.user.update({
        where: { id },
        data,
        select: userSelect,
      });
    } catch (error) {
      throw this.translateError(error);
    }
  }

  private translateError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return new ConflictException(
          'Já existe uma conta com este e-mail. Utilize um e-mail diferente.',
        );
      }
      if (error.code === 'P2025') {
        return new NotFoundException('Utilizador não encontrado.');
      }
    }
    return error;
  }
}
