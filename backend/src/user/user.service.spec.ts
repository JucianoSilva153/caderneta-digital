import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConflictException, BadRequestException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateUserDto } from './dtos/create-user.dto';
import { UserResponseDto } from './dtos/user-response.dto';
import { UserType } from '../../generated/prisma/enums';

// Mock do argon2
vi.mock('argon2', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed-password'),
    verify: vi.fn().mockResolvedValue(true),
  },
}));

// Mock do PrismaService
const mockPrisma = {
  user: {
    create: vi.fn(),
    findMany: vi.fn(),
  },
};

vi.mock('../prisma/prisma.service', () => ({
  PrismaService: vi.fn().mockImplementation(() => mockPrisma),
}));

// Import UserService DEPOIS dos mocks
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  const mockUserResponse: UserResponseDto = {
    id: 'uuid-123',
    name: 'João Silva',
    email: 'joao@email.com',
    userType: UserType.ADMIN,
  };

  const mockCreatedUser = {
    id: 'uuid-123',
    name: 'João Silva',
    email: 'joao@email.com',
    passwordHash: 'hashed-password',
    userType: UserType.ADMIN,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUsersList = [
    {
      ...mockCreatedUser,
      id: 'uuid-1',
      name: 'João Silva',
      email: 'joao@email.com',
    },
    {
      ...mockCreatedUser,
      id: 'uuid-2',
      name: 'Maria Santos',
      email: 'maria@email.com',
      userType: UserType.COORDINATOR,
    },
    {
      ...mockCreatedUser,
      id: 'uuid-3',
      name: 'Pedro Costa',
      email: 'pedro@email.com',
      userType: UserType.EMPLOYEE,
    },
  ];

  const validCreateUserDto: CreateUserDto = {
    name: 'João Silva',
    email: 'joao@email.com',
    password: 'senha123456',
    userType: UserType.ADMIN,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Instanciar diretamente com o mock (evita problemas de DI do NestJS TestingModule)
    service = new UserService(
      mockPrisma as any,
      {
        hash: vi.fn().mockResolvedValue('hashed-password'),
        verify: vi.fn().mockResolvedValue(true),
      } as any,
    );
  });

  describe('createUser', () => {
    it('deve criar utilizador e retornar UserResponseDto sem passwordHash', async () => {
      mockPrisma.user.create.mockResolvedValue(mockCreatedUser);
    });
  });

  describe('createUser', () => {
    it('deve criar utilizador e retornar UserResponseDto sem passwordHash', async () => {
      mockPrisma.user.create.mockResolvedValue(mockCreatedUser);

      const result = await service.createUser(validCreateUserDto);

      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          name: validCreateUserDto.name,
          email: validCreateUserDto.email,
          passwordHash: expect.any(String),
          userType: validCreateUserDto.userType,
        },
      });
      expect(result).toEqual(mockUserResponse);
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('deve lançar ConflictException quando e-mail já existe (P2002)', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Unique constraint failed',
        { code: 'P2002', clientVersion: '1.0.0' },
      );
      mockPrisma.user.create.mockRejectedValue(prismaError);

      await expect(service.createUser(validCreateUserDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.createUser(validCreateUserDto)).rejects.toThrow(
        'Email já está registrado. Utilize um email diferente ou faça login.',
      );
    });

    it('deve propagar erro Prisma não-P2002', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError(
        'Connection failed',
        { code: 'P1001', clientVersion: '1.0.0' },
      );
      mockPrisma.user.create.mockRejectedValue(prismaError);

      await expect(service.createUser(validCreateUserDto)).rejects.toThrow(
        prismaError,
      );
    });

    it('não valida comprimento da senha (validação ocorre no ValidationPipe)', async () => {
      const dtoWithShortPassword: CreateUserDto = {
        ...validCreateUserDto,
        password: '1234567',
      };
      mockPrisma.user.create.mockResolvedValue(mockCreatedUser);

      const result = await service.createUser(dtoWithShortPassword);

      // Service não valida - apenas faz hash e cria
      expect(mockPrisma.user.create).toHaveBeenCalled();
      expect(result).toEqual(mockUserResponse);
    });
  });

  describe('getAllUsers', () => {
    it('deve retornar lista de utilizadores sem passwordHash', async () => {
      mockPrisma.user.findMany.mockResolvedValue(mockUsersList);

      const result = await service.getAllUsers();

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          userType: true,
        },
      });
      expect(result).toHaveLength(3);
      result.forEach((user) => {
        expect(user).toEqual(
          expect.objectContaining({
            name: expect.any(String),
            email: expect.any(String),
            userType: expect.any(String),
          }),
        );
        expect(user).not.toHaveProperty('passwordHash');
      });
    });

    it('deve retornar array vazio quando não há utilizadores', async () => {
      mockPrisma.user.findMany.mockResolvedValue([]);

      const result = await service.getAllUsers();

      expect(result).toEqual([]);
    });
  });
});
