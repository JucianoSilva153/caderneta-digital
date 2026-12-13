import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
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
    update: vi.fn(),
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
    active: true,
  };

  // O `select` garante que o passwordHash nunca sai da base de dados.
  const publicFields = {
    id: true,
    name: true,
    email: true,
    userType: true,
    active: true,
  };

  const mockUsersList = [
    {
      ...mockUserResponse,
      id: 'uuid-1',
      name: 'João Silva',
      email: 'joao@email.com',
    },
    {
      ...mockUserResponse,
      id: 'uuid-2',
      name: 'Maria Santos',
      email: 'maria@email.com',
      userType: UserType.COORDINATOR,
    },
    {
      ...mockUserResponse,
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
      mockPrisma.user.create.mockResolvedValue(mockUserResponse);

      const result = await service.createUser(validCreateUserDto);

      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          name: validCreateUserDto.name,
          email: validCreateUserDto.email,
          passwordHash: expect.any(String),
          userType: validCreateUserDto.userType,
        },
        select: publicFields,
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
        'Já existe uma conta com este e-mail. Utilize um e-mail diferente.',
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
      mockPrisma.user.create.mockResolvedValue(mockUserResponse);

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
        select: publicFields,
        orderBy: { name: 'asc' },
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

  describe('updateUser', () => {
    const adminId = 'admin-id';

    it('desativa outra conta sem tocar na palavra-passe', async () => {
      const disabled = { ...mockUserResponse, active: false };
      mockPrisma.user.update.mockResolvedValue(disabled);

      const result = await service.updateUser(
        'uuid-123',
        { active: false },
        adminId,
      );

      const call = mockPrisma.user.update.mock.calls[0][0];
      expect(call.where).toEqual({ id: 'uuid-123' });
      expect(call.data.active).toBe(false);
      expect(call.data).not.toHaveProperty('passwordHash');
      expect(call.select).toEqual(publicFields);
      expect(result).toEqual(disabled);
    });

    it('guarda a nova palavra-passe apenas como hash', async () => {
      mockPrisma.user.update.mockResolvedValue(mockUserResponse);

      await service.updateUser(
        'uuid-123',
        { password: 'nova-senha-1' },
        adminId,
      );

      const { data } = mockPrisma.user.update.mock.calls[0][0];
      expect(data.passwordHash).toBe('hashed-password');
      expect(JSON.stringify(data)).not.toContain('nova-senha-1');
    });

    it('recusa um pedido sem campos', async () => {
      await expect(service.updateUser('uuid-123', {}, adminId)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockPrisma.user.update).not.toHaveBeenCalled();
    });

    it.each([{ active: false }, { userType: UserType.EMPLOYEE }])(
      'impede o administrador de se bloquear a si próprio: %o',
      async (changes) => {
        await expect(
          service.updateUser(adminId, changes, adminId),
        ).rejects.toThrow(BadRequestException);
        expect(mockPrisma.user.update).not.toHaveBeenCalled();
      },
    );

    it('permite ao administrador editar o próprio nome', async () => {
      mockPrisma.user.update.mockResolvedValue(mockUserResponse);

      await service.updateUser(
        adminId,
        { name: 'Novo Nome', userType: UserType.ADMIN },
        adminId,
      );

      expect(mockPrisma.user.update).toHaveBeenCalled();
    });

    it.each([
      ['P2002', ConflictException],
      ['P2025', NotFoundException],
    ])('traduz o erro %s do Prisma', async (code, expected) => {
      mockPrisma.user.update.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('erro', {
          code,
          clientVersion: '1.0.0',
        }),
      );

      await expect(
        service.updateUser('uuid-123', { name: 'Ana' }, adminId),
      ).rejects.toThrow(expected);
    });
  });
});
